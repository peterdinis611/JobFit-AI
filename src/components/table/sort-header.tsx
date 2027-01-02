"use client";

import type { ReactNode } from "react";
import * as stylex from "@stylexjs/stylex";
import { ArrowDown, ArrowUp, ArrowUpDown } from "@/components/icons";
import { TableHead } from "@/components/ui/table";
import type { XStyle } from "@/lib/sx";
import { styles } from "@/styles/components/table/sort-header.stylex";

export function SortHeader({
  label,
  canSort,
  sorted,
  onToggle,
  align = "left",
  xstyle,
  buttonXstyle,
}: {
  label: ReactNode;
  canSort: boolean;
  sorted: false | "asc" | "desc";
  onToggle?: (event: unknown) => void;
  align?: "left" | "right";
  xstyle?: XStyle;
  buttonXstyle?: XStyle;
}) {
  const ariaSort =
    sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none";

  return (
    <TableHead
      xstyle={[align === "right" ? styles.right : undefined, xstyle]}
      aria-sort={canSort ? ariaSort : undefined}
    >
      {canSort ? (
        <button
          type="button"
          className={[
            "table-sort",
            align === "right" ? "is-right" : "",
            buttonXstyle ? stylex.props(buttonXstyle).className : "",
          ]
            .filter(Boolean)
            .join(" ")}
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
