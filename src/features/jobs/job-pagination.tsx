import { Link } from "react-router";
import { Icon } from "@/components/pp";
import { jobListingHref, paginationNumbers, type paginateJobs } from "@/features/jobs/pagination";
import type { JobFilters } from "@/features/jobs/types";

/** Panel & Piksel `.pagination` (design.md §6.10); disabled ends use `aria-disabled`. */
export function JobPagination({
  pagination,
  filters,
}: {
  pagination: ReturnType<typeof paginateJobs>;
  filters: JobFilters;
}) {
  const { page, totalPages, total, start, end } = pagination;
  if (!total) return null;
  return (
    <div className="pp-jobs-pages">
      <p className="pp-page-summary" data-job-page-summary>
        Oferty {start}–{end} z {total}
      </p>
      {totalPages > 1 && (
        <nav aria-label="Strony ofert">
          <ul className="pagination">
            <li>
              {page > 1 ? (
                <Link rel="prev" to={jobListingHref(filters, page - 1)}>
                  <Icon name="chevron-left" className="icon-sm" /> Poprzednia
                </Link>
              ) : (
                <span aria-disabled="true">
                  <Icon name="chevron-left" className="icon-sm" /> Poprzednia
                </span>
              )}
            </li>
            <li className="pp-page-compact">
              <span className="gap">
                <span className="sr-only">Strona </span>
                {page} / {totalPages}
              </span>
            </li>
            {paginationNumbers(page, totalPages).map((number, index) =>
              number === "ellipsis" ? (
                <li key={`ellipsis-${index}`} className="pp-page-number" aria-hidden="true">
                  <span className="gap">…</span>
                </li>
              ) : (
                <li key={number} className="pp-page-number">
                  <Link
                    to={jobListingHref(filters, number)}
                    aria-label={`Strona ${number}`}
                    aria-current={page === number ? "page" : undefined}
                  >
                    {number}
                  </Link>
                </li>
              ),
            )}
            <li>
              {page < totalPages ? (
                <Link rel="next" to={jobListingHref(filters, page + 1)}>
                  Następna <Icon name="chevron-right" className="icon-sm" />
                </Link>
              ) : (
                <span aria-disabled="true">
                  Następna <Icon name="chevron-right" className="icon-sm" />
                </span>
              )}
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
