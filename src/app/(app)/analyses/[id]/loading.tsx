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

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
});

export default function AnalysisDetailLoading() {
  return (
    <div {...stylex.props(styles.stack)}>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/analyses" prefetch={true}>
                Analyses
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Opening</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <AnalysisDetailFallback />
    </div>
  );
}
