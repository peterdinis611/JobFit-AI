import * as stylex from "@stylexjs/stylex";
import type { ResumeInsight } from "@/lib/resume/inspect";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  panel: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  head: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  title: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  lead: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  body: {
    display: "grid",
    gap: "1.25rem",
    padding: "1.25rem",
  },
  checks: {
    display: "grid",
    gap: "0.5rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  check: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    paddingInline: "0.75rem",
    paddingBlock: "0.5rem",
    fontSize: "0.875rem",
  },
  ok: {
    color: color.primary,
  },
  missing: {
    color: color.mutedForeground,
  },
  skillsLabel: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  skills: {
    marginTop: "0.5rem",
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  skill: {
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.secondary,
    paddingInline: "0.75rem",
    paddingBlock: "0.25rem",
    fontSize: "0.875rem",
  },
  emptySkills: {
    marginTop: "0.5rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  notes: {
    display: "grid",
    gap: "0.5rem",
  },
  note: {
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
});

export function ResumeInsightPanel({
  insight,
  title = "What this resume already shows",
}: {
  insight: ResumeInsight;
  title?: string;
}) {
  return (
    <section {...stylex.props(styles.panel)}>
      <header {...stylex.props(styles.head)}>
        <h2 {...stylex.props(styles.title)}>{title}</h2>
        <p {...stylex.props(styles.lead)}>
          {insight.readyCount} of {insight.checks.length} resume checks are visible in the text.
        </p>
      </header>
      <div {...stylex.props(styles.body)}>
        <ul {...stylex.props(styles.checks)}>
          {insight.checks.map((check) => (
            <li
              key={check.id}
              {...stylex.props(styles.check)}
            >
              <span>{check.label}</span>
              <span {...stylex.props(check.ok ? styles.ok : styles.missing)}>
                {check.ok ? "Visible" : "Missing"}
              </span>
            </li>
          ))}
        </ul>

        <div>
          <p {...stylex.props(styles.skillsLabel)}>Skills found</p>
          {insight.skills.length > 0 ? (
            <ul {...stylex.props(styles.skills)}>
              {insight.skills.map((skill) => (
                <li
                  key={skill}
                  {...stylex.props(styles.skill)}
                >
                  {skill}
                </li>
              ))}
            </ul>
          ) : (
            <p {...stylex.props(styles.emptySkills)}>
              No named tools yet. Add the stack this resume should prove.
            </p>
          )}
        </div>

        {insight.notes.length > 0 ? (
          <ul {...stylex.props(styles.notes)}>
            {insight.notes.map((note) => (
              <li key={note} {...stylex.props(styles.note)}>
                {note}
              </li>
            ))}
          </ul>
        ) : (
          <p {...stylex.props(styles.lead)}>
            The saved text covers the checks this comparison looks for.
          </p>
        )}
      </div>
    </section>
  );
}
