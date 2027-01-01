"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { useDrag, useDrop } from "react-dnd";
import { updateAnalysisStatusAction } from "@/server/actions/match";
import {
  applicationStatuses,
  applicationStatusLabel,
  type ApplicationStatus,
} from "@/lib/application-status";
import type { PipelineItem } from "@/lib/week-queue";
import { toast } from "@/lib/toast";

const CARD = "pipeline-card";

export function PipelineBoard({ items }: { items: PipelineItem[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const columns = useMemo(() => {
    return applicationStatuses.map((status) => ({
      status,
      items: items.filter((item) => item.status === status),
    }));
  }, [items]);

  function move(id: string, status: ApplicationStatus) {
    start(async () => {
      const result = await updateAnalysisStatusAction({ id, status });
      if (result?.serverError) {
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
  const [{ over }, drop] = useDrop(() => ({
    accept: CARD,
    drop: (item: { id: string; status: ApplicationStatus }) => {
      if (item.status !== status) onMove(item.id, status);
    },
    collect: (monitor) => ({ over: monitor.isOver() }),
  }));

  return (
    <section
      ref={(node) => {
        drop(node);
      }}
      className={`pipeline-column${over ? " is-over" : ""}`}
    >
      <header>
        <p>{applicationStatusLabel(status)}</p>
        <span>{items.length}</span>
      </header>
      <ul>
        {items.map((item) => (
          <PipelineCard key={item.id} item={item} onMove={onMove} />
        ))}
      </ul>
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
  const [{ dragging }, drag] = useDrag(() => ({
    type: CARD,
    item: { id: item.id, status: item.status },
    collect: (monitor) => ({ dragging: monitor.isDragging() }),
  }));
  const [status, setStatus] = useState(item.status);

  return (
    <li
      ref={(node) => {
        drag(node);
      }}
      className={`pipeline-card${dragging ? " is-dragging" : ""}`}
    >
      <Link href={`/analyses/${item.id}`} prefetch={true}>
        <strong>{item.jobTitle || "Opening"}</strong>
        <span>
          {item.company || "No company"} · {item.score}
        </span>
      </Link>
      <label>
        <span className="sr-only">Move {item.jobTitle || "opening"}</span>
        <select
          value={status}
          onChange={(event) => {
            const next = event.target.value as ApplicationStatus;
            setStatus(next);
            onMove(item.id, next);
          }}
        >
          {applicationStatuses.map((value) => (
            <option key={value} value={value}>
              {applicationStatusLabel(value)}
            </option>
          ))}
        </select>
      </label>
    </li>
  );
}
