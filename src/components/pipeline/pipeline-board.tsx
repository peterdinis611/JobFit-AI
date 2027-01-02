"use client";

import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { useDrag, useDrop } from "react-dnd";
import { GripVertical } from "@/components/icons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateAnalysisStatusAction } from "@/server/actions/match";
import {
  applicationStatuses,
  type ApplicationStatus,
} from "@/lib/application-status";
import { statusCopy } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import type { PipelineItem } from "@/lib/week-queue";
import { toast } from "@/lib/toast";
import { styles } from "@/styles/components/pipeline/pipeline.stylex";

const CARD = "pipeline-card";

type DragCard = {
  id: string;
  status: ApplicationStatus;
};

const columnTone = {
  saved: styles.columnSaved,
  applied: styles.columnApplied,
  interview: styles.columnInterview,
  rejected: styles.columnRejected,
} as const;

const columnOverTone = {
  saved: styles.columnOverSaved,
  applied: styles.columnOverApplied,
  interview: styles.columnOverInterview,
  rejected: styles.columnOverRejected,
} as const;

const statusMark = {
  saved: styles.mark,
  applied: styles.markApplied,
  interview: styles.markInterview,
  rejected: styles.markRejected,
} as const;

const statusMarkDot = {
  saved: styles.markDot,
  applied: styles.markDotApplied,
  interview: styles.markDotInterview,
  rejected: styles.markDotRejected,
} as const;

const statusTrigger = {
  saved: styles.triggerSaved,
  applied: styles.triggerApplied,
  interview: styles.triggerInterview,
  rejected: styles.triggerRejected,
} as const;

function StatusMark({ status }: { status: ApplicationStatus }) {
  return (
    <span aria-hidden="true" {...stylex.props(styles.mark, statusMark[status])}>
      <span {...stylex.props(styles.markDot, statusMarkDot[status])} />
    </span>
  );
}

const statusTone = {
  saved: styles.toneSaved,
  applied: styles.toneApplied,
  interview: styles.toneInterview,
  rejected: styles.toneRejected,
} as const;

export function PipelineBoard({ items }: { items: PipelineItem[] }) {
  const router = useRouter();
  const { dict } = useI18n();
  const [pending, start] = useTransition();
  const [optimistic, setOptimistic] = useState<Partial<Record<string, ApplicationStatus>>>({});
  const boardItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        status: optimistic[item.id] ?? item.status,
      })),
    [items, optimistic],
  );

  const columns = useMemo(() => {
    return applicationStatuses.map((status) => ({
      status,
      items: boardItems.filter((item) => item.status === status),
    }));
  }, [boardItems]);

  function move(id: string, status: ApplicationStatus) {
    const current = boardItems.find((item) => item.id === id);
    if (!current || current.status === status) return;

    setOptimistic((currentMap) => ({ ...currentMap, [id]: status }));

    start(async () => {
      const result = await updateAnalysisStatusAction({ id, status });
      if (result?.serverError) {
        setOptimistic((currentMap) => {
          const next = { ...currentMap };
          delete next[id];
          return next;
        });
        toast.error(result.serverError);
        return;
      }
      router.refresh();
    });
  }

  return (
    <section
      {...stylex.props(styles.board)}
      aria-busy={pending}
      aria-label={dict.pipeline.boardLabel}
    >
      {columns.map((column) => (
        <PipelineColumn
          key={column.status}
          status={column.status}
          items={column.items}
          onMove={move}
        />
      ))}
    </section>
  );
}

function PipelineColumn({
  status,
  items,
  onMove,
}: {
  status: ApplicationStatus;
  items: PipelineItem[];
  onMove: (id: string, status: ApplicationStatus) => void;
}) {
  const [{ over, canDrop }, drop] = useDrop(
    () => ({
      accept: CARD,
      canDrop: (item: DragCard) => item.status !== status,
      drop: (item: DragCard) => {
        if (item.status !== status) onMove(item.id, status);
      },
      collect: (monitor) => ({
        over: monitor.isOver(),
        canDrop: monitor.canDrop(),
      }),
    }),
    [onMove, status],
  );
  const { dict } = useI18n();
  const headingId = `pipeline-${status}`;

  return (
    <section
      ref={(node) => {
        drop(node);
      }}
      data-status={status}
      aria-labelledby={headingId}
      {...stylex.props(
        styles.column,
        columnTone[status],
        canDrop && styles.columnReady,
        over && canDrop && styles.columnOver,
        over && canDrop && columnOverTone[status],
      )}
    >
      <header {...stylex.props(styles.columnHead)}>
        <h2 id={headingId} {...stylex.props(styles.columnTitle)}>
          <span aria-hidden="true" {...stylex.props(styles.columnDot, statusTone[status])} />
          {statusCopy(dict, status)}
        </h2>
        <p {...stylex.props(styles.columnCount)}>
          <span className="sr-only">{dict.pipeline.countLabel}</span>
          {items.length}
        </p>
      </header>
      <ul {...stylex.props(styles.columnList)}>
        {items.map((item) => (
          <PipelineCard key={item.id} item={item} onMove={onMove} />
        ))}
      </ul>
      {items.length === 0 ? (
        <p {...stylex.props(styles.columnEmpty)}>{canDrop ? dict.pipeline.dropHere : dict.pipeline.nothingHere}</p>
      ) : null}
    </section>
  );
}

function PipelineCard({
  item,
  onMove,
}: {
  item: PipelineItem;
  onMove: (id: string, status: ApplicationStatus) => void;
}) {
  const [{ dragging }, drag] = useDrag(
    () => ({
      type: CARD,
      item: { id: item.id, status: item.status } satisfies DragCard,
      collect: (monitor) => ({ dragging: monitor.isDragging() }),
    }),
    [item.id, item.status],
  );
  const { dict } = useI18n();
  const title = item.jobTitle || dict.pipeline.opening;

  return (
    <li
      ref={(node) => {
        drag(node);
      }}
      {...stylex.props(styles.card, dragging && styles.cardDragging)}
    >
      <div {...stylex.props(styles.cardTop)}>
        <span {...stylex.props(styles.cardGrip)} aria-hidden="true">
          <GripVertical />
        </span>
        <Link href={`/analyses/${item.id}`} prefetch={true} draggable={false} {...stylex.props(styles.cardLink)}>
          <strong>{title}</strong>
          <span {...stylex.props(styles.cardMeta)}>
            {item.company || dict.pipeline.noCompany} · {item.score}
          </span>
        </Link>
      </div>
      <div {...stylex.props(styles.status)}>
        <Select
          value={item.status}
          onValueChange={(value) => onMove(item.id, value as ApplicationStatus)}
        >
          <SelectTrigger
            size="sm"
            xstyle={[styles.trigger, statusTrigger[item.status]]}
            aria-label={`${dict.pipeline.statusFor} ${title}`}
            onPointerDown={(event) => event.stopPropagation()}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <SelectValue>
              <span {...stylex.props(styles.statusValue)}>
                <StatusMark status={item.status} />
                {statusCopy(dict, item.status)}
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent position="popper" align="start" xstyle={styles.menu}>
            {applicationStatuses.map((value) => (
              <SelectItem key={value} value={value} xstyle={styles.menuItem}>
                <span {...stylex.props(styles.statusValue)}>
                  <StatusMark status={value} />
                  {statusCopy(dict, value)}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </li>
  );
}
