import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ppButton } from "@/components/pp";
import { ApplicationRecord } from "./application-record";
import { employerSeesScopeCard, hasScopeCard } from "./experiment";
import { nextStages, stageLabels, type Application } from "./model";
import { usePrototype } from "./store";
import { captureEvent } from "./analytics";

export function RecruitingApplication({ application }: { application: Application }) {
  const { state, run, logEvent } = usePrototype();
  const [note, setNote] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const statusRef = useRef<HTMLSpanElement>(null);
  const pendingFocus = useRef(false);
  const company = state.companies.find((item) => item.id === application.companyId);
  const availableStages = nextStages[application.stage];
  const showScopeCard = employerSeesScopeCard(state, application.jobId);
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    logEvent({
      event: "employer_application_opened",
      applicationId: application.id,
      attrs: { has_card: hasScopeCard(application) },
    });
    // Logged once per visit of this record.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (pendingFocus.current) {
      statusRef.current?.focus();
      pendingFocus.current = false;
    }
  }, [application.stage]);

  return (
    <>
      <ApplicationRecord
        application={application}
        companyName={company?.name ?? ""}
        audience="employer"
        history={application.events}
        showScopeCard={showScopeCard}
        onScopeCardVisible={() =>
          logEvent({
            event: "employer_scope_card_impression",
            applicationId: application.id,
            attrs: { place: "detail" },
          })
        }
        onTabChange={(tab) =>
          logEvent({ event: "employer_tab_opened", applicationId: application.id, attrs: { tab } })
        }
        statusRef={statusRef}
        footer={
          availableStages.length > 0 ? (
            <>
              <p className="record-caption">Notatka zapisze się w historii po zmianie etapu.</p>
              <div className="record-actions">
                {availableStages.map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    className={ppButton({
                      variant: stage === "rejected" ? "secondary" : "primary",
                    })}
                    onClick={() => {
                      if (run({ type: "stage", applicationId: application.id, stage, note })) {
                        captureEvent("application_stage_changed", {
                          job_id: application.jobId,
                          from_stage: application.stage,
                          to_stage: stage,
                          has_note: Boolean(note.trim()),
                        });
                        setNote("");
                        setAnnouncement(`Zapisano etap: ${stageLabels[stage]}.`);
                        pendingFocus.current = true;
                      }
                    }}
                  >
                    {stageLabels[stage]}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="record-caption">
              {stageLabels[application.stage]}. Brak kolejnych działań w tym procesie.
            </p>
          )
        }
      >
        {availableStages.length > 0 ? (
          <div className="field">
            <h3>
              <label htmlFor="recruiting-note">Notatka rekrutacyjna</label>
            </h3>
            <p className="field-hint record-caption" id="recruiting-note-hint">
              Widoczna tylko pracodawcy w tym scenariuszu.
            </p>
            <textarea
              id="recruiting-note"
              aria-label="Notatka rekrutacyjna (widoczna pracodawcy)"
              aria-describedby="recruiting-note-hint"
              maxLength={12000}
              rows={4}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Co warto sprawdzić w rozmowie?"
            />
          </div>
        ) : null}
      </ApplicationRecord>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
