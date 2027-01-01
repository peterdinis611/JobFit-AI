import * as stylex from "@stylexjs/stylex";
import { Spinner } from "@/components/ui/spinner";
import { color } from "@/styles/tokens.stylex";
import { layout } from "@/styles/layout";

const styles = stylex.create({
  status: {
    color: color.mutedForeground,
  },
  spinner: {
    color: color.primary,
  },
  screen: {
    display: "grid",
    minHeight: "100svh",
    placeItems: "center",
    backgroundColor: color.background,
    paddingInline: "1rem",
  },
});

export function PreloadStatus({
  label = "Loading",
}: {
  label?: string;
}) {
  return (
    <div
      {...stylex.props(layout.row, layout.gap2, layout.sm, styles.status)}
      role="status"
      aria-live="polite"
    >
      <Spinner xstyle={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function PreloadScreen({
  label = "Loading",
}: {
  label?: string;
}) {
  return (
    <div {...stylex.props(styles.screen)} aria-busy="true">
      <PreloadStatus label={label} />
    </div>
  );
}
