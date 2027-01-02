import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand/brand-mark";
import { styles } from "@/styles/app/api/page.stylex";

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
