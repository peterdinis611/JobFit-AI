"use client";

import * as stylex from "@stylexjs/stylex";
import { BrandMark } from "@/components/brand/brand-mark";
import { useI18n } from "@/lib/i18n/provider";
import { sx } from "@/lib/sx";

const styles = stylex.create({
  aside: {
    display: {
      default: "none",
      "@media (min-width: 1024px)": "flex",
    },
  },
});

export function AuthAside() {
  const { dict } = useI18n();
  const skills = [
    { label: dict.landing.skillReact, status: dict.landing.overlap, tone: "overlap" },
    { label: dict.landing.skillDesign, status: dict.landing.missing, tone: "missing" },
    { label: dict.landing.skillRemote, status: dict.landing.unused, tone: "unused" },
  ] as const;

  return (
    <section {...sx("auth-aside", styles.aside)}>
      <div className="auth-aside-grid" aria-hidden />
      <BrandMark tone="inverse" />

      <div className="auth-aside-stage">
        <p className="auth-aside-kicker">{dict.auth.sampleVerdict}</p>
        <h2>
          {dict.auth.asideTitle}
          <span>{dict.auth.asideAccent}</span>
        </h2>
        <p className="auth-aside-lead">{dict.auth.asideLead}</p>

        <div className="auth-aside-board">
          <article className="auth-aside-card">
            <header>
              <p>{dict.landing.uploaded}</p>
              <span>{dict.landing.sampleMark}</span>
            </header>
            <h3>Senior Frontend Engineer</h3>
            <p>
              Led the core React application, shipped Next.js App Router, and
              mentored junior developers.
            </p>
            <ul>
              {skills.map((skill) => (
                <li key={skill.label}>
                  <span>{skill.label}</span>
                  <em data-tone={skill.tone}>{skill.status}</em>
                </li>
              ))}
            </ul>
          </article>
          <div className="auth-aside-stamp">
            <span className="num">72</span>
            <span>{dict.verdicts.partial}</span>
          </div>
        </div>
      </div>

      <p className="auth-aside-foot">{dict.auth.asideFoot}</p>
    </section>
  );
}
