import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  panel: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  head: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  title: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  lead: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  tablePad: {
    paddingInline: "0.5rem",
    paddingBlock: "0.25rem",
  },
  searchPad: {
    paddingInline: "1.25rem",
    paddingTop: "0.85rem",
  },
  searching: {
    opacity: 0.72,
  },
  name: {
    fontWeight: 500,
  },
  filename: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  active: {
    fontSize: "0.875rem",
    color: color.primary,
  },
  tall: {
    height: "2.5rem",
  },
  scoreCell: {
    textAlign: "right",
  },
  rename: {
    display: "grid",
    gap: "0.75rem",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "1fr auto",
    },
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  label: {
    fontSize: "0.875rem",
  },
  input: {
    height: "2.75rem",
    backgroundColor: color.card,
  },
  end: {
    display: "flex",
    alignItems: "flex-end",
  },
  save: {
    height: "2.75rem",
  },
  empty: {
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  pager: {
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "0.75rem",
  },
});
