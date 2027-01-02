import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  section: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.border,
    backgroundColor: color.card,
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
  body: {
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  btnH10: {
    height: "2.5rem",
  },
});
