import { Link } from "react-router";
import { Icon, ppButton } from "@/components/pp";
import { usePrototype } from "@/features/prototype/store";
import type { JobWithCompany } from "./types";
import { categoryLabels, functionLabels, remoteLabels, seniorityLabels } from "./presentation";
import { CompanyLogo } from "./company-logo";
import { SalaryFact } from "./salary-fact";

/** Panel & Piksel `.card` (design.md §6.6, screen recipe §3). Render inside a `.pp-root` container. */
export function JobCard({ job, saved }: { job: JobWithCompany; saved?: boolean }) {
  const { run } = usePrototype();
  return (
    <article className="card pp-job-card">
      <CompanyLogo company={job.company} />
      <div className="card-body">
        <div className="card-head">
          <h3 className="pp-job-title">
            <Link to={`/oferty/${job.slug}`}>{job.title}</Link>
          </h3>
          {saved !== undefined && (
            <button
              type="button"
              className={ppButton({ variant: "secondary", compact: true, className: "pp-save" })}
              aria-label={`Zapisz ofertę: ${job.title}`}
              aria-pressed={saved}
              onClick={() => run({ type: "toggle_saved", jobId: job.id })}
            >
              <Icon name="bookmark" />
            </button>
          )}
        </div>
        <p className="card-sub">
          <Link className="pp-job-company" to={`/firmy/${job.company.slug}`}>
            {job.company.name}
          </Link>
          <span className="pp-separator">/</span>
          <span>{categoryLabels[job.category]}</span>
        </p>
        <SalaryFact job={job} />
        <ul className="card-meta">
          <li>
            <Icon name="pin" className="icon-sm" />
            {job.locations.join(" / ")}
          </li>
          <li>
            <Icon name="monitor" className="icon-sm" />
            {remoteLabels[job.remoteStatus]}
          </li>
          <li>{seniorityLabels[job.seniority]}</li>
        </ul>
        <div className="chips">
          <span className="chip">{functionLabels[job.function]}</span>
        </div>
        <div className="card-foot">
          <span className="pp-job-age">
            {new Intl.DateTimeFormat("pl-PL").format(new Date(job.publishedAt))}
          </span>
          <Link
            className={ppButton({ variant: "secondary", compact: true })}
            to={`/oferty/${job.slug}`}
          >
            Zobacz rolę <Icon name="arrow-right" />
          </Link>
        </div>
      </div>
    </article>
  );
}
