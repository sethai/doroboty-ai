import { Icon, ppButton } from "@/components/pp";
import people from "./data/people.json" with { type: "json" };

// These scenario assets are immutable; revisions require new versioned files.
const candidateFiles = new Map([
  ["candidate-anna", "anna-kowalska-cv-v1.pdf"],
  ["candidate-marek", "marek-nowak-cv-v1.pdf"],
]);

/** CV as a Panel & Piksel file row or `figure.doc-preview` (with the PDF preview); custom text CVs as text. */
export function CvAttachment({
  candidateId,
  fallbackText,
  layout = "stack",
  preview = false,
  contextLabel = "CV z momentu aplikowania",
}: {
  candidateId: string;
  fallbackText: string;
  layout?: "stack" | "row";
  preview?: boolean;
  contextLabel?: string;
}) {
  const filename = candidateFiles.get(candidateId);
  const source = people.find((person) => person.id === candidateId);
  // An imported custom CV must not be presented as a different prepared PDF.
  if (!filename || source?.cv !== fallbackText)
    return layout === "row" ? (
      <div className="pp-cv">
        <p className="pp-cv-file">
          <Icon name="file" />
          <span>
            <strong>Zapisana treść CV</strong>
            <small>{contextLabel}</small>
          </span>
        </p>
        <p className="pp-cv-text">{fallbackText}</p>
      </div>
    ) : (
      <p className="pp-cv-text">{fallbackText}</p>
    );
  const file = `${import.meta.env.BASE_URL}cv/${filename}`;
  if (preview)
    return (
      <figure className="doc-preview pp-cv-preview">
        <figcaption className="doc-preview-head">
          <Icon name="file" />
          <span className="doc-preview-name">{filename}</span>
          <span className="doc-preview-meta">PDF</span>
        </figcaption>
        <div className="pp-actions pp-cv-preview-actions">
          <span className="pp-cv-context">{contextLabel}</span>
          <a
            href={file}
            target="_blank"
            rel="noopener noreferrer"
            className={ppButton({ variant: "secondary", compact: true })}
          >
            Otwórz CV (PDF)<span className="sr-only"> w nowej karcie</span>
          </a>
          <a
            href={file}
            download={filename}
            className={ppButton({ variant: "secondary", compact: true })}
          >
            Pobierz CV (PDF)
          </a>
        </div>
        <div className="doc-preview-body">
          <iframe title="Podgląd CV (PDF)" src={`${file}#view=FitH`} />
        </div>
      </figure>
    );
  return (
    <div className="pp-cv">
      <p className="pp-cv-file">
        <Icon name="file" />
        {layout === "row" ? (
          <span>
            <strong>{filename}</strong>
            <small>{contextLabel} · PDF</small>
          </span>
        ) : (
          <>{filename} · PDF</>
        )}
      </p>
      <div className="pp-actions">
        <a
          href={file}
          target="_blank"
          rel="noopener noreferrer"
          className={ppButton({ variant: "secondary", compact: true })}
        >
          Otwórz CV (PDF)<span className="sr-only"> w nowej karcie</span>
        </a>
        <a
          href={file}
          download={filename}
          className={ppButton({ variant: "secondary", compact: true })}
        >
          Pobierz CV (PDF)
        </a>
      </div>
    </div>
  );
}
