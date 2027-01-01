"use client";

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

const CARD = "pipeline-card";

type DragCard = {
  id: string;
  status: ApplicationStatus;
};

export function PipelineBoard({ items }: { items: PipelineItem[] }) {
  const router = useRouter();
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
    <div className="pipeline-board" aria-busy={pending}>
      {columns.map((column) => (
        <PipelineColumn
          key={column.status}
          status={column.status}
          items={column.items}
          onMove={move}
        />
      ))}
    </div>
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

  return (
    <section
      ref={(node) => {
        drop(node);
      }}
      data-status={status}
      className={`pipeline-column${over && canDrop ? " is-over" : ""}${canDrop ? " is-ready" : ""}`}
    >
      <header>
        <p>{statusCopy(dict, status)}</p>
        <span>{items.length}</span>
      </header>
      <ul>
        {items.map((item) => (
          <PipelineCard key={item.id} item={item} onMove={onMove} />
        ))}
      </ul>
      {items.length === 0 ? (
        <p className="pipeline-column-empty">{canDrop ? dict.pipeline.dropHere : dict.pipeline.nothingHere}</p>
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

  return (
    <li
      ref={(node) => {
        drag(node);
      }}
      className={`pipeline-card${dragging ? " is-dragging" : ""}`}
    >
      <div className="pipeline-card-top">
        <span className="pipeline-card-grip" aria-hidden="true">
          <GripVertical />
        </span>
        <Link href={`/analyses/${item.id}`} prefetch={true} draggable={false}>
          <strong>{item.jobTitle || dict.pipeline.opening}</strong>
          <span>
            {item.company || dict.pipeline.noCompany} · {item.score}
          </span>
        </Link>
      </div>
      <div
        className="pipeline-card-status"
        onPointerDown={(event) => event.stopPropagation()}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <span className="sr-only">Move {item.jobTitle || "opening"}</span>
        <Select
          value={item.status}
          onValueChange={(value) => onMove(item.id, value as ApplicationStatus)}
        >
          <SelectTrigger
            size="sm"
            aria-label={`Status for ${item.jobTitle || "opening"}`}
          >
            <SelectValue>
              <span className={`pipeline-status-dot is-${item.status}`} />
              {statusCopy(dict, item.status)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent position="popper" align="start" className="pipeline-status-menu">
            {applicationStatuses.map((value) => (
              <SelectItem key={value} value={value}>
                <span className={`pipeline-status-dot is-${value}`} />
                {statusCopy(dict, value)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </li>
  );
}
