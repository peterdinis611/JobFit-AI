"use client";

import Link from "next/link";
import { weekLabel } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import type { WeekItem } from "@/lib/week-queue";

export function WeekQueueList({ items }: { items: WeekItem[] }) {
  const { dict } = useI18n();
  if (!items.length) {
    return (
      <div className="pipeline-week-empty">
        <p>{dict.pipeline.empty}</p>
        <span>{dict.pipeline.emptyDetail}</span>
      </div>
    );
  }

  return (
    <ol className="pipeline-week">
      {items.map((item, index) => (
        <li key={`${item.id}-${item.reason}-${item.dueAt}`} className={`is-${item.reason}`}>
          <span className="pipeline-week-index">{String(index + 1).padStart(2, "0")}</span>
          <div>
            <p className="pipeline-week-label">{weekLabel(dict, item)}</p>
            <Link href={`/analyses/${item.id}`} prefetch={true}>
              {item.jobTitle || dict.pipeline.opening}
              {item.company ? ` · ${item.company}` : ""}
            </Link>
          </div>
          <time dateTime={item.dueAt}>{item.dueAt.slice(0, 10)}</time>
        </li>
      ))}
    </ol>
  );
}
