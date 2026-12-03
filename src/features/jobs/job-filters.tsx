import type { JobFilters } from "./types";
import { contractLabels, functionLabels, remoteLabels, seniorityLabels } from "./presentation";

/** Panel & Piksel `.panel-filters` (design.md §6.7). State lives in the URL (§9.5 official mode). */
export function JobFiltersForm({
  filters,
  onChange,
  onReset,
}: {
  filters: JobFilters;
  onChange: (key: string, value: string) => void;
  onReset: () => void;
}) {
  return (
    <div className="panel-filters pp-filters">
      <div className="panel-head">
        <h2>Po Twojemu</h2>
        <button type="button" className="chip-clear" onClick={onReset}>
          Wyczyść
        </button>
      </div>
      {(
        [
          ["remote", "Tryb pracy", remoteLabels],
          ["seniority", "Doświadczenie", seniorityLabels],
          ["contract", "Forma współpracy", contractLabels],
          ["function", "Funkcja", functionLabels],
        ] as const
      ).map(([key, label, options]) => (
        <fieldset key={key}>
          <legend>{label}</legend>
          {Object.entries(options).map(([value, text]) => (
            <label className="checkbox" key={value}>
              <input
                type="checkbox"
                checked={filters[key] === value}
                onChange={() => onChange(key, filters[key] === value ? "" : value)}
              />
              {text}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
