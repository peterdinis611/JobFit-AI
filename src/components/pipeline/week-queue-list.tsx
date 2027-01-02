"use client";

import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { weekLabel } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import type { WeekItem } from "@/lib/week-queue";
import { styles } from "@/styles/components/pipeline/pipeline.stylex";

export function WeekQueueList({ items }: { items: WeekItem[] }) {
  const { dict } = useI18n();
  if (!items.length) {
    return (
      <div {...stylex.props(styles.weekEmpty)}>
        <p>{dict.pipeline.empty}</p>
        <small>{dict.pipeline.emptyDetail}</small>
      </div>
    );
  }

  return (
    <ol {...stylex.props(styles.weekList)}>
      {items.map((item, index) => {
        const urgent = item.reason === "overdue" || item.reason === "deadline";
        return (
          <li key={`${item.id}-${item.reason}-${item.dueAt}`} {...stylex.props(styles.weekItem)}>
            <span {...stylex.props(styles.weekIndex)}>{String(index + 1).padStart(2, "0")}</span>
            <div>
              <p {...stylex.props(styles.weekLabel, urgent && styles.weekLabelUrgent)}>{weekLabel(dict, item)}</p>
              <Link href={`/analyses/${item.id}`} prefetch={true} {...stylex.props(styles.weekLink)}>
                {item.jobTitle || dict.pipeline.opening}
                {item.company ? ` · ${item.company}` : ""}
              </Link>
            </div>
            <time dateTime={item.dueAt} {...stylex.props(styles.weekTime)}>
              {item.dueAt.slice(0, 10)}
            </time>
          </li>
        );
      })}
    </ol>
  );
}
