"use client";

import * as stylex from "@stylexjs/stylex";
import { PageHeader } from "@/components/app/page-header";
import { CompareFallback } from "@/components/app/page-fallback";
import { useI18n } from "@/lib/i18n/provider";

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
});

export default function CompareLoading() {
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.stack)}>
      <PageHeader
        title={dict.nav.compareTitle}
        description={dict.nav.compareDescription}
        crumbs={[
          { href: "/analyses", label: dict.nav.analyses },
          { label: dict.extra.compareCrumb },
        ]}
      />
      <CompareFallback />
    </div>
  );
}
