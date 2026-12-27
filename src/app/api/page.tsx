import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand/brand-mark";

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
    <div className="grid min-h-svh place-items-center bg-background px-4 py-10">
      <div className="grid w-full max-w-2xl gap-6 rounded-2xl border border-border bg-card p-6 md:p-8">
        <BrandMark />
        <div>
          <p className="mt-8 text-sm text-muted-foreground">API</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">File endpoints</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            These routes need a signed-in session. Missing auth returns 401. A missing file returns 404. A temporary outage returns 503.
          </p>
        </div>
        <ul className="grid gap-3">
          {endpoints.map((endpoint) => (
            <li key={endpoint.path} className="rounded-xl border border-border px-4 py-3">
              <p className="text-sm font-medium">
                <span className="text-primary">{endpoint.method}</span> {endpoint.path}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{endpoint.detail}</p>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3">
          <a
            href="/llms.txt"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Open llms.txt
          </a>
          <Link
            href="/"
            prefetch={true}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-medium"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
