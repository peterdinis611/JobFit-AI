"use client";

import { Activity, useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { ApplyFixButton } from "@/components/analysis/apply-fix-button";
import { CopyButton } from "@/components/analysis/copy-button";
import { CoverLetterForm } from "@/components/analysis/cover-letter-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  resultImprovements,
  resultKeepAsIs,
  type MatchResult,
} from "@/lib/match/score";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  overview: {
    display: "grid",
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "1.15fr 0.85fr",
    },
  },
  improve: {
    padding: "1.25rem",
    borderRightStyle: "solid",
    borderRightColor: color.border,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    borderRightWidth: {
      default: 0,
      "@media (min-width: 1024px)": 1,
    },
    borderBottomWidth: {
      default: 1,
      "@media (min-width: 1024px)": 0,
    },
  },
  keep: {
    backgroundColor: "color-mix(in srgb, var(--primary) 4%, transparent)",
    padding: "1.25rem",
  },
  kicker: {
    fontSize: "0.75rem",
    fontWeight: 600,
    letterSpacing: "0.16em",
    color: color.primary,
    textTransform: "uppercase",
  },
  title: {
    marginTop: "0.5rem",
    fontSize: "1.25rem",
    fontWeight: 500,
    letterSpacing: "-0.03em",
  },
  numbered: {
    marginTop: "1rem",
    display: "grid",
    listStyleType: "decimal",
    gap: "0.75rem",
    paddingLeft: "1.25rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
  keepList: {
    marginTop: "1rem",
    display: "grid",
    gap: "0.75rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
  keepItem: {
    borderLeftWidth: 2,
    borderLeftStyle: "solid",
    borderLeftColor: "color-mix(in srgb, var(--primary) 40%, transparent)",
    paddingLeft: "0.75rem",
  },
  twoCol: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 768px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  list: {
    display: "grid",
    gap: "0.625rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
  gapList: {
    display: "grid",
    gap: "0.75rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
  rowStart: {
    display: "flex",
    alignItems: "flex-start",
    gap: "0.625rem",
  },
  dotFit: {
    marginTop: "0.5rem",
    width: "0.375rem",
    height: "0.375rem",
    flexShrink: 0,
    borderRadius: 999,
    backgroundColor: color.fit,
  },
  dotMiss: {
    marginTop: "0.5rem",
    width: "0.375rem",
    height: "0.375rem",
    flexShrink: 0,
    borderRadius: 999,
    backgroundColor: color.destructive,
  },
  skill: {
    fontWeight: 500,
  },
  muted: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  tabPad: {
    paddingTop: "1rem",
  },
  keywordsPad: {
    display: "grid",
    gap: "1rem",
    paddingTop: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 768px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  cardHeadRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  fixes: {
    display: "grid",
    listStyleType: "decimal",
    gap: "0.75rem",
    paddingLeft: "1.25rem",
    fontSize: "0.875rem",
  },
  fixItem: {
    display: "grid",
    gap: "0.5rem",
  },
  letter: {
    whiteSpace: "pre-wrap",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
  wrapBadges: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  present: {
    borderColor: "color-mix(in srgb, var(--fit) 30%, var(--border))",
    backgroundColor: "color-mix(in srgb, var(--fit) 12%, var(--card))",
    color: color.fit,
  },
  missing: {
    borderColor: "color-mix(in srgb, var(--destructive) 28%, var(--border))",
    backgroundColor: "color-mix(in srgb, var(--destructive) 10%, var(--card))",
    color: color.destructive,
  },
});

export function AnalysisOverview({ result }: { result: MatchResult }) {
  const improvements = resultImprovements(result);
  const keepAsIs = resultKeepAsIs(result);

  return (
    <div {...stylex.props(styles.stack)}>
      <section {...stylex.props(styles.overview)}>
        <div {...stylex.props(styles.improve)}>
          <p {...stylex.props(styles.kicker)}>
            Improve
          </p>
          <h2 {...stylex.props(styles.title)}>
            Highest-impact changes
          </h2>
          <ol {...stylex.props(styles.numbered)}>
            {improvements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>
        <div {...stylex.props(styles.keep)}>
          <p {...stylex.props(styles.kicker)}>
            Keep
          </p>
          <h2 {...stylex.props(styles.title)}>
            Do not weaken these parts
          </h2>
          <ul {...stylex.props(styles.keepList)}>
            {keepAsIs.map((item) => (
              <li key={item} {...stylex.props(styles.keepItem)}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div {...stylex.props(styles.twoCol)}>
        <Card>
          <CardHeader>
            <CardTitle>What fits</CardTitle>
            <CardDescription>Strengths against this opening.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul {...stylex.props(styles.list)}>
              {result.strengths.map((item) => (
                <li key={item} {...stylex.props(styles.rowStart)}>
                  <span
                    aria-hidden="true"
                    {...stylex.props(styles.dotFit)}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>What is missing</CardTitle>
            <CardDescription>Gaps this opening exposed.</CardDescription>
          </CardHeader>
          <CardContent>
            {result.gaps.length === 0 ? (
              <p {...stylex.props(styles.muted)}>No material gap stood out.</p>
            ) : (
              <ul {...stylex.props(styles.gapList)}>
                {result.gaps.map((gap) => (
                  <li key={gap.skill} {...stylex.props(styles.rowStart)}>
                    <span
                      aria-hidden="true"
                      {...stylex.props(styles.dotMiss)}
                    />
                    <span>
                      <strong {...stylex.props(styles.skill)}>{gap.skill}.</strong> {gap.why}{" "}
                      {gap.howToClose}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function AnalysisTabs({
  result,
  analysisId,
}: {
  result: MatchResult;
  analysisId?: string;
}) {
  const [tab, setTab] = useState("fixes");

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList>
        <TabsTrigger value="fixes">Resume fixes</TabsTrigger>
        <TabsTrigger value="letter">Cover letter</TabsTrigger>
        <TabsTrigger value="keywords">Keywords</TabsTrigger>
      </TabsList>
      <Activity mode={tab === "fixes" ? "visible" : "hidden"} name="fixes">
        <div {...stylex.props(styles.tabPad)}>
          <Card>
            <CardHeader xstyle={styles.cardHeadRow}>
              <CardTitle>How to move the resume closer</CardTitle>
              <CopyButton
                text={result.cvFixes.map((item, index) => `${index + 1}. ${item}`).join("\n")}
                label="Copy fixes"
              />
            </CardHeader>
            <CardContent>
              <ol {...stylex.props(styles.fixes)}>
                {result.cvFixes.map((item) => (
                  <li key={item} {...stylex.props(styles.fixItem)}>
                    <span>{item}</span>
                    {analysisId ? <ApplyFixButton analysisId={analysisId} fix={item} /> : null}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      </Activity>
      <Activity mode={tab === "letter" ? "visible" : "hidden"} name="letter">
        <div {...stylex.props(styles.tabPad)}>
          <Card>
            <CardHeader>
              <CardTitle>Cover letter</CardTitle>
            </CardHeader>
            <CardContent>
              {analysisId ? (
                <CoverLetterForm analysisId={analysisId} coverLetter={result.coverLetter} />
              ) : (
                <p {...stylex.props(styles.letter)}>{result.coverLetter}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </Activity>
      <Activity mode={tab === "keywords" ? "visible" : "hidden"} name="keywords">
        <div {...stylex.props(styles.keywordsPad)}>
          <Card>
            <CardHeader>
              <CardTitle>Already on the resume</CardTitle>
            </CardHeader>
            <CardContent xstyle={styles.wrapBadges}>
              {result.keywordsPresent.map((word) => (
                <Badge
                  key={word}
                  variant="outline"
                  xstyle={styles.present}
                >
                  {word}
                </Badge>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Missing from the resume</CardTitle>
            </CardHeader>
            <CardContent xstyle={styles.wrapBadges}>
              {result.keywordsMissing.map((word) => (
                <Badge
                  key={word}
                  variant="outline"
                  xstyle={styles.missing}
                >
                  {word}
                </Badge>
              ))}
            </CardContent>
          </Card>
        </div>
      </Activity>
    </Tabs>
  );
}
