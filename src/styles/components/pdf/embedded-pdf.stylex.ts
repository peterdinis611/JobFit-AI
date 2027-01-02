import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  loading: {
    display: "grid",
    height: "100%",
    minHeight: "20rem",
    placeItems: "center",
  },
  section: {
    overflow: "hidden",
    backgroundColor: color.card,
  },
  sectionFull: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
  },
  header: {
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
  copy: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  frame: {
    height: "640px",
  },
  viewer: {
    height: "100%",
    width: "100%",
  },
});
