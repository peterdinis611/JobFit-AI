import * as stylex from "@stylexjs/stylex";
import { BrandMark } from "@/components/brand/brand-mark";
import { sx } from "@/lib/sx";

const skills = [
  { label: "React and TypeScript", status: "Overlap", tone: "overlap" },
  { label: "Design system work", status: "Missing", tone: "missing" },
  { label: "Remote independent work", status: "Unused", tone: "unused" },
] as const;

const styles = stylex.create({
  aside: {
    display: {
      default: "none",
      "@media (min-width: 1024px)": "flex",
    },
  },
});

export function AuthAside() {
  return (
    <section {...sx("auth-aside", styles.aside)}>
      <div className="auth-aside-grid" aria-hidden />
      <BrandMark tone="inverse" />

      <div className="auth-aside-stage">
        <p className="auth-aside-kicker">Sample verdict</p>
        <h2>
          See the fit
          <span> before you apply.</span>
        </h2>
        <p className="auth-aside-lead">
          Save the resume once. The next opening is compared from the dashboard.
        </p>

        <div className="auth-aside-board">
          <article className="auth-aside-card">
            <header>
              <p>Uploaded resume</p>
              <span>Sample</span>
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
            <span>Partial fit</span>
          </div>
        </div>
      </div>

      <p className="auth-aside-foot">jobfitAI · resume and job opening</p>
    </section>
  );
}
