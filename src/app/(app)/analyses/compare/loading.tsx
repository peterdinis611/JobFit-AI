import * as stylex from "@stylexjs/stylex";
import { PageHeader } from "@/components/app/page-header";
import { CompareFallback } from "@/components/app/page-fallback";

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
});

export default function CompareLoading() {
  return (
    <div {...stylex.props(styles.stack)}>
      <PageHeader
        title="Compare openings"
        description="Read the score, keyword, letter, and text differences between two saved comparisons."
        crumbs={[
          { href: "/analyses", label: "Analyses" },
          { label: "Compare" },
        ]}
      />
      <CompareFallback />
    </div>
  );
}
