import type { ReactNode } from "react";

type TimelineItem = {
  id: string;
  title: string;
  dateTime: string;
  content?: ReactNode;
  /** Process ended here without success (rejected / withdrawn): `.is-stopped`, always with its text label. */
  stopped?: boolean;
};

const dateFormat = new Intl.DateTimeFormat("pl-PL", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** Panel & Piksel read-only process axis `ol.timeline` (design.md §6.25); `.process-timeline` is the test hook. */
export function ProcessTimeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="timeline process-timeline">
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <li
            key={item.id}
            className={last ? (item.stopped ? "is-stopped" : undefined) : "is-done"}
            aria-current={last ? "step" : undefined}
          >
            <time className="timeline-date" dateTime={item.dateTime}>
              {dateFormat.format(new Date(item.dateTime))}
            </time>
            <strong className="timeline-title">{item.title}</strong>
            {item.content && <div className="timeline-desc">{item.content}</div>}
          </li>
        );
      })}
    </ol>
  );
}
