import { Link, useLocation, useParams, useSearchParams } from "react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ResponsivePanel } from "@/components/responsive-panel";
import { Icon, ppButton } from "@/components/pp";
import { SalaryFact } from "@/features/jobs/salary-fact";
import { functionLabels } from "@/features/jobs/presentation";
import peopleArt from "../../../docs/design-system/agent-kit/assets/people.png";
import { CompanyLogo } from "@/features/jobs/company-logo";
import { JobCard } from "@/features/jobs/job-card";
import { JobFiltersForm } from "@/features/jobs/job-filters";
import { JobPagination } from "@/features/jobs/job-pagination";
import { JobDescription } from "@/features/jobs/job-description";
import { filterJobs, parseJobFilters } from "@/features/jobs/filters";
import { paginateJobs, jobListingHref } from "@/features/jobs/pagination";
import {
  categoryLabels,
  remoteLabels,
  seniorityLabels,
  contractLabels,
} from "@/features/jobs/presentation";
import type { JobWithCompany } from "@/features/jobs/types";
import { usePrototype } from "./store";
import { currentPerson, publishedJobs } from "./model";
import { NotFound } from "./shell";
import { captureEvent } from "./analytics";

function LocalMap({ jobs }: { jobs: JobWithCompany[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const job = jobs.find((x) => x.id === selected);
  const located = jobs.filter((x) => x.coordinates);
  const locationKey = (x: JobWithCompany) => x.locations[0].trim().toLocaleLowerCase("pl");
  const markers = located.filter(
    (x, index) => located.findIndex((other) => locationKey(other) === locationKey(x)) === index,
  );
  const locationCount = (x: JobWithCompany) =>
    located.filter((other) => locationKey(other) === locationKey(x)).length;
  // Panel & Piksel map pins (design.md §6.25): the drawing stays local, the result list stays available.
  return (
    <div className="map pp-jobs-map">
      <div className="map-canvas" role="region" aria-label="Mapa ofert w Polsce">
        <svg viewBox="0 0 600 520" aria-hidden="true">
          <path
            d="M140 45 220 65 320 40 375 60 440 50 505 150 480 240 520 335 440 420 355 435 310 480 230 435 150 445 90 350 70 260 95 160Z"
            fill="var(--surface)"
            stroke="var(--line)"
            strokeWidth="2"
          />
        </svg>
        {markers.map((x) => (
          <button
            key={x.id}
            type="button"
            className="map-pin"
            style={{
              left: `${((x.coordinates!.longitude - 14) / 11) * 80 + 10}%`,
              top: `${((55 - x.coordinates!.latitude) / 6) * 80 + 10}%`,
            }}
            aria-label={`${x.locations.join(" / ")}: ${locationCount(x)} ofert`}
            aria-pressed={selected === x.id}
            onClick={() => setSelected(x.id)}
          >
            {locationCount(x) > 1 ? locationCount(x) : <Icon name="pin" className="icon-sm" />}
          </button>
        ))}
      </div>
      <div className="panel map-legend">
        {job ? (
          <>
            <h2>{job.title}</h2>
            <p className="pp-jobs-map-count">Oferty w tej lokalizacji: {locationCount(job)}</p>
            <p>
              {job.company.name} · {job.locations.join(" / ")}
            </p>
            <Link to={`/oferty/${job.slug}`} className={ppButton({ variant: "secondary" })}>
              Zobacz rolę
            </Link>
          </>
        ) : (
          <p>Wybierz znacznik, aby zobaczyć ofertę.</p>
        )}
        <ul className="pp-jobs-map-list">
          {jobs.map((x) => (
            <li key={x.id}>
              <Link to={`/oferty/${x.slug}`}>
                {x.title} · {x.company.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
export function JobsPage() {
  const { state } = usePrototype();
  const person = currentPerson(state);
  const [params, setParams] = useSearchParams();
  const filters = parseJobFilters(Object.fromEntries(params));
  const chipButtons = useRef(new Map<string, HTMLButtonElement>());
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const pendingChipFocus = useRef<string | null>(null);
  useEffect(() => {
    const target = pendingChipFocus.current;
    if (!target) return;
    (chipButtons.current.get(target) ?? resultsHeading.current)?.focus();
    pendingChipFocus.current = null;
  }, [params]);
  const all = publishedJobs(state);
  const jobs = filterJobs(all, filters);
  const pagination = paginateJobs(jobs, filters.page);
  const view = params.get("view") === "map" ? "map" : "list";
  const savedIds =
    person?.role === "candidate"
      ? new Set(state.saved.filter((x) => x.candidateId === person.id).map((x) => x.jobId))
      : undefined;
  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }
  function removeFilter(key: string) {
    const keys = Object.entries(filters)
      .filter(([name, value]) => name !== "page" && value)
      .map(([name]) => name);
    const index = keys.indexOf(key);
    pendingChipFocus.current = keys[index + 1] ?? keys[index - 1] ?? "results";
    change(key, "");
  }
  function reset() {
    setParams(view === "map" ? { view: "map" } : {});
  }
  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const key of ["query", "location"]) {
      const value = String(data.get(key) ?? "").trim();
      if (value) next.set(key, value);
      else next.delete(key);
    }
    captureEvent("job_search_submitted", {
      has_query: Boolean(String(data.get("query") ?? "").trim()),
      has_location: Boolean(String(data.get("location") ?? "").trim()),
      category: filters.category ?? "all",
    });
    setParams(next);
  }
  const locations = [...new Set(all.flatMap((x) => x.locations))];
  // Panel & Piksel screen: results with filters (screen recipe §3). Behaviour stays in React + URL (§9.5).
  return (
    <div className="pp-root pp-jobs">
      <section className="pp-intro">
        <div className="container">
          <div className="pp-intro-grid">
            <div className="pp-intro-copy">
              <h1 className="pp-display">
                Dobra robota.
                <br />
                <span>Z AI w środku.</span>
              </h1>
              <p className="pp-lead">
                Dla ludzi, którzy tworzą, wdrażają i rozwijają AI.
                <br />
                Znajdź rolę, w której zrobisz coś dobrego.
              </p>
            </div>
            <figure className="panel pp-art">
              <img src={peopleArt} alt="Dwie osoby pracujące razem z laptopem" />
            </figure>
          </div>
          <form
            key={`${filters.query ?? ""}:${filters.location ?? ""}`}
            className="search-main has-select pp-search-form"
            role="search"
            onSubmit={search}
          >
            <label className="pp-jobs-query">
              <Icon name="search" />
              <span className="sr-only">Szukaj ofert</span>
              <input
                name="query"
                aria-label="Szukaj ofert"
                maxLength={100}
                defaultValue={filters.query ?? ""}
                placeholder="Stanowisko, firma lub słowo kluczowe"
              />
            </label>
            <div className="select">
              <select
                name="location"
                aria-label="Lokalizacja"
                defaultValue={filters.location ?? ""}
              >
                <option value="">Cała Polska</option>
                {[...new Set([...locations, ...(filters.location ? [filters.location] : [])])].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </div>
            <button type="submit">
              Szukaj <Icon name="arrow-right" className="icon-sm" />
            </button>
          </form>
          <div className="tabs pp-jobs-categories" role="group" aria-label="Kategorie ofert">
            {(
              [
                ["", "Wszystkie oferty", ""],
                ["build", "Build", "Twórz AI"],
                ["apply", "Apply", "Wdrażaj AI"],
                ["lead", "Lead", "Wyznaczaj kierunek"],
              ] as const
            ).map(([key, label, description]) => (
              <button
                key={key}
                type="button"
                aria-pressed={(filters.category ?? "") === key}
                onClick={() => change("category", key)}
              >
                <b>{label}</b>
                {description && <small>{description}</small>}
                <span className="count">
                  {filterJobs(all, { ...filters, category: key || undefined }).length}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="container pp-jobs-board">
        <div className="pp-jobs-filters">
          <ResponsivePanel
            title="Filtry"
            description="Wyniki zmieniają się od razu. W każdej grupie wybierz jeden warunek."
            resultCount={jobs.length}
          >
            <JobFiltersForm filters={filters} onChange={change} onReset={reset} />
          </ResponsivePanel>
        </div>
        <div className="pp-jobs-results">
          <div className="section-title">
            <div className="pp-jobs-results-title">
              <h2 ref={resultsHeading} tabIndex={-1}>
                Oferty pracy
              </h2>
              <span className="count" role="status">
                {jobs.length}
              </span>
            </div>
            <div className="pp-jobs-view">
              <span className="pp-jobs-sort">Najnowsze</span>
              <nav className="tabs" aria-label="Widok ofert">
                <Link
                  aria-current={view === "list" ? "page" : undefined}
                  to={jobListingHref(filters)}
                >
                  Lista
                </Link>
                <Link
                  aria-current={view === "map" ? "page" : undefined}
                  to={jobListingHref(filters, 1, "map")}
                >
                  Mapa
                </Link>
              </nav>
            </div>
          </div>
          {Object.entries(filters).some(([k, v]) => k !== "page" && v) && (
            <div className="chips pp-jobs-active">
              {Object.entries(filters)
                .filter(([k, v]) => k !== "page" && v)
                .map(([key, value]) => (
                  <button
                    type="button"
                    className="chip chip-remove"
                    key={key}
                    aria-label={`Usuń filtr: ${value}`}
                    ref={(element) => {
                      if (element) chipButtons.current.set(key, element);
                      else chipButtons.current.delete(key);
                    }}
                    onClick={() => removeFilter(key)}
                  >
                    {String(value)} <Icon name="close" />
                  </button>
                ))}
              <button type="button" className="chip-clear" onClick={reset}>
                Wyczyść
              </button>
            </div>
          )}
          {jobs.length ? (
            view === "map" ? (
              <LocalMap jobs={jobs} />
            ) : (
              <>
                <div className="stack">
                  {pagination.items.map((job) => (
                    <JobCard key={job.id} job={job} saved={savedIds?.has(job.id)} />
                  ))}
                </div>
                <JobPagination pagination={pagination} filters={filters} />
              </>
            )
          ) : (
            <div className="empty">
              <span className="sprite sprite-xl s-search" aria-hidden="true" />
              <h3>Brak ofert dla tych filtrów</h3>
              <p>Wyczyść część kryteriów i spróbuj ponownie.</p>
              <button type="button" className={ppButton()} onClick={reset}>
                Pokaż wszystkie oferty
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
export function JobPage() {
  const { slug } = useParams();
  const location = useLocation();
  useEffect(() => {
    const target =
      location.hash === "#role" ? "role" : location.hash === "#employer" ? "employer" : null;
    if (!target) return;
    // Run after the shell's route focus handling, including direct deep links.
    const frame = requestAnimationFrame(() => {
      const section = document.getElementById(target);
      section?.focus({ preventScroll: true });
      section?.scrollIntoView({ behavior: "instant", block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.hash, location.key, slug]);
  const { state, run } = usePrototype();
  const person = currentPerson(state);
  const job = publishedJobs(state).find((x) => x.slug === slug);
  if (!job) return <NotFound />;
  const saved = state.saved.some((x) => x.candidateId === person?.id && x.jobId === job.id);
  const submitted = state.applications.find(
    (x) => x.candidateId === person?.id && x.jobId === job.id,
  );
  const related = publishedJobs(state)
    .filter((x) => x.id !== job.id)
    .sort((a, b) => Number(b.category === job.category) - Number(a.category === job.category))
    .slice(0, 3);
  // Panel & Piksel detail screen (screen recipe §4); the employer illustration is the one loud element.
  return (
    <article className="pp-root pp-offer-page">
      <div className="container">
        <nav aria-label="Powrót do ofert">
          <ol className="breadcrumbs">
            <li>
              <Link to="/oferty">Wróć do ofert</Link>
            </li>
            <li>{job.company.name}</li>
          </ol>
        </nav>
        <div className="pp-offer-grid">
          <header className="card pp-offer-hero">
            <CompanyLogo company={job.company} />
            <div className="card-body">
              <div className="card-head">
                <p className="card-sub">
                  <Link to={`/firmy/${job.company.slug}`}>{job.company.name}</Link>
                  <span className="pp-offer-date">
                    Opublikowano{" "}
                    {new Intl.DateTimeFormat("pl-PL").format(new Date(job.publishedAt))}
                  </span>
                </p>
                <span className="chip">{categoryLabels[job.category]}</span>
              </div>
              <h1 className="pp-offer-title">{job.title}</h1>
              <ul className="card-meta">
                <li>
                  <Icon name="pin" className="icon-sm" />
                  {job.locations.join(" / ")}
                </li>
                <li>
                  <Icon name="monitor" className="icon-sm" />
                  {remoteLabels[job.remoteStatus]}
                </li>
                <li>
                  <Icon name="briefcase" className="icon-sm" />
                  {seniorityLabels[job.seniority]}
                </li>
              </ul>
              <div className="chips">
                <span className="chip">{functionLabels[job.function]}</span>
              </div>
              <p className="pp-offer-summary">{job.summary}</p>
            </div>
          </header>
          <aside className="pp-offer-side">
            <section className="panel pp-offer-action">
              <div className="pp-offer-pay">
                <p className="pp-eyebrow">Wynagrodzenie</p>
                <SalaryFact job={job} />
              </div>
              <h2 className="sr-only">Konkrety</h2>
              <dl className="desc">
                {[
                  ["Forma współpracy", contractLabels[job.contract]],
                  ["Tryb pracy", remoteLabels[job.remoteStatus]],
                  ["Lokalizacja", job.locations.join(" / ")],
                  ["Doświadczenie", seniorityLabels[job.seniority]],
                ].map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="pp-offer-actions">
                {person?.role === "candidate" ? (
                  <>
                    <Link
                      className={ppButton({ full: true })}
                      to={submitted ? `/app/aplikacje/${submitted.id}` : `/aplikuj/${job.slug}`}
                    >
                      {submitted ? "Zobacz swoją aplikację" : "Aplikuj"}
                      <Icon name="arrow-right" className="icon-sm" />
                    </Link>
                    <button
                      type="button"
                      className={ppButton({ variant: "secondary", full: true })}
                      aria-label="Zapisz ofertę"
                      aria-pressed={saved}
                      onClick={() => {
                        if (run({ type: "toggle_saved", jobId: job.id })) {
                          captureEvent("job_saved", {
                            job_id: job.id,
                            job_category: job.category,
                            action: saved ? "removed" : "saved",
                          });
                        }
                      }}
                    >
                      <Icon name="bookmark" />
                      Zapisz ofertę
                    </button>
                  </>
                ) : !person ? (
                  <Link
                    className={ppButton({ full: true })}
                    to={`/auth/sign-in?audience=candidate&next=${encodeURIComponent(`/aplikuj/${job.slug}`)}`}
                  >
                    Wybierz osobę i aplikuj
                  </Link>
                ) : (
                  <p>Aplikacje są dostępne z profilu kandydata.</p>
                )}
                <p className="pp-offer-note">
                  Prototyp: aplikacja zostaje w tym przeglądarkowym scenariuszu.
                </p>
              </div>
            </section>
            <nav className="toc" aria-label="Sekcje oferty">
              <Link
                to={{ pathname: `/oferty/${job.slug}`, hash: "#role" }}
                aria-current={location.hash === "#role" ? "true" : undefined}
              >
                O roli
              </Link>
              <Link
                to={{ pathname: `/oferty/${job.slug}`, hash: "#employer" }}
                aria-current={location.hash === "#employer" ? "true" : undefined}
              >
                O firmie
              </Link>
            </nav>
          </aside>
          <div className="pp-offer-description">
            <section id="role" tabIndex={-1} className="panel prose pp-offer-section">
              <h2>O roli</h2>
              <JobDescription description={job.description} />
            </section>
          </div>
          <section className="panel pp-offer-employer" id="employer" tabIndex={-1}>
            <div className="pp-offer-employer-top">
              <CompanyLogo company={job.company} />
              <div>
                <p className="pp-eyebrow">Poznaj firmę</p>
                <h2>{job.company.name}</h2>
              </div>
            </div>
            <div className="pp-offer-employer-copy">
              <div>
                <p>{job.company.description}</p>
                <Link
                  className={ppButton({ variant: "secondary", compact: true })}
                  to={`/firmy/${job.company.slug}`}
                >
                  Oferty tej firmy <Icon name="arrow-right" className="icon-sm" />
                </Link>
              </div>
              <img className="pp-offer-employer-art" src={peopleArt} alt="" />
            </div>
          </section>
        </div>
        {related.length > 0 && (
          <section className="section">
            <div className="section-title">
              <h2>Może też Cię zainteresować</h2>
              <Link className={ppButton({ variant: "secondary" })} to="/oferty">
                Wszystkie oferty <Icon name="arrow-right" className="icon-sm" />
              </Link>
            </div>
            <div className="stack">
              {related.map((x) => (
                <JobCard key={x.id} job={x} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}

export function CompanyPage() {
  const { slug } = useParams();
  const { state } = usePrototype();
  const company = state.companies.find((x) => x.slug === slug);
  if (!company) return <NotFound />;
  const jobs = publishedJobs(state).filter((x) => x.companyId === company.id);
  // Panel & Piksel profile screen (screen recipe §7); no loud element on this screen.
  return (
    <article className="pp-root pp-company">
      <div className="container">
        <div className="layout-main-side pp-company-head">
          <div className="card">
            <CompanyLogo company={company} />
            <div className="card-body">
              <h1 className="pp-company-title">{company.name}</h1>
              <p className="pp-company-summary">{company.summary}</p>
              <p className="pp-company-description">{company.description}</p>
            </div>
          </div>
          <div className="panel">
            <dl className="desc">
              <div>
                <dt>
                  <Icon name="pin" className="icon-sm" />
                  Lokalizacja
                </dt>
                <dd>{company.location}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="users" className="icon-sm" />
                  Wielkość
                </dt>
                <dd>{company.sizeLabel}</dd>
              </div>
            </dl>
            {/^https?:\/\//i.test(company.websiteUrl) && (
              <a
                className="pp-company-site"
                href={company.websiteUrl}
                target="_blank"
                rel="noreferrer"
              >
                Strona firmy <Icon name="external" className="icon-sm" />
              </a>
            )}
          </div>
        </div>
        <section className="section">
          <div className="section-title">
            <h2>Otwarte role</h2>
          </div>
          {jobs.length > 0 ? (
            <div className="stack">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <p>Ta firma nie ma teraz aktywnych ofert.</p>
            </div>
          )}
        </section>
      </div>
    </article>
  );
}
