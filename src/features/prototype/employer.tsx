import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Icon, StatusBadge, ppButton } from "@/components/pp";
import { FormSelect } from "@/components/ui/form-select";
import {
  categoryLabels,
  functionLabels,
  remoteLabels,
  seniorityLabels,
  contractLabels,
} from "@/features/jobs/presentation";
import { currentPerson, jobSchema } from "./model";
import { usePrototype } from "./store";
import { NotFound } from "./shell";
import { captureEvent } from "./analytics";

export function EmployerJobs() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const jobs = state.jobs.filter((x) => x.companyId === person.companyId);
  // Panel & Piksel own-items list (screen recipe §10): one `.card` per job with a status badge.
  return (
    <div className="pp-root pp-app-page">
      <div className="page-head">
        <h1>Moje oferty</h1>
        <Link to="/app/oferty/nowa" className={ppButton()}>
          Dodaj ofertę
        </Link>
      </div>
      <div className="stack">
        {jobs.length ? (
          jobs.map((job) => (
            <article key={job.id} className="card pp-record-card">
              <div className="card-body">
                <div className="card-head">
                  <h2>
                    <Link to={`/app/oferty/${job.id}`}>{job.title}</Link>
                  </h2>
                  <Link
                    to={`/oferty/${job.slug}`}
                    className={ppButton({ variant: "secondary", compact: true })}
                  >
                    Zobacz ofertę
                  </Link>
                </div>
                <p className="card-sub pp-employer-job-meta">
                  {state.applications.filter((x) => x.jobId === job.id).length} aplikacji ·{" "}
                  <StatusBadge tone={job.publicationStatus === "published" ? "success" : "neutral"}>
                    {job.publicationStatus === "published" ? "Opublikowana" : "Szkic"}
                  </StatusBadge>
                </p>
              </div>
            </article>
          ))
        ) : (
          <div className="empty">
            <p>Nie masz jeszcze ofert. Dodaj pierwszą ofertę.</p>
          </div>
        )}
      </div>
    </div>
  );
}
export function EmployerJobEditor() {
  const { id } = useParams();
  const { state, run } = usePrototype();
  const person = currentPerson(state)!;
  const navigate = useNavigate();
  const existing = state.jobs.find((x) => x.id === id && x.companyId === person.companyId);
  const [title, setTitle] = useState(existing?.title ?? "");
  const [summary, setSummary] = useState(existing?.summary ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [source, setSource] = useState(existing?.sourceBrief ?? "");
  const [generated, setGenerated] = useState(existing?.generatedDescription ?? "");
  const [approved, setApproved] = useState(false);
  const [error, setError] = useState("");
  if (id !== "nowa" && !existing) return <NotFound />;
  function publish(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!approved) {
      setError("Zatwierdź opis przed publikacją.");
      return;
    }
    const data = new FormData(e.currentTarget);
    const newId = existing?.id ?? crypto.randomUUID();
    const parsed = jobSchema.safeParse({
      id: newId,
      slug: existing?.slug ?? `oferta-${newId}`,
      companyId: person.companyId,
      title,
      summary,
      description,
      sourceBrief: source,
      generatedDescription: generated,
      category: data.get("category"),
      function: data.get("function"),
      remoteStatus: data.get("remoteStatus"),
      locations: [String(data.get("location")).trim()],
      seniority: data.get("seniority"),
      contract: data.get("contract"),
      salaryMin: data.get("salaryMin") ? Number(data.get("salaryMin")) : undefined,
      salaryMax: data.get("salaryMax") ? Number(data.get("salaryMax")) : undefined,
      salaryCurrency: existing?.salaryCurrency ?? "PLN",
      salaryPeriod: existing?.salaryPeriod ?? "month",
      salaryKind: existing?.salaryKind ?? "gross",
      coordinates: (
        {
          warszawa: { latitude: 52.2297, longitude: 21.0122 },
          kraków: { latitude: 50.0647, longitude: 19.945 },
          wrocław: { latitude: 51.1079, longitude: 17.0385 },
          gdańsk: { latitude: 54.352, longitude: 18.6466 },
          poznań: { latitude: 52.4064, longitude: 16.9252 },
        } as Record<string, { latitude: number; longitude: number }>
      )[String(data.get("location")).trim().toLocaleLowerCase("pl")],
      publicationStatus: "published",
      publishedAt: existing?.publishedAt ?? new Date().toISOString(),
      expiryAt: existing?.expiryAt ?? "2099-12-31T23:59:59.000Z",
      verificationStatus: "employer_verified",
    });
    if (
      !parsed.success ||
      (parsed.data.salaryMin !== undefined &&
        parsed.data.salaryMax !== undefined &&
        parsed.data.salaryMin > parsed.data.salaryMax)
    ) {
      setError(
        "Sprawdź formularz: tytuł, lokalizacja, podsumowanie (min. 10 znaków), opis (min. 30 znaków) i widełki wynagrodzenia.",
      );
      return;
    }
    if (run({ type: "publish", job: parsed.data })) {
      captureEvent("job_published", {
        job_id: parsed.data.id,
        job_category: parsed.data.category,
        job_function: parsed.data.function,
        remote_status: parsed.data.remoteStatus,
        is_new: !existing,
      });
      navigate("/app/oferty");
    }
  }
  // Panel & Piksel form (screen recipe §8); `name` attributes, Zod validation and approval flow unchanged.
  return (
    <div className="pp-root pp-app-page">
      <div className="page-head">
        <h1>{existing ? "Edytuj ofertę" : "Nowa oferta"}</h1>
      </div>
      <form className="panel pp-form" onSubmit={publish}>
        <div className="field">
          <label htmlFor="job-title">Nazwa stanowiska</label>
          <input
            id="job-title"
            required
            maxLength={200}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setApproved(false);
            }}
          />
        </div>
        <div className="field">
          <label htmlFor="job-brief">Brief — kogo szukasz i do jakiego zadania?</label>
          <textarea
            id="job-brief"
            maxLength={12000}
            value={source}
            onChange={(e) => {
              setSource(e.target.value);
              setGenerated("");
              setApproved(false);
            }}
          />
        </div>
        <div className="pp-form-actions">
          <button
            type="button"
            className={ppButton({ variant: "secondary" })}
            disabled={source.trim().length < 20 || title.trim().length < 3}
            onClick={() => {
              setGenerated(
                `${title}\n\nO roli\n${source.trim().slice(0, 10000)}\n\nJak pracujemy\nŁączymy potrzeby użytkowników, odpowiedzialne wykorzystanie AI i mierzalne efekty.\n\nProces rekrutacji\nPrześlij aplikację i opowiedz o projekcie, w którym Twoje decyzje wpłynęły na wynik.`,
              );
              setApproved(false);
            }}
          >
            Przygotuj opis z AI
          </button>
        </div>
        {generated && (
          <section className="callout pp-proposal">
            <h2>Propozycja opisu</h2>
            <p>{generated}</p>
            <button
              type="button"
              className={ppButton({ variant: "secondary" })}
              onClick={() => {
                setDescription(generated);
                if (!summary) setSummary(source.slice(0, 180));
                setApproved(false);
              }}
            >
              Użyj propozycji
            </button>
          </section>
        )}
        <div className="field">
          <label htmlFor="job-summary">Krótkie podsumowanie</label>
          <textarea
            id="job-summary"
            required
            minLength={10}
            maxLength={12000}
            value={summary}
            onChange={(e) => {
              setSummary(e.target.value);
              setApproved(false);
            }}
          />
        </div>
        <div className="field">
          <label htmlFor="job-description">Opis oferty</label>
          <textarea
            id="job-description"
            required
            minLength={30}
            maxLength={12000}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setApproved(false);
            }}
          />
        </div>
        <div className="pp-form-grid">
          {(
            [
              ["category", "Kategoria", categoryLabels, existing?.category ?? "build"],
              ["function", "Funkcja", functionLabels, existing?.function ?? "engineering"],
              ["remoteStatus", "Tryb pracy", remoteLabels, existing?.remoteStatus ?? "hybrid"],
              ["seniority", "Poziom", seniorityLabels, existing?.seniority ?? "mid"],
              ["contract", "Umowa", contractLabels, existing?.contract ?? "employment"],
            ] as const
          ).map(([name, label, values, value]) => (
            <div className="field" key={name}>
              <label htmlFor={`job-${name}`}>{label}</label>
              <FormSelect
                id={`job-${name}`}
                name={name}
                ariaLabel={label}
                defaultValue={value}
                options={Object.entries(values).map(([value, label]) => ({ value, label }))}
              />
            </div>
          ))}
          <div className="field">
            <label htmlFor="job-location">Lokalizacja</label>
            <input
              id="job-location"
              name="location"
              required
              maxLength={200}
              defaultValue={existing?.locations.join(" / ") ?? "Warszawa"}
            />
          </div>
          <div className="field">
            <label htmlFor="job-salary-min">Wynagrodzenie od (PLN brutto / mies.)</label>
            <input
              id="job-salary-min"
              name="salaryMin"
              type="number"
              min="0"
              defaultValue={existing?.salaryMin}
            />
          </div>
          <div className="field">
            <label htmlFor="job-salary-max">Wynagrodzenie do (PLN brutto / mies.)</label>
            <input
              id="job-salary-max"
              name="salaryMax"
              type="number"
              min="0"
              defaultValue={existing?.salaryMax}
            />
          </div>
        </div>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={approved}
            onChange={(e) => setApproved(e.target.checked)}
            aria-label="Zatwierdzam treść oferty"
          />
          <span>Zatwierdzam treść oferty do publikacji.</span>
        </label>
        {error && (
          <div role="alert" className="notice notice-error">
            <span className="notice-icon">
              <Icon name="error" />
            </span>
            <p className="notice-body">{error}</p>
          </div>
        )}
        <div className="pp-form-actions">
          <button type="submit" className={ppButton()} disabled={!approved}>
            Opublikuj ofertę
          </button>
        </div>
      </form>
    </div>
  );
}
export function CompanyEditor() {
  const { state, run } = usePrototype();
  const person = currentPerson(state)!;
  const company = state.companies.find((x) => x.id === person.companyId)!;
  const [message, setMessage] = useState("");
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (
      run({
        type: "company",
        name: String(data.get("name")),
        description: String(data.get("description")),
      })
    ) {
      captureEvent("company_profile_saved", { company_id: company.id });
      setMessage("Dane firmy zostały zapisane.");
    }
  }
  return (
    <div className="pp-root pp-app-page">
      <div className="page-head">
        <h1>Twoja organizacja</h1>
      </div>
      <form className="panel pp-form" onSubmit={save}>
        <div className="field">
          <label htmlFor="company-name">Nazwa firmy</label>
          <input
            id="company-name"
            name="name"
            required
            maxLength={200}
            defaultValue={company.name}
          />
        </div>
        <div className="field">
          <label htmlFor="company-description">Opis firmy</label>
          <textarea
            id="company-description"
            name="description"
            maxLength={12000}
            defaultValue={company.description}
          />
        </div>
        <div className="pp-form-actions">
          <button type="submit" className={ppButton()}>
            Zapisz dane firmy
          </button>
        </div>
        {message && (
          <div role="status" className="notice notice-success">
            <span className="notice-icon">
              <Icon name="check" />
            </span>
            <p className="notice-body">{message}</p>
          </div>
        )}
        <Link className="pp-form-link" to={`/firmy/${company.slug}`}>
          Zobacz profil firmy
        </Link>
      </form>
    </div>
  );
}
