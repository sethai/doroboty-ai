import type { Job } from "./types";
import { contractLabels } from "./presentation";

/** Amount and agreement basis as the Panel & Piksel `.amount` (pixel value + `small` basis); shared by cards and offers. */
export function SalaryFact({ job }: { job: Job }) {
  const amount = [job.salaryMin, job.salaryMax]
    .filter((x): x is number => x !== undefined)
    .map((x) => new Intl.NumberFormat("pl-PL").format(x))
    .join("–");
  const currency = job.salaryCurrency === "EUR" ? "EUR" : "zł";
  const basis = `${contractLabels[job.contract]} · ${
    job.salaryKind === "net" ? "netto" + (job.contract === "b2b" ? " + VAT" : "") : "brutto"
  } / ${job.salaryPeriod === "year" ? "rok" : "mies."}`;
  return amount ? (
    <p className="amount">
      <span className="pp-salary-tag">
        {amount} {currency}
      </span>{" "}
      <small className="pp-salary-description">{basis}</small>
    </p>
  ) : (
    <p className="amount is-empty pp-salary-missing">Nie podano wynagrodzenia</p>
  );
}
