import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type CSSProperties,
} from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { ConfettiBurst, type ConfettiOrigin } from "@/components/confetti-burst";
import { JobCard } from "@/features/jobs/job-card";
import { Icon, StatusBadge, ppButton } from "@/components/pp";
import { stageStatusTone } from "@/features/applications/presentation";
import { ApplicationOfferPreview } from "@/features/jobs/application-offer-preview";
import { usePrototype } from "./store";
import { cn } from "@/lib/utils";
import {
  currentPerson,
  emptyScopeCard,
  publishedJobs,
  SCOPE_CARD_EMPTY_TEXT,
  stageLabels,
  MIN_APPLICATION_ANSWER_LENGTH,
  type Application,
  type ScopeCard,
} from "./model";
import { ScopeCardEditor, ScopeCardFacts } from "./scope-card";
import { useVisibleOnce } from "./use-visible-once";
import { employerSeesScopeCard, hasScopeCard, truncate } from "./experiment";
import { Empty, NotFound } from "./shell";
import { CvAttachment } from "./cv-attachment";
import { MatchScore } from "./match-score";
import { RecruitingApplication } from "./recruiting-application";
import { CandidateApplication } from "./candidate-application";
import { captureEvent } from "./analytics";

export function PersonPicker() {
  const { state, run } = usePrototype();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");
  const audience = params.get("audience");
  const people =
    audience === "candidate" || audience === "employer"
      ? state.people.filter((person) => person.role === audience)
      : state.people;
  const safeNext = next && /^\/(?!\/)/.test(next) && !next.startsWith("/auth") ? next : null;
  // Panel & Piksel: one panel per persona; the button keeps the immediate select-and-navigate behaviour.
  return (
    <section className="pp-root pp-page">
      <div className="container">
        <h1 className="pp-h1">Wybierz osobę</h1>
        <p className="pp-lead">
          Wybierz profil, z którego chcesz korzystać w prototypie. Hasło nie jest potrzebne.
        </p>
        <div className="pp-people">
          {people.map((person, index) => (
            <article key={person.id} className="panel">
              <div className="pp-person-head">
                <span
                  className="avatar avatar-xl"
                  style={{ "--av": `var(--avatar-${(index % 6) + 1})` } as CSSProperties}
                  aria-hidden="true"
                >
                  {person.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <div>
                  <h2>{person.name}</h2>
                  <p>{person.headline}</p>
                </div>
              </div>
              <button
                type="button"
                className={ppButton({ variant: "secondary", full: true })}
                onClick={() => {
                  run({ type: "select_person", id: person.id });
                  navigate(
                    person.role === "candidate"
                      ? (safeNext ?? "/app")
                      : person.role === "employer"
                        ? "/app/oferty"
                        : "/app/case",
                  );
                }}
              >
                Wejdź jako {person.name}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export function RequireRole({
  role,
  children,
}: {
  role?: "candidate" | "employer" | "operator";
  children: ReactNode;
}) {
  const { state } = usePrototype();
  const person = currentPerson(state);
  if (!person) return <PersonPicker />;
  if (role && person.role !== role)
    return (
      <Empty>
        <p>
          Ten widok jest dostępny dla{" "}
          {role === "candidate" ? "kandydata" : role === "employer" ? "pracodawcy" : "prowadzącego"}
          .
        </p>
        <Link className={ppButton({ variant: "secondary" })} to="/auth/sign-in">
          Zmień osobę
        </Link>
      </Empty>
    );
  return children;
}
export function WorkspaceHome() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  if (person.role === "operator") return <Navigate to="/app/case" replace />;
  const candidate = person.role === "candidate";
  const applications = state.applications.filter((a) =>
    candidate ? a.candidateId === person.id : a.companyId === person.companyId,
  );
  // Panel & Piksel overview (design.md §6.25): `.stats` tiles with pixel numbers and the two section actions.
  return (
    <div className="pp-root pp-app-page">
      <h1 className="pp-h1">Witaj, {person.name.split(" ")[0]}</h1>
      <div className="stats">
        {[
          ["Aplikacje", applications.length],
          [
            candidate ? "Zapisane oferty" : "Twoje oferty",
            candidate
              ? state.saved.filter((x) => x.candidateId === person.id).length
              : state.jobs.filter((x) => x.companyId === person.companyId).length,
          ],
          [
            "W trakcie procesu",
            applications.filter((x) => !["rejected", "withdrawn", "hired"].includes(x.stage))
              .length,
          ],
        ].map(([label, value]) => (
          <div className="stat" key={label}>
            <span className="stat-label">{label}</span>
            <strong className="stat-value">{value}</strong>
          </div>
        ))}
      </div>
      <div className="pp-actions">
        <Link className={ppButton()} to={candidate ? "/oferty" : "/app/kandydaci"}>
          {candidate ? "Przeglądaj oferty" : "Przejrzyj kandydatów"}
        </Link>
        <Link
          className={ppButton({ variant: "secondary" })}
          to={candidate ? "/app/profil" : "/app/oferty"}
        >
          {candidate ? "Edytuj profil" : "Zarządzaj ofertami"}
        </Link>
      </div>
    </div>
  );
}
export function ProfilePage({ preview = false }: { preview?: boolean }) {
  const { state, run } = usePrototype();
  const person = currentPerson(state)!;
  const [message, setMessage] = useState("");
  const [scopeCard, setScopeCard] = useState<ScopeCard>(person.scopeCard ?? emptyScopeCard);
  const [scopeMessage, setScopeMessage] = useState("");
  function saveScopeCard(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (run({ type: "scope_card", value: scopeCard })) {
      captureEvent("scope_card_saved", { source: "profile" });
      setScopeMessage("Karta „Mój zakres” została zapisana w profilu.");
    }
  }
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (
      run({
        type: "profile",
        value: {
          name: String(data.get("name")),
          headline: String(data.get("headline")),
          bio: String(data.get("bio")),
          location: String(data.get("location")),
        },
      })
    ) {
      captureEvent("profile_saved");
      setMessage("Profil został zapisany.");
    }
  }
  // Panel & Piksel profile (screen recipe §8 forms, §6.25 `dl.desc`); edit and preview share the screen.
  return (
    <div className="pp-root pp-app-page">
      <div className="page-head">
        <h1>{preview ? person.name : "Twój profil"}</h1>
        <Link
          to={preview ? "/app/profil" : "/app/profil/podglad"}
          className={ppButton({ variant: "secondary" })}
        >
          {preview ? "Edytuj profil" : "Podgląd profilu"}
        </Link>
      </div>
      {preview ? (
        <div className="panel pp-profile-preview">
          <h2>{person.headline}</h2>
          <p>{person.location}</p>
          <p>{person.bio}</p>
          {person.role === "candidate" && (
            <ScopeCardFacts card={person.scopeCard} id="profile-scope-card" />
          )}
        </div>
      ) : (
        <form onSubmit={save} className="panel pp-form">
          <div className="field">
            <label htmlFor="profile-name">Imię i nazwisko</label>
            <input
              id="profile-name"
              name="name"
              required
              maxLength={200}
              defaultValue={person.name}
            />
          </div>
          <div className="field">
            <label htmlFor="profile-headline">Nagłówek zawodowy</label>
            <input
              id="profile-headline"
              name="headline"
              required
              maxLength={200}
              defaultValue={person.headline}
            />
          </div>
          <div className="field">
            <label htmlFor="profile-location">Lokalizacja</label>
            <input
              id="profile-location"
              name="location"
              required
              maxLength={200}
              defaultValue={person.location}
            />
          </div>
          <div className="field">
            <label htmlFor="profile-bio">O mnie</label>
            <textarea id="profile-bio" name="bio" maxLength={12000} defaultValue={person.bio} />
          </div>
          <div className="pp-form-actions">
            <button type="submit" className={ppButton()}>
              Zapisz profil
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
        </form>
      )}
      {!preview && person.role === "candidate" && (
        <form
          onSubmit={saveScopeCard}
          className="panel pp-form"
          aria-labelledby="profile-scope-title"
        >
          <h2 id="profile-scope-title">Mój zakres</h2>
          <p className="pp-form-intro">
            Opisz raz jeden projekt i swój wkład. Karta wypełni się przy kolejnych aplikacjach, a
            pracodawca zobaczy ją na górze zgłoszenia dokładnie w tej formie.
          </p>
          <ScopeCardEditor value={scopeCard} onChange={setScopeCard} idPrefix="profile-scope" />
          <div className="pp-form-actions">
            <button type="submit" className={ppButton()}>
              Zapisz kartę
            </button>
          </div>
          {scopeMessage && (
            <div role="status" className="notice notice-success">
              <span className="notice-icon">
                <Icon name="check" />
              </span>
              <p className="notice-body">{scopeMessage}</p>
            </div>
          )}
        </form>
      )}
      <section className="panel pp-form" aria-labelledby="profile-cv-title">
        <h2 id="profile-cv-title">CV</h2>
        <CvAttachment candidateId={person.id} fallbackText={person.cv} />
      </section>
    </div>
  );
}
export function SavedPage() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const jobs = publishedJobs(state).filter((job) =>
    state.saved.some((x) => x.candidateId === person.id && x.jobId === job.id),
  );
  return (
    <div className="pp-root pp-app-page">
      <div className="page-head">
        <h1>Zapisane oferty</h1>
      </div>
      {jobs.length ? (
        <div className="stack">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} saved />
          ))}
        </div>
      ) : (
        <div className="empty">
          <span className="sprite sprite-xl s-bookmark" aria-hidden="true" />
          <p>Nie masz jeszcze zapisanych ofert.</p>
          <Link className={ppButton({ variant: "secondary" })} to="/oferty">
            Przeglądaj oferty
          </Link>
        </div>
      )}
    </div>
  );
}
/** Keyed by offer so form state and tracking refs never carry over between offers. */
export function ApplyPage() {
  const { slug } = useParams();
  return <ApplyForm key={slug} slug={slug} />;
}
function ApplyForm({ slug }: { slug?: string }) {
  const { state, run, logEvent } = usePrototype();
  const person = currentPerson(state)!;
  const navigate = useNavigate();
  const job = publishedJobs(state).find((x) => x.slug === slug);
  const draft = state.drafts.find((x) => x.jobId === job?.id && x.candidateId === person.id);
  const notes = draft?.notes ?? "";
  const generated = draft?.generated ?? "";
  const [answer, setAnswer] = useState(draft?.answer ?? "");
  const [scopeCard, setScopeCard] = useState<ScopeCard>(
    draft?.scopeCard ?? person.scopeCard ?? emptyScopeCard,
  );
  const [skipped, setSkipped] = useState(false);
  const skipToggle = useRef<HTMLButtonElement>(null);
  const focusAfterSkip = useRef(false);
  const started = useRef(false);
  const reachedScopeCard = useRef(false);
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [attempted, setAttempted] = useState(false);
  const answerInput = useRef<HTMLTextAreaElement>(null);
  const sendButton = useRef<HTMLButtonElement>(null);
  const submittedOnce = useRef(false);
  const [submitted, setSubmitted] = useState(false);
  const [confettiOrigin, setConfettiOrigin] = useState<ConfettiOrigin | null>(null);
  useEffect(() => {
    if (!submitted) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    const timeout = window.setTimeout(() => navigate("/app/aplikacje?wyslano=1"), delay);
    return () => window.clearTimeout(timeout);
  }, [submitted, navigate]);
  const existing = state.applications.find(
    (x) => x.jobId === job?.id && x.candidateId === person.id,
  );
  const formShown = Boolean(job && (!existing || submitted));
  const jobId = job?.id;
  const prefilledFromProfile = Boolean(person.scopeCard && !draft?.scopeCard);
  const scopeSection = useVisibleOnce<HTMLElement>(
    () => {
      reachedScopeCard.current = true;
      if (jobId)
        logEvent({
          event: "scope_card_section_viewed",
          jobId,
          attrs: { prefilled_from_profile: prefilledFromProfile },
        });
    },
    { enabled: formShown },
  );
  // Leaving a started, unsent form counts as abandoned (in-app navigation or closing the tab).
  useEffect(() => {
    if (!jobId || !formShown) return;
    let logged = false;
    const abandon = () => {
      if (logged || !started.current || submittedOnce.current) return;
      logged = true;
      logEvent({
        event: "application_form_abandoned",
        jobId,
        attrs: { reached_scope_card_section: reachedScopeCard.current },
      });
    };
    window.addEventListener("pagehide", abandon);
    return () => {
      window.removeEventListener("pagehide", abandon);
      abandon();
    };
    // logEvent is recreated per render; it reads the latest state through the store ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, formShown]);
  useEffect(() => {
    if (!focusAfterSkip.current) return;
    focusAfterSkip.current = false;
    if (skipped) skipToggle.current?.focus();
    else document.getElementById("application-scope-project")?.focus();
  }, [skipped]);
  const answerLength = answer.trim().length;
  const answerInvalid = attempted && answerLength < MIN_APPLICATION_ANSWER_LENGTH;
  const consentInvalid = attempted && !consent;
  if (!job) return <NotFound />;
  if (existing && !submitted)
    return (
      <section className="pp-root pp-page">
        <div className="container pp-apply-done">
          <div role="status" className="notice notice-info">
            <span className="notice-icon">
              <Icon name="info" />
            </span>
            <p className="notice-body">Aplikacja na tę ofertę została już wysłana.</p>
          </div>
          <Link to={`/app/aplikacje/${existing.id}`} className={ppButton()}>
            Zobacz aplikację
          </Link>
        </div>
      </section>
    );
  function submit(e: FormEvent) {
    e.preventDefault();
    if (submittedOnce.current) return;
    setAttempted(true);
    if (answerLength < MIN_APPLICATION_ANSWER_LENGTH) {
      answerInput.current?.focus();
      return;
    }
    if (!consent) {
      document.getElementById("application-consent")?.focus();
      return;
    }
    if (
      run({
        type: "submit",
        jobId: job!.id,
        notes,
        generated,
        answer,
        scopeCard: skipped ? undefined : scopeCard,
        consent,
      })
    ) {
      captureEvent("application_submitted", {
        job_id: job!.id,
        job_category: job!.category,
        included_scope_card: !skipped,
      });
      submittedOnce.current = true;
      setSubmitted(true);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const rect = sendButton.current?.getBoundingClientRect();
        if (rect)
          setConfettiOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }
    }
  }
  // Panel & Piksel application form (screen recipe §8). Analytics hooks, focus handling and field ids unchanged;
  // `.application-page` stays as the E2E/axe hook.
  return (
    <section className="pp-root pp-page application-page">
      <div className="container">
        <nav aria-label="Powrót do oferty">
          <ol className="breadcrumbs">
            <li>
              <Link to={`/oferty/${job.slug}`}>Wróć do oferty</Link>
            </li>
          </ol>
        </nav>
        <div className="page-head">
          <div>
            <h1>Aplikuj na ofertę</h1>
            <p>Sprawdź ofertę i opowiedz, dlaczego pasujesz do tej roli.</p>
          </div>
        </div>
        <div className="pp-apply-layout">
          <ApplicationOfferPreview job={job} />
          <form
            noValidate
            onSubmit={submit}
            className="panel pp-apply-form"
            aria-labelledby="application-form-title"
          >
            <div className="pp-apply-intro">
              <h2 id="application-form-title">Twoja aplikacja</h2>
              <p>
                Aplikujesz jako <strong>{person.name}</strong>.
              </p>
            </div>
            <section className="pp-apply-section" aria-labelledby="application-cv-title">
              <h3 id="application-cv-title">Twoje CV</h3>
              <p className="pp-apply-help">Do aplikacji dołączymy CV z Twojego profilu.</p>
              <CvAttachment
                candidateId={person.id}
                fallbackText={person.cv}
                layout="row"
                contextLabel="CV z Twojego profilu"
              />
            </section>
            <section
              ref={scopeSection}
              className="pp-apply-section"
              aria-labelledby="application-scope-title"
            >
              <h3 id="application-scope-title">Mój zakres</h3>
              {skipped ? (
                <>
                  <p className="pp-apply-help">
                    Pominięto kartę. Aplikacja zostanie wysłana bez karty „Mój zakres”.
                  </p>
                  <div className="pp-form-actions">
                    <button
                      ref={skipToggle}
                      type="button"
                      className={ppButton({ variant: "secondary" })}
                      disabled={submitted}
                      onClick={() => {
                        focusAfterSkip.current = true;
                        setSkipped(false);
                        setConsent(false);
                      }}
                    >
                      Wypełnij kartę
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="pp-apply-help">
                    Opisz jeden projekt i swój wkład. Pracodawca zobaczy tę kartę na górze
                    zgłoszenia, przed Twoją odpowiedzią — dokładnie w tej formie, bez przepisywania.
                    Wszystkie pola są opcjonalne.
                  </p>
                  {prefilledFromProfile && (
                    <p className="pp-apply-help">
                      Karta została wypełniona z Twojego profilu. Zmiany tutaj dotyczą tylko tej
                      aplikacji, dopóki nie zapiszesz ich w profilu.
                    </p>
                  )}
                  <ScopeCardEditor
                    value={scopeCard}
                    onChange={(value) => {
                      started.current = true;
                      setScopeCard(value);
                      setConsent(false);
                    }}
                    idPrefix="application-scope"
                    disabled={submitted}
                  />
                  <div className="pp-form-actions">
                    <button
                      type="button"
                      className={ppButton({ variant: "secondary" })}
                      disabled={submitted}
                      onClick={() => {
                        if (run({ type: "scope_card", value: scopeCard })) {
                          captureEvent("scope_card_saved", { source: "application" });
                          setMessage("Karta „Mój zakres” została zapisana w profilu.");
                        }
                      }}
                    >
                      Zapisz kartę w profilu
                    </button>
                    <button
                      ref={skipToggle}
                      type="button"
                      className="chip-clear pp-apply-skip"
                      disabled={submitted}
                      onClick={() => {
                        started.current = true;
                        focusAfterSkip.current = true;
                        logEvent({ event: "scope_card_skipped", jobId: job.id });
                        setSkipped(true);
                        setConsent(false);
                      }}
                    >
                      Pomiń kartę
                    </button>
                  </div>
                </>
              )}
            </section>
            <section className="pp-apply-section" aria-label="Odpowiedź do aplikacji">
              <div className={cn("field", answerInvalid && "is-error")}>
                <label htmlFor="application-answer">Dlaczego pasujesz do tej roli?</label>
                <textarea
                  id="application-answer"
                  disabled={submitted}
                  ref={answerInput}
                  required
                  minLength={MIN_APPLICATION_ANSWER_LENGTH}
                  maxLength={12000}
                  rows={6}
                  aria-invalid={answerInvalid || undefined}
                  aria-describedby="application-answer-help"
                  value={answer}
                  onChange={(e) => {
                    started.current = true;
                    setAnswer(e.target.value);
                    setConsent(false);
                  }}
                />
                <p
                  id="application-answer-help"
                  role={answerInvalid ? "alert" : undefined}
                  className={answerInvalid ? "field-error" : "field-hint"}
                >
                  {answerInvalid
                    ? `Odpowiedź jest za krótka. Wpisz co najmniej ${MIN_APPLICATION_ANSWER_LENGTH} znaków (obecnie: ${answerLength}).`
                    : `Minimum ${MIN_APPLICATION_ANSWER_LENGTH} znaków. Obecnie: ${answerLength}.`}
                </p>
              </div>
            </section>
            <div className="pp-apply-section">
              <label className="checkbox pp-apply-consent">
                <input
                  type="checkbox"
                  id="application-consent"
                  disabled={submitted}
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  aria-invalid={consentInvalid || undefined}
                  aria-describedby={consentInvalid ? "application-consent-error" : undefined}
                  aria-label="Zatwierdzam treść i przesłanie aplikacji"
                />
                <span>
                  Zatwierdzam treść aplikacji i przesłanie profilu oraz przykładowego CV pracodawcy.
                </span>
              </label>
              {consentInvalid && (
                <p id="application-consent-error" className="field-error" role="alert">
                  Zatwierdź treść aplikacji i jej przesłanie pracodawcy.
                </p>
              )}
              <div className="pp-form-actions pp-apply-actions">
                <button
                  ref={sendButton}
                  type="submit"
                  disabled={submitted}
                  className={ppButton({ className: "application-send" })}
                >
                  {submitted && <Icon name="check" />}
                  {submitted ? "Wysłano!" : "Wyślij aplikację"}
                </button>
                <button
                  type="button"
                  disabled={submitted}
                  className={ppButton({ variant: "secondary" })}
                  onClick={() => {
                    if (
                      run({ type: "draft", jobId: job.id, notes, generated, answer, scopeCard })
                    ) {
                      captureEvent("application_draft_saved", {
                        job_id: job.id,
                        job_category: job.category,
                      });
                      setMessage("Szkic został zapisany.");
                    }
                  }}
                >
                  Zapisz szkic
                </button>
              </div>
              <p role="status" className={submitted || !message ? "sr-only" : "pp-apply-status"}>
                {submitted ? "Wysłano aplikację. Otwieramy listę Twoich aplikacji." : message}
              </p>
              <p className="pp-apply-help">
                Prototyp: aplikacja zostaje w tym przeglądarkowym scenariuszu.
              </p>
            </div>
          </form>
        </div>
      </div>
      <ConfettiBurst origin={confettiOrigin} />
    </section>
  );
}
function ScopeCardLines({ application }: { application: Application }) {
  const { logEvent } = usePrototype();
  const ref = useVisibleOnce<HTMLDivElement>(
    () =>
      logEvent({
        event: "employer_scope_card_impression",
        applicationId: application.id,
        attrs: { place: "list" },
      }),
    { minMs: 1000 },
  );
  const card = application.scopeCard;
  return (
    <div ref={ref} className="application-scope-lines">
      <p>
        <strong>Mój własny wkład:</strong> {card?.ownWork.trim() || SCOPE_CARD_EMPTY_TEXT}
      </p>
      <p>
        <strong>Wkład innych osób:</strong>{" "}
        {card?.othersWork.trim() ? truncate(card.othersWork) : SCOPE_CARD_EMPTY_TEXT}
      </p>
    </div>
  );
}
export function ApplicationsPage({ employer = false }: { employer?: boolean }) {
  const { state, logEvent } = usePrototype();
  const person = currentPerson(state)!;
  const [query, setQuery] = useState("");
  const [params] = useSearchParams();
  const listLogged = useRef(false);
  useEffect(() => {
    if (!employer || listLogged.current) return;
    listLogged.current = true;
    const companyApplications = state.applications.filter((x) => x.companyId === person.companyId);
    for (const jobId of new Set(companyApplications.map((x) => x.jobId))) {
      const forJob = companyApplications.filter((x) => x.jobId === jobId);
      logEvent({
        event: "employer_candidate_list_viewed",
        jobId,
        attrs: { n_applications: forJob.length, n_with_card: forJob.filter(hasScopeCard).length },
      });
    }
    // Logged once per visit of the list, one event per job present.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const applications = state.applications.filter(
    (x) =>
      (employer ? x.companyId === person.companyId : x.candidateId === person.id) &&
      `${x.candidateName} ${x.jobTitle}`
        .toLocaleLowerCase("pl")
        .includes(query.toLocaleLowerCase("pl")),
  );
  // Panel & Piksel list of records (screen recipe §10): search field, one `.card` per application with a status
  // badge and score. The E1 `ScopeCardLines` element (visibility measurement) is rendered unchanged.
  return (
    <div className="pp-root pp-app-page">
      <div className="page-head">
        <h1>{employer ? "Kandydaci" : "Moje aplikacje"}</h1>
      </div>
      {params.has("wyslano") && (
        <div role="status" className="notice notice-success pp-page-notice">
          <span className="notice-icon">
            <Icon name="check" />
          </span>
          <p className="notice-body">Aplikacja została wysłana.</p>
        </div>
      )}
      <div className="field pp-search-field">
        <label htmlFor="applications-query">
          {employer ? "Szukaj kandydata lub oferty" : "Szukaj oferty"}
        </label>
        <input id="applications-query" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="stack pp-records">
        {applications.length ? (
          applications.map((a) => (
            <article className="card pp-record-card" key={a.id}>
              <div className="card-body">
                <div className="card-head">
                  <h2>
                    <Link to={`${employer ? "/app/kandydaci" : "/app/aplikacje"}/${a.id}`}>
                      {employer ? a.candidateName : a.jobTitle}
                    </Link>
                  </h2>
                  <MatchScore score={a.score} />
                </div>
                <p className="card-sub">
                  {employer ? a.jobTitle : state.companies.find((x) => x.id === a.companyId)?.name}
                </p>
                <StatusBadge tone={stageStatusTone[a.stage]}>{stageLabels[a.stage]}</StatusBadge>
                {employer && employerSeesScopeCard(state, a.jobId) && (
                  <ScopeCardLines application={a} />
                )}
                {employer && <p className="pp-record-summary">{a.summary}</p>}
              </div>
            </article>
          ))
        ) : (
          <div className="empty">
            <p>Brak aplikacji spełniających kryteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
export function ApplicationDetail({ employer = false }: { employer?: boolean }) {
  const { id } = useParams();
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const application = state.applications.find(
    (x) =>
      x.id === id && (employer ? x.companyId === person.companyId : x.candidateId === person.id),
  );
  if (!application) return <NotFound />;
  if (employer) return <RecruitingApplication key={application.id} application={application} />;
  return <CandidateApplication key={application.id} application={application} />;
}
