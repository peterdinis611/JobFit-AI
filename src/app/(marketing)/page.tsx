import type { Metadata } from "next";
import { Suspense } from "react";
import { LandingHeroVisual } from "@/components/landing/landing-hero-visual";
import {
  LandingHeaderFallback,
  LandingSearchFallback,
  LandingSessionHeader,
  LandingSessionSearch,
} from "@/components/landing/landing-session";
import { getSiteUrl, siteDescription, siteName } from "@/lib/site";

export const metadata: Metadata = {
  description: siteDescription,
  alternates: {
    canonical: "/",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: siteName,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: getSiteUrl(),
  description: siteDescription,
};

export default function HomePage() {
  return (
    <div className="landing-home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <a href="#content" className="landing-skip">
        Skip to content
      </a>
      <div className="landing-shell">
        <Suspense fallback={<LandingHeaderFallback />}>
          <LandingSessionHeader />
        </Suspense>

        <main id="content">
          <section className="landing-hero">
            <div className="landing-hero-copy">
              <h1 className="landing-enter">
                Check if your resume
                <br />
                fits with <span className="landing-brand-word">jobfitAI.</span>
              </h1>
              <p className="landing-lead landing-enter landing-enter-2">
                Upload your resume – it only takes a few seconds
              </p>
              <p className="landing-lead landing-enter landing-enter-3">
                Paste a job opening – see the score before you apply
              </p>

              <Suspense fallback={<LandingSearchFallback />}>
                <LandingSessionSearch />
              </Suspense>
            </div>

            <div className="landing-enter landing-enter-3">
              <LandingHeroVisual />
            </div>
          </section>

          <section id="how" className="landing-how">
            <article className="landing-enter landing-enter-4">
              <p>01</p>
              <h2>Save the resume</h2>
              <span>Upload once. The next opening starts from the same file.</span>
            </article>
            <article className="landing-enter landing-enter-5">
              <p>02</p>
              <h2>Paste the opening</h2>
              <span>Drop in the job text and run the comparison.</span>
            </article>
            <article className="landing-enter landing-enter-6">
              <p>03</p>
              <h2>Read the fit</h2>
              <span>Get a verdict, gaps, resume edits, and a cover letter.</span>
            </article>
          </section>

          <section id="sample" className="landing-sample">
            <article className="landing-enter landing-enter-5">
              <header>
                <p>Uploaded resume</p>
                <span>Sample</span>
              </header>
              <h2>Senior Frontend Engineer</h2>
              <p>
                Led the core React application, shipped Next.js App Router, and
                mentored junior developers.
              </p>
            </article>
            <article className="landing-enter landing-enter-6">
              <header>
                <p>Pasted job opening</p>
                <span>TechCorp Inc.</span>
              </header>
              <h2>Frontend Developer (React/Next.js)</h2>
              <ul>
                <li>
                  <span>React and TypeScript</span>
                  <em className="is-overlap">Overlap</em>
                </li>
                <li>
                  <span>Design system work</span>
                  <em className="is-missing">Missing</em>
                </li>
                <li>
                  <span>Remote independent work</span>
                  <em>Unused</em>
                </li>
              </ul>
            </article>
          </section>
        </main>

        <footer className="landing-footer landing-enter landing-enter-6">
          <p>jobfitAI · resume and job opening</p>
          <p>The sample on this page is not your resume</p>
          <p>2026</p>
        </footer>
      </div>
    </div>
  );
}
