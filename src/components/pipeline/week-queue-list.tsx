import Link from "next/link";
import type { WeekItem } from "@/lib/week-queue";

export function WeekQueueList({ items }: { items: WeekItem[] }) {
  if (!items.length) {
    return (
      <div className="pipeline-week-empty">
        <p>Nothing is waiting this week.</p>
        <span>Saved openings, follow-ups, interviews, and deadlines land here when they need a move.</span>
      </div>
    );
  }

  return (
    <ol className="pipeline-week">
      {items.map((item, index) => (
        <li key={`${item.id}-${item.reason}-${item.dueAt}`} className={`is-${item.reason}`}>
          <span className="pipeline-week-index">{String(index + 1).padStart(2, "0")}</span>
          <div>
            <p className="pipeline-week-label">{item.label}</p>
            <Link href={`/analyses/${item.id}`} prefetch={true}>
              {item.jobTitle || "Opening"}
              {item.company ? ` · ${item.company}` : ""}
            </Link>
          </div>
          <time dateTime={item.dueAt}>{item.dueAt.slice(0, 10)}</time>
        </li>
      ))}
    </ol>
  );
}
