import { PageHeader } from "@/components/app/page-header";
import { CompareFallback } from "@/components/app/page-fallback";

export default function CompareLoading() {
  return (
    <div className="grid gap-6">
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
