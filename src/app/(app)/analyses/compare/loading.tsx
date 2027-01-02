"use client";

import * as stylex from "@stylexjs/stylex";
import { PageHeader } from "@/components/app/page-header";
import { CompareFallback } from "@/components/app/page-fallback";
import { useI18n } from "@/lib/i18n/provider";
import { styles } from "@/styles/app/(app)/analyses/compare/loading.stylex";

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
