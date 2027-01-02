import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  resend: {
    display: "grid",
    gap: "0.75rem",
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  input: {
    height: "2.75rem",
    backgroundColor: color.background,
  },
  submit: {
    height: "2.75rem",
    width: "100%",
  },
});
