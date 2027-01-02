"use client";

import type { ReactNode } from "react";
import { LandingHeroVisual } from "@/components/landing/landing-hero-visual";
import * as stylex from "@stylexjs/stylex";
import { useI18n } from "@/lib/i18n/provider";
import { landing } from "@/styles/components/landing/landing-shell.stylex";

export function LandingSkip() {
  const { dict } = useI18n();
  return (
    <a href="#content" {...stylex.props(landing.skip)}>
      {dict.common.skip}
    </a>
  );
}

export function LandingHomeCopy({ search }: { search: ReactNode }) {
  const { dict } = useI18n();
  return (
    <>
      <section className="landing-hero" data-tour="landing-hero">
        <div className="landing-hero-copy">
          <h1 className="landing-enter">
            {dict.landing.heroTitle}
            <br />
            {dict.landing.heroFits} <span className="landing-brand-word">jobfitAI.</span>
          </h1>
          <p className="landing-lead landing-enter landing-enter-2">{dict.landing.heroLead}</p>
          <p className="landing-lead landing-enter landing-enter-3">{dict.landing.heroSecond}</p>
          {search}
        </div>
        <div className="landing-enter landing-enter-3">
          <LandingHeroVisual />
        </div>
      </section>

      <section id="how" className="landing-how" data-tour="landing-how">
        <article className="landing-enter landing-enter-4">
          <p>01</p>
          <h2>{dict.landing.step1Title}</h2>
          <span>{dict.landing.step1Copy}</span>
        </article>
        <article className="landing-enter landing-enter-5">
          <p>02</p>
          <h2>{dict.landing.step2Title}</h2>
          <span>{dict.landing.step2Copy}</span>
        </article>
        <article className="landing-enter landing-enter-6">
          <p>03</p>
          <h2>{dict.landing.step3Title}</h2>
          <span>{dict.landing.step3Copy}</span>
        </article>
      </section>

      <section id="sample" className="landing-sample" data-tour="landing-sample">
        <article className="landing-enter landing-enter-5">
          <header>
            <p>{dict.landing.uploaded}</p>
            <span>{dict.landing.sampleMark}</span>
          </header>
          <h2>Senior Frontend Engineer</h2>
          <p>
            Led the core React application, shipped Next.js App Router, and
            mentored junior developers.
          </p>
        </article>
        <article className="landing-enter landing-enter-6">
          <header>
            <p>{dict.landing.pasted}</p>
            <span>TechCorp Inc.</span>
          </header>
          <h2>Frontend Developer (React/Next.js)</h2>
          <ul>
            <li>
              <span>{dict.landing.skillReact}</span>
              <em className="is-overlap">{dict.landing.overlap}</em>
            </li>
            <li>
              <span>{dict.landing.skillDesign}</span>
              <em className="is-missing">{dict.landing.missing}</em>
            </li>
            <li>
              <span>{dict.landing.skillRemote}</span>
              <em>{dict.landing.unused}</em>
            </li>
          </ul>
        </article>
      </section>
    </>
  );
}
