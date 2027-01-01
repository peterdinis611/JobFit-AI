"use client";

import Link from "next/link";
import * as stylex from "@stylexjs/stylex";
import { ScoreStamp } from "@/components/analysis/score-stamp";
import { TextDiffView } from "@/components/diff/text-diff-view";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScoreMeter } from "@/components/analysis/score-meter";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { applicationStatusLabel } from "@/lib/application-status";
import { diffLists, keywordShift } from "@/lib/diff/sets";
import { diffText } from "@/lib/diff/text-diff";
import { resultImprovements, resultKeepAsIs, verdictLabel } from "@/lib/match/score";
import type { StoredAnalysis } from "@/lib/workspace";
import { sx } from "@/lib/sx";
import { layout } from "@/styles/layout";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  stack3: {
    display: "grid",
    gap: "0.75rem",
  },
  scoreBoard: {
    display: "grid",
    gap: "1.25rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "1fr auto 1fr",
    },
    alignItems: {
      default: "stretch",
      "@media (min-width: 1024px)": "center",
    },
  },
  railHead: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  kicker: {
    fontSize: "0.75rem",
    fontWeight: 600,
    letterSpacing: "0.16em",
    color: color.mutedForeground,
    textTransform: "uppercase",
  },
  railTitle: {
    marginTop: "0.25rem",
    textAlign: "left",
    fontSize: "1.125rem",
    fontWeight: 500,
    letterSpacing: "-0.03em",
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
    color: "inherit",
  },
  hoverCard: {
    width: "18rem",
  },
  hoverTitle: {
    fontWeight: 500,
  },
  hoverMeta: {
    marginTop: "0.25rem",
    color: color.mutedForeground,
  },
  hoverHeadline: {
    marginTop: "0.5rem",
  },
  mutedSm: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  deltaBox: {
    justifySelf: "center",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.background,
    paddingInline: "1rem",
    paddingBlock: "0.75rem",
    textAlign: "center",
  },
  deltaValue: {
    marginTop: "0.25rem",
    fontSize: "1.875rem",
    letterSpacing: "-0.05em",
    color: color.primary,
  },
  deltaCopy: {
    marginTop: "0.25rem",
    maxWidth: "12rem",
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  chips: {
    display: "grid",
    gap: "0.75rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "repeat(3, minmax(0, 1fr))",
    },
  },
  chip: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.background,
    paddingInline: "0.75rem",
    paddingBlock: "0.5rem",
  },
  chipKicker: {
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.14em",
    color: color.mutedForeground,
    textTransform: "uppercase",
  },
  chipValue: {
    marginTop: "0.25rem",
    fontSize: "1.125rem",
    letterSpacing: "-0.04em",
  },
  chipMeta: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  tabsList: {
    height: "auto",
    minHeight: "2rem",
    width: "100%",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  tabPad: {
    paddingTop: "1rem",
  },
  tabStack: {
    display: "grid",
    gap: "1rem",
    paddingTop: "1rem",
  },
  adviceStack: {
    display: "grid",
    gap: "1.5rem",
    paddingTop: "1rem",
  },
  panel: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  panelHead: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  heading: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  lead: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  keywordBar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.75rem",
  },
  popover: {
    width: "20rem",
  },
  popoverTitle: {
    fontWeight: 500,
  },
  popoverCopy: {
    marginTop: "0.5rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  cols3: {
    marginTop: "0.75rem",
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "repeat(3, minmax(0, 1fr))",
    },
  },
  cols2: {
    marginTop: "0.75rem",
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  wrapBadges: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  emptyTerms: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  accordion: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    paddingInline: "1.25rem",
  },
  accordionGrid: {
    display: "grid",
    gap: "1rem",
    paddingBottom: "0.75rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "repeat(3, minmax(0, 1fr))",
    },
  },
  pair: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1280px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  resultCard: {
    display: "grid",
    gap: "1rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
  },
  resultTitle: {
    marginTop: "0.5rem",
    fontSize: "1.5rem",
    letterSpacing: "-0.04em",
  },
  resultHeadline: {
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  resultScore: {
    fontSize: "0.875rem",
  },
  btnH9: {
    height: "2.25rem",
  },
  btnH10Fit: {
    height: "2.5rem",
    width: "fit-content",
  },
});

