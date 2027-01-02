"use client";

import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AnalysisDetailFallback } from "@/components/app/page-fallback";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useI18n } from "@/lib/i18n/provider";
import { styles } from "@/styles/app/(app)/analyses/[id]/loading.stylex";

export default function AnalysisDetailLoading() {
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.stack)}>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/analyses" prefetch={true}>
                {dict.nav.analyses}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{dict.analyses.opening}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <AnalysisDetailFallback />
    </div>
  );
}
