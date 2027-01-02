"use client";

import * as stylex from "@stylexjs/stylex";
import { fill } from "@/lib/i18n/config";
import { insightCheckCopy, insightNoteCopy } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import type { ResumeInsight } from "@/lib/resume/inspect";
import { styles } from "@/styles/components/resume/resume-insight.stylex";

export function ResumeInsightPanel({
  insight,
  title,
}: {
  insight: ResumeInsight;
  title?: string;
}) {
  const { dict } = useI18n();
  return (
    <section {...stylex.props(styles.panel)}>
      <header {...stylex.props(styles.head)}>
        <h2 {...stylex.props(styles.title)}>{title ?? dict.resume.insight}</h2>
        <p {...stylex.props(styles.lead)}>
          {fill(dict.extra.checksVisible, {
            ready: insight.readyCount,
            total: insight.checks.length,
          })}
        </p>
      </header>
      <div {...stylex.props(styles.body)}>
        <ul {...stylex.props(styles.checks)}>
          {insight.checks.map((check) => (
            <li
              key={check.id}
              {...stylex.props(styles.check)}
            >
              <span>{insightCheckCopy(dict, check.id)}</span>
              <span {...stylex.props(check.ok ? styles.ok : styles.missing)}>
                {check.ok ? dict.resume.visible : dict.resume.missing}
              </span>
            </li>
          ))}
        </ul>

        <div>
          <p {...stylex.props(styles.skillsLabel)}>{dict.resume.skills}</p>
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
              {dict.extra.noSkills}
            </p>
          )}
        </div>

        {insight.notes.length > 0 ? (
          <ul {...stylex.props(styles.notes)}>
            {insight.notes.map((note) => (
              <li key={note} {...stylex.props(styles.note)}>
                {insightNoteCopy(dict, note)}
              </li>
            ))}
          </ul>
        ) : (
          <p {...stylex.props(styles.lead)}>
            {dict.extra.checksCovered}
          </p>
        )}
      </div>
    </section>
  );
}