function openingTitle(analysis: StoredAnalysis) {
  return analysis.jobTitle || analysis.result.roleTitle || "Job opening";
}

function KeywordColumn({
  title,
  items,
  empty,
  tone,
}: {
  title: string;
  items: string[];
  empty: string;
  tone: "left" | "shared" | "right";
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {items.length} {items.length === 1 ? "term" : "terms"}
        </CardDescription>
      </CardHeader>
      <CardContent xstyle={styles.wrapBadges}>
        {items.length === 0 ? (
          <p {...stylex.props(styles.emptyTerms)}>{empty}</p>
        ) : (
          items.map((item) => (
            <Badge
              key={item}
              variant={tone === "shared" ? "secondary" : tone === "left" ? "outline" : "default"}
            >
              {item}
            </Badge>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function ScoreRail({
  analysis,
  side,
}: {
  analysis: StoredAnalysis;
  side: "Left" | "Right";
}) {
  return (
    <div {...stylex.props(styles.stack3)}>
      <div {...stylex.props(styles.railHead)}>
        <div>
          <p {...stylex.props(styles.kicker)}>
            {side}
          </p>
          <HoverCard>
            <HoverCardTrigger asChild>
              <button type="button" {...stylex.props(styles.railTitle)}>
                {openingTitle(analysis)}
              </button>
            </HoverCardTrigger>
            <HoverCardContent align="start" xstyle={styles.hoverCard}>
              <p {...stylex.props(styles.hoverTitle)}>{openingTitle(analysis)}</p>
              <p {...stylex.props(styles.hoverMeta)}>
                {analysis.company || "Opening"} · {applicationStatusLabel(analysis.status)}
              </p>
              <p {...stylex.props(styles.hoverHeadline)}>{analysis.result.headline}</p>
            </HoverCardContent>
          </HoverCard>
          <p {...stylex.props(styles.mutedSm)}>
            {analysis.score} · {verdictLabel(analysis.verdict)}
          </p>
        </div>
        <ScoreStamp score={analysis.score} verdict={analysis.verdict} />
      </div>
      <ScoreMeter
        score={analysis.score}
        showValue={false}
        label={`${side} score ${analysis.score}`}
      />
    </div>
  );
}

function deltaCopy(left: number, right: number) {
  const delta = right - left;
  if (delta === 0) return "The two openings sit on the same score.";
  if (delta > 0) return `The right opening scores ${delta} points higher.`;
  return `The left opening scores ${Math.abs(delta)} points higher.`;
}

function gapNotes(analysis: StoredAnalysis) {
  if (analysis.result.gaps.length === 0) return "No gaps recorded.";
  return analysis.result.gaps
    .map((gap) => `${gap.skill}\n${gap.why}\n${gap.howToClose}`)
    .join("\n\n");
}

function SimilarityChip({
  label,
  leftText,
  rightText,
}: {
  label: string;
  leftText: string;
  rightText: string;
}) {
  const diff = diffText(leftText, rightText);
  return (
    <div {...stylex.props(styles.chip)}>
      <p {...stylex.props(styles.chipKicker)}>
        {label}
      </p>
      <p {...sx("num", styles.chipValue)}>{diff.similarity}%</p>
      <p {...stylex.props(styles.chipMeta)}>
        +{diff.added} / −{diff.removed}
        {diff.moved ? ` · ${diff.moved} moved` : ""}
      </p>
    </div>
  );
}

export function CompareBoard({
  left,
  right,
}: {
  left: StoredAnalysis;
  right: StoredAnalysis;
}) {
  const present = diffLists(left.result.keywordsPresent, right.result.keywordsPresent);
  const missing = diffLists(left.result.keywordsMissing, right.result.keywordsMissing);
  const strengths = diffLists(left.result.strengths, right.result.strengths);
  const gaps = diffLists(
    left.result.gaps.map((gap) => gap.skill),
    right.result.gaps.map((gap) => gap.skill),
  );
  const fixes = diffLists(left.result.cvFixes, right.result.cvFixes);
  const improvements = diffLists(
    resultImprovements(left.result),
    resultImprovements(right.result),
  );
  const keep = diffLists(resultKeepAsIs(left.result), resultKeepAsIs(right.result));
  const shift = keywordShift(
    left.result.keywordsPresent,
    left.result.keywordsMissing,
    right.result.keywordsPresent,
    right.result.keywordsMissing,
  );
  const delta = right.score - left.score;

  return (
    <div {...stylex.props(styles.stack)}>
      <section {...stylex.props(styles.scoreBoard)}>
        <ScoreRail analysis={left} side="Left" />
        <div {...stylex.props(styles.deltaBox)}>
          <p {...stylex.props(styles.kicker)}>
            Score delta
          </p>
          <p {...sx("num", styles.deltaValue)}>
            {delta > 0 ? `+${delta}` : delta}
          </p>
          <p {...stylex.props(styles.deltaCopy)}>{deltaCopy(left.score, right.score)}</p>
        </div>
        <ScoreRail analysis={right} side="Right" />
      </section>

      <section {...stylex.props(styles.chips)}>
        <SimilarityChip label="Opening text" leftText={left.jobText} rightText={right.jobText} />
        <SimilarityChip label="Resume snapshot" leftText={left.cvText} rightText={right.cvText} />
        <SimilarityChip
          label="Cover letter"
          leftText={left.result.coverLetter}
          rightText={right.result.coverLetter}
        />
      </section>

      <Separator />

      <Tabs defaultValue="jobs">
        <TabsList xstyle={styles.tabsList}>
          <TabsTrigger value="jobs">Opening text</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="letter">Cover letter</TabsTrigger>
          <TabsTrigger value="keywords">Keywords</TabsTrigger>
          <TabsTrigger value="advice">Advice</TabsTrigger>
          <TabsTrigger value="resume">Resume snapshot</TabsTrigger>
        </TabsList>
        <TabsContent value="jobs" xstyle={styles.tabPad}>
          <article {...stylex.props(styles.panel)}>
            <header {...stylex.props(styles.panelHead)}>
              <h2 {...stylex.props(styles.heading)}>Opening text diff</h2>
              <p {...stylex.props(styles.lead)}>
                Line and word changes between the two pasted job openings.
              </p>
            </header>
            <TextDiffView
              leftLabel={openingTitle(left)}
              rightLabel={openingTitle(right)}
              leftText={left.jobText}
              rightText={right.jobText}
            />
          </article>
        </TabsContent>
        <TabsContent value="summary" xstyle={styles.tabPad}>
          <article {...stylex.props(styles.panel)}>
            <header {...stylex.props(styles.panelHead)}>
              <h2 {...stylex.props(styles.heading)}>Fit summary diff</h2>
              <p {...stylex.props(styles.lead)}>
                How the written verdict changed from the left opening to the right opening.
              </p>
            </header>
            <TextDiffView
              leftLabel={openingTitle(left)}
              rightLabel={openingTitle(right)}
              leftText={`${left.result.headline}\n\n${left.result.summary}`}
              rightText={`${right.result.headline}\n\n${right.result.summary}`}
            />
          </article>
        </TabsContent>
        <TabsContent value="letter" xstyle={styles.tabPad}>
          <article {...stylex.props(styles.panel)}>
            <header {...stylex.props(styles.panelHead)}>
              <h2 {...stylex.props(styles.heading)}>Cover letter diff</h2>
              <p {...stylex.props(styles.lead)}>
                The letters saved with each opening, including rewritten sentences and moved lines.
              </p>
            </header>
            <TextDiffView
              leftLabel={openingTitle(left)}
              rightLabel={openingTitle(right)}
              leftText={left.result.coverLetter}
              rightText={right.result.coverLetter}
            />
          </article>
        </TabsContent>
        <TabsContent value="keywords" xstyle={styles.tabStack}>
          <div {...stylex.props(styles.keywordBar)}>
            <p {...stylex.props(layout.sm, layout.muted)}>
              Keyword columns split terms that belong to one opening or to both.
            </p>
            <Popover>
              <PopoverTrigger asChild>
                <Button type="button" variant="outline" xstyle={styles.btnH9}>
                  How to read this
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" xstyle={styles.popover}>
                <p {...stylex.props(styles.popoverTitle)}>Keyword diff</p>
                <p {...stylex.props(styles.popoverCopy)}>
                  Left only is unique to the left opening. Shared appears in both results.
                  Right only is unique to the right opening. The same split is used for
                  present keywords, missing keywords, strengths, and gaps.
                </p>
              </PopoverContent>
            </Popover>
          </div>
          <div>
            <h2 {...stylex.props(styles.heading)}>Already on the resume</h2>
            <div {...stylex.props(styles.cols3)}>
              <KeywordColumn title="Left only" items={present.onlyLeft} empty="Nothing unique on the left." tone="left" />
              <KeywordColumn title="Shared" items={present.shared} empty="No shared present keywords." tone="shared" />
              <KeywordColumn title="Right only" items={present.onlyRight} empty="Nothing unique on the right." tone="right" />
            </div>
          </div>
          <div>
            <h2 {...stylex.props(styles.heading)}>Missing from the resume</h2>
            <div {...stylex.props(styles.cols3)}>
              <KeywordColumn title="Left only" items={missing.onlyLeft} empty="The left opening has no unique gaps." tone="left" />
              <KeywordColumn title="Shared" items={missing.shared} empty="No shared missing keywords." tone="shared" />
              <KeywordColumn title="Right only" items={missing.onlyRight} empty="The right opening has no unique gaps." tone="right" />
            </div>
          </div>
          <div>
            <h2 {...stylex.props(styles.heading)}>Keyword shift</h2>
            <p {...stylex.props(styles.lead)}>
              Terms that moved from missing to present, or the other way around, between the two checks.
            </p>
            <div {...stylex.props(styles.cols2)}>
              <KeywordColumn
                title="Gained on the right"
                items={shift.gained}
                empty="No missing term became present on the right."
                tone="right"
              />
              <KeywordColumn
                title="Dropped on the right"
                items={shift.dropped}
                empty="No present term became missing on the right."
                tone="left"
              />
            </div>
          </div>
        </TabsContent>
        <TabsContent value="advice" xstyle={styles.adviceStack}>
          <div>
            <h2 {...stylex.props(styles.heading)}>Resume fixes</h2>
            <div {...stylex.props(styles.cols3)}>
              <KeywordColumn title="Left only" items={fixes.onlyLeft} empty="No unique left fixes." tone="left" />
              <KeywordColumn title="Shared" items={fixes.shared} empty="No shared fixes." tone="shared" />
              <KeywordColumn title="Right only" items={fixes.onlyRight} empty="No unique right fixes." tone="right" />
            </div>
          </div>
          <div>
            <h2 {...stylex.props(styles.heading)}>Improvements</h2>
            <div {...stylex.props(styles.cols3)}>
              <KeywordColumn title="Left only" items={improvements.onlyLeft} empty="No unique left improvements." tone="left" />
              <KeywordColumn title="Shared" items={improvements.shared} empty="No shared improvements." tone="shared" />
              <KeywordColumn title="Right only" items={improvements.onlyRight} empty="No unique right improvements." tone="right" />
            </div>
          </div>
          <div>
            <h2 {...stylex.props(styles.heading)}>Keep as is</h2>
            <div {...stylex.props(styles.cols3)}>
              <KeywordColumn title="Left only" items={keep.onlyLeft} empty="No unique left keep-as-is notes." tone="left" />
              <KeywordColumn title="Shared" items={keep.shared} empty="No shared keep-as-is notes." tone="shared" />
              <KeywordColumn title="Right only" items={keep.onlyRight} empty="No unique right keep-as-is notes." tone="right" />
            </div>
          </div>
          <article {...stylex.props(styles.panel)}>
            <header {...stylex.props(styles.panelHead)}>
              <h2 {...stylex.props(styles.heading)}>Gap notes</h2>
              <p {...stylex.props(styles.lead)}>
                Why each gap matters and how the result suggested closing it.
              </p>
            </header>
            <TextDiffView
              leftLabel={openingTitle(left)}
              rightLabel={openingTitle(right)}
              leftText={gapNotes(left)}
              rightText={gapNotes(right)}
            />
          </article>
        </TabsContent>
        <TabsContent value="resume" xstyle={styles.tabPad}>
          <article {...stylex.props(styles.panel)}>
            <header {...stylex.props(styles.panelHead)}>
              <h2 {...stylex.props(styles.heading)}>Resume snapshot diff</h2>
              <p {...stylex.props(styles.lead)}>
                Each analysis keeps the resume text used at the time of the check.
              </p>
            </header>
            <TextDiffView
              leftLabel="Left resume"
              rightLabel="Right resume"
              leftText={left.cvText}
              rightText={right.cvText}
            />
          </article>
        </TabsContent>
      </Tabs>

      <Accordion type="multiple" defaultValue={["strengths", "gaps"]} xstyle={styles.accordion}>
        <AccordionItem value="strengths">
          <AccordionTrigger>Strengths compared</AccordionTrigger>
          <AccordionContent>
            <div {...stylex.props(styles.accordionGrid)}>
              <KeywordColumn title="Left only" items={strengths.onlyLeft} empty="No unique left strengths." tone="left" />
              <KeywordColumn title="Shared" items={strengths.shared} empty="No shared strengths." tone="shared" />
              <KeywordColumn title="Right only" items={strengths.onlyRight} empty="No unique right strengths." tone="right" />
            </div>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="gaps">
          <AccordionTrigger>Gaps compared</AccordionTrigger>
          <AccordionContent>
            <div {...stylex.props(styles.accordionGrid)}>
              <KeywordColumn title="Left only" items={gaps.onlyLeft} empty="No unique left gaps." tone="left" />
              <KeywordColumn title="Shared" items={gaps.shared} empty="No shared gaps." tone="shared" />
              <KeywordColumn title="Right only" items={gaps.onlyRight} empty="No unique right gaps." tone="right" />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div {...stylex.props(styles.pair)}>
        {[left, right].map((analysis) => (
          <article key={analysis.id} {...stylex.props(styles.resultCard)}>
            <div>
              <p {...stylex.props(layout.sm, layout.muted)}>
                {analysis.company || "Opening"} · {applicationStatusLabel(analysis.status)}
              </p>
              <h2 {...stylex.props(styles.resultTitle)}>{openingTitle(analysis)}</h2>
            </div>
            <p {...stylex.props(styles.resultHeadline)}>{analysis.result.headline}</p>
            <p {...stylex.props(styles.resultScore)}>
              {analysis.score} · {verdictLabel(analysis.verdict)}
            </p>
            <Button asChild variant="outline" xstyle={styles.btnH10Fit}>
              <Link href={`/analyses/${analysis.id}`} prefetch={true}>
                Open result
              </Link>
            </Button>
          </article>
        ))}
      </div>
    </div>
  );
}
