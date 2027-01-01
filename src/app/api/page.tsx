import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand/brand-mark";
import { color, radius } from "@/styles/tokens.stylex";

export const metadata: Metadata = {
  title: "API",
  description: "Signed-in file endpoints for resumes and analyses.",
  robots: {
    index: false,
    follow: false,
  },
};

const endpoints = [
  {
    method: "GET",
    path: "/api/resumes/[id]/pdf",
    detail: "Inline PDF of a saved resume.",
  },
  {
    method: "GET",
    path: "/api/resumes/[id]/original",
    detail: "Download the original uploaded resume file.",
  },
  {
    method: "GET",
    path: "/api/analyses/[id]/pdf",
    detail: "Inline PDF of a saved analysis.",
  },
  {
    method: "GET",
    path: "/api/analyses/[id]/export",
    detail: "Plain-text export of a saved analysis.",
  },
  {
    method: "POST",
    path: "/api/match",
    detail: "Compare a saved resume with an opening and stream the progress.",
  },
] as const;

const styles = stylex.create({
  page: {
    display: "grid",
    minHeight: "100svh",
    placeItems: "center",
    backgroundColor: color.background,
    paddingInline: "1rem",
    paddingBlock: "2.5rem",
  },
  card: {
    display: "grid",
    width: "100%",
    maxWidth: "42rem",
    gap: "1.5rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: {
      default: "1.5rem",
      "@media (min-width: 768px)": "2rem",
    },
  },
  kicker: {
    marginTop: "2rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  title: {
    marginTop: "0.5rem",
    fontSize: "1.875rem",
    fontWeight: 600,
    letterSpacing: "-0.04em",
  },
  lead: {
    marginTop: "0.75rem",
    maxWidth: "36rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  list: {
    display: "grid",
    gap: "0.75rem",
  },
  item: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    paddingInline: "1rem",
    paddingBlock: "0.75rem",
  },
  itemTitle: {
    fontSize: "0.875rem",
    fontWeight: 500,
  },
  method: {
    color: color.primary,
  },
  itemDetail: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  primaryLink: {
    display: "inline-flex",
    height: "2.75rem",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.xl,
    backgroundColor: color.primary,
    paddingInline: "1rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    color: color.primaryForeground,
    textDecoration: "none",
  },
  outlineLink: {
    display: "inline-flex",
    height: "2.75rem",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    paddingInline: "1rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    textDecoration: "none",
    color: color.foreground,
  },
});

export default function ApiIndexPage() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.card)}>
        <BrandMark />
        <div>
          <p {...stylex.props(styles.kicker)}>API</p>
          <h1 {...stylex.props(styles.title)}>File endpoints</h1>
          <p {...stylex.props(styles.lead)}>
            These routes need a signed-in session. Missing auth returns 401. A missing file returns 404. A temporary outage returns 503.
          </p>
        </div>
        <ul {...stylex.props(styles.list)}>
          {endpoints.map((endpoint) => (
            <li key={endpoint.path} {...stylex.props(styles.item)}>
              <p {...stylex.props(styles.itemTitle)}>
                <span {...stylex.props(styles.method)}>{endpoint.method}</span> {endpoint.path}
              </p>
              <p {...stylex.props(styles.itemDetail)}>{endpoint.detail}</p>
            </li>
          ))}
        </ul>
        <div {...stylex.props(styles.actions)}>
          <a href="/llms.txt" {...stylex.props(styles.primaryLink)}>
            Open llms.txt
          </a>
          <Link href="/" prefetch={true} {...stylex.props(styles.outlineLink)}>
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
