import type { ReactNode, Ref } from "react";
import { Link } from "react-router";
import { Icon, toneIcon } from "@/components/pp";
import { stageStatusTone } from "@/features/applications/presentation";
import { ProcessTimeline } from "@/components/process-timeline";
import { RecordSheet } from "@/components/record-sheet";
import { CvAttachment } from "./cv-attachment";
import { MatchScore } from "./match-score";
import { ScopeCardFacts } from "./scope-card";
import { useVisibleOnce } from "./use-visible-once";
import { stageLabels, type Application, type Stage } from "./model";

type RecordEvent = { stage: Stage; at: string; note?: string };
const dateFormat = new Intl.DateTimeFormat("pl-PL", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** Role controllers authorize the record and project the history before rendering. */
export function ApplicationRecord({
  application,
  companyName,
  audience,
  history,
  statusRef,
  children,
  footer,
  showScopeCard = true,
  onScopeCardVisible,
  onTabChange,
}: {
  application: Pick<
    Application,
    | "candidateId"
    | "candidateName"
    | "jobTitle"
    | "stage"
    | "answer"
    | "cv"
    | "score"
    | "summary"
    | "scopeCard"
  >;
  companyName: string;
  audience: "candidate" | "employer";
  history: RecordEvent[];
  statusRef?: Ref<HTMLSpanElement>;
  children?: ReactNode;
  footer?: ReactNode;
  /** False hides the card entirely (employer view outside the scope_card experiment arm). */
  showScopeCard?: boolean;
  /** Called once after the card has been in view for at least one second. */
  onScopeCardVisible?: () => void;
  onTabChange?: (tab: string) => void;
}) {
  const candidate = audience === "candidate";
  const title = candidate ? application.jobTitle : application.candidateName;
  const context = candidate ? application.candidateName : application.jobTitle;
  const submitted = history[0];
  const tone = stageStatusTone[application.stage];
  // Panel & Piksel record (design.md §6.25): breadcrumbs, status badge, tabs with panels, `ol.timeline`.
  // Test/analytics hooks kept: `.recruiting-record`, `.record-meta`, `.record-stage` (focus target), tab roles.
  return (
    <article className="pp-root pp-app-page recruiting-record">
      <header className="pp-record-head">
        <nav aria-label="Ścieżka nawigacji">
          <ol className="breadcrumbs">
            <li>
              <Link to={candidate ? "/app/aplikacje" : "/app/kandydaci"}>
                {candidate ? "Moje aplikacje" : "Kandydaci"}
              </Link>
            </li>
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
        <h1 className="pp-h1">{title}</h1>
        <div className="record-meta pp-record-meta">
          <span>
            {context} · {companyName}
          </span>
          <span
            className="badge badge-status record-stage"
            data-status={tone}
            tabIndex={-1}
            ref={statusRef}
          >
            <Icon name={toneIcon[tone]} />
            {stageLabels[application.stage]}
          </span>
          <MatchScore score={application.score} />
          {submitted && (
            <span>
              Złożona:{" "}
              <time dateTime={submitted.at}>{dateFormat.format(new Date(submitted.at))}</time>
            </span>
          )}
        </div>
      </header>
      <div className="pp-record-layout">
        <RecordSheet
          label={candidate ? "Twoja wysłana aplikacja" : "Materiały kandydata"}
          lead={
            showScopeCard ? (
              <VisibleScopeCard card={application.scopeCard} onVisible={onScopeCardVisible} />
            ) : undefined
          }
          onValueChange={onTabChange}
          sections={[
            {
              value: "answer",
              label: "Odpowiedź",
              content: (
                <>
                  <h3>Przesłana aplikacja</h3>
                  <p>{application.answer}</p>
                </>
              ),
            },
            {
              value: "cv",
              label: "CV",
              content: (
                <>
                  <h3>CV z momentu aplikowania</h3>
                  <CvAttachment
                    candidateId={application.candidateId}
                    fallbackText={application.cv}
                    layout="row"
                    preview
                  />
                </>
              ),
            },
          ]}
          footer={footer}
        >
          {children}
        </RecordSheet>
        <aside className="pp-record-margin" aria-label="Historia i podsumowanie">
          <section className="panel" aria-labelledby="process-heading">
            <h2 id="process-heading">Historia procesu</h2>
            <ProcessTimeline
              items={history.map((event, index) => ({
                id: `${index}-${event.at}`,
                title: stageLabels[event.stage],
                dateTime: event.at,
                content: event.note || undefined,
                stopped: event.stage === "rejected" || event.stage === "withdrawn",
              }))}
            />
          </section>
          <section className="panel" aria-labelledby="summary-heading">
            <h2 id="summary-heading">Podsumowanie</h2>
            <p>{application.summary}</p>
          </section>
        </aside>
      </div>
    </article>
  );
}

function VisibleScopeCard({
  card,
  onVisible,
}: {
  card: Application["scopeCard"];
  onVisible?: () => void;
}) {
  const ref = useVisibleOnce<HTMLDivElement>(() => onVisible?.(), {
    enabled: Boolean(onVisible),
    minMs: 1000,
  });
  return (
    <div ref={ref}>
      <ScopeCardFacts card={card} id="record-scope-card" />
    </div>
  );
}
