import { Icon } from "@/components/pp";
import { CompanyLogo } from "./company-logo";
import { JobDescription } from "./job-description";
import { SalaryFact } from "./salary-fact";
import { categoryLabels, remoteLabels, seniorityLabels } from "./presentation";
import type { JobWithCompany } from "./types";

/** Panel & Piksel offer context beside the application form (`.panel`, `dl.desc`, `.prose` details). */
export function ApplicationOfferPreview({ job }: { job: JobWithCompany }) {
  return (
    <aside className="panel pp-apply-offer" aria-labelledby="application-offer-title">
      <p className="pp-eyebrow">Oferta, na którą aplikujesz</p>
      <div className="pp-apply-company">
        <CompanyLogo company={job.company} />
        <span>{job.company.name}</span>
      </div>
      <h2 id="application-offer-title">{job.title}</h2>
      <p className="pp-apply-location">
        <Icon name="pin" className="icon-sm" />
        {job.locations.join(" / ")}
      </p>
      <SalaryFact job={job} />
      <dl className="desc">
        <div>
          <dt>Tryb pracy</dt>
          <dd>{remoteLabels[job.remoteStatus]}</dd>
        </div>
        <div>
          <dt>Doświadczenie</dt>
          <dd>{seniorityLabels[job.seniority]}</dd>
        </div>
        <div>
          <dt>Kategoria</dt>
          <dd>{categoryLabels[job.category]}</dd>
        </div>
      </dl>
      <p className="pp-apply-summary">{job.summary}</p>
      <details className="pp-apply-description">
        <summary>
          Pełny opis oferty
          <Icon name="chevron-down" className="icon-sm" />
        </summary>
        <div className="prose">
          <JobDescription description={job.description} />
        </div>
      </details>
    </aside>
  );
}
