import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import * as stylex from "@stylexjs/stylex";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  root: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "1rem",
    alignItems: {
      default: "stretch",
      "@media (min-width: 640px)": "flex-start",
    },
    justifyContent: {
      default: "flex-start",
      "@media (min-width: 640px)": "space-between",
    },
  },
  crumbs: {
    marginBottom: "0.75rem",
  },
  title: {
    fontSize: {
      default: "1.5rem",
      "@media (min-width: 768px)": "1.75rem",
    },
    fontWeight: 600,
    letterSpacing: "-0.04em",
  },
  description: {
    marginTop: "0.5rem",
    maxWidth: "42rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
});

export function PageHeader({
  title,
  description,
  action,
  crumbs,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  crumbs?: Array<{ href?: string; label: string }>;
}) {
  return (
    <div {...stylex.props(styles.root)} data-tour="page-header">
      <div>
        {crumbs?.length ? (
          <Breadcrumb {...stylex.props(styles.crumbs)}>
            <BreadcrumbList>
              {crumbs.map((crumb, index) => (
                <Fragment key={`${crumb.label}-${index}`}>
                  {index > 0 ? <BreadcrumbSeparator /> : null}
                  <BreadcrumbItem>
                    {crumb.href ? (
                      <BreadcrumbLink asChild>
                        <Link href={crumb.href} prefetch={true}>
                          {crumb.label}
                        </Link>
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        ) : null}
        <h1 {...stylex.props(styles.title)}>{title}</h1>
        <p {...stylex.props(styles.description)}>{description}</p>
      </div>
      {action}
    </div>
  );
}
