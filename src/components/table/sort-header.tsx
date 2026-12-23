"use client";

import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { TableHead } from "@/components/ui/table";

export function SortHeader({
  label,
  canSort,
  sorted,
  onToggle,
  align = "left",
}: {
  label: ReactNode;
  canSort: boolean;
  sorted: false | "asc" | "desc";
  onToggle?: (event: unknown) => void;
  align?: "left" | "right";
}) {
  const ariaSort =
    sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none";

  return (
    <TableHead
      className={align === "right" ? "text-right" : undefined}
      aria-sort={canSort ? ariaSort : undefined}
    >
      {canSort ? (
        <button
          type="button"
          className={`table-sort ${align === "right" ? "is-right" : ""}`}
          onClick={onToggle}
        >
          <span>{label}</span>
          {sorted === "asc" ? (
            <ArrowUp aria-hidden="true" />
          ) : sorted === "desc" ? (
            <ArrowDown aria-hidden="true" />
          ) : (
            <ArrowUpDown aria-hidden="true" />
          )}
        </button>
      ) : (
        label
      )}
    </TableHead>
  );
}
