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
import { diffLists, keywordShift } from "@/lib/diff/sets";
import { diffText } from "@/lib/diff/text-diff";
import { fill } from "@/lib/i18n/config";
import { statusCopy, verdictCopy } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { resultImprovements, resultKeepAsIs } from "@/lib/match/score";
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

function openingTitle(analysis: StoredAnalysis, dict: Dictionary) {
  return analysis.jobTitle || analysis.result.roleTitle || dict.compare.jobOpening;
}

function KeywordColumn({
  title,
  items,
  empty,
  tone,
  dict,
}: {
  title: string;
  items: string[];
  empty: string;
  tone: "left" | "shared" | "right";
  dict: Dictionary;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {items.length} {items.length === 1 ? dict.extra.term : dict.extra.terms}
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
  dict,
}: {
  analysis: StoredAnalysis;
  side: "Left" | "Right";
  dict: Dictionary;
}) {
  return (
    <div {...stylex.props(styles.stack3)}>
      <div {...stylex.props(styles.railHead)}>
        <div>
          <p {...stylex.props(styles.kicker)}>
            {side === "Left" ? dict.extra.left : dict.extra.right}
          </p>
          <HoverCard>
            <HoverCardTrigger asChild>
              <button type="button" {...stylex.props(styles.railTitle)}>
                {openingTitle(analysis, dict)}
              </button>
            </HoverCardTrigger>
            <HoverCardContent align="start" xstyle={styles.hoverCard}>
              <p {...stylex.props(styles.hoverTitle)}>{openingTitle(analysis, dict)}</p>
              <p {...stylex.props(styles.hoverMeta)}>
                {analysis.company || dict.compare.opening} · {statusCopy(dict, analysis.status)}
              </p>
              <p {...stylex.props(styles.hoverHeadline)}>{analysis.result.headline}</p>
            </HoverCardContent>
          </HoverCard>
          <p {...stylex.props(styles.mutedSm)}>
            {analysis.score} · {verdictCopy(dict, analysis.verdict)}
          </p>
        </div>
        <ScoreStamp score={analysis.score} verdict={analysis.verdict} />
      </div>
      <ScoreMeter
        score={analysis.score}
        showValue={false}
        label={fill(side === "Left" ? dict.extra.leftScore : dict.extra.rightScore, {
          score: analysis.score,
        })}
      />
    </div>
  );
}

function deltaCopy(left: number, right: number, dict: Dictionary) {
  const delta = right - left;
  if (delta === 0) return dict.compare.sameScore;
  if (delta > 0) return fill(dict.extra.rightHigher, { delta });
  return fill(dict.extra.leftHigher, { delta: Math.abs(delta) });
}

function gapNotes(analysis: StoredAnalysis, dict: Dictionary) {
  if (analysis.result.gaps.length === 0) return dict.compare.noGaps;
  return analysis.result.gaps
    .map((gap) => `${gap.skill}\n${gap.why}\n${gap.howToClose}`)
    .join("\n\n");
}

function SimilarityChip({
  label,
  leftText,
  rightText,
  dict,
}: {
  label: string;
  leftText: string;
  rightText: string;
  dict: Dictionary;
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
        {diff.moved ? fill(dict.extra.movedChip, { count: diff.moved }) : ""}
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
  const { dict } = useI18n();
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
        <ScoreRail analysis={left} side="Left" dict={dict} />
        <div {...stylex.props(styles.deltaBox)}>
          <p {...stylex.props(styles.kicker)}>
            {dict.extra.scoreDelta}
          </p>
          <p {...sx("num", styles.deltaValue)}>
            {delta > 0 ? `+${delta}` : delta}
          </p>
          <p {...stylex.props(styles.deltaCopy)}>{deltaCopy(left.score, right.score, dict)}</p>
        </div>
        <ScoreRail analysis={right} side="Right" dict={dict} />
      </section>

      <section {...stylex.props(styles.chips)}>
        <SimilarityChip
          label={dict.compare.openingText}
          leftText={left.jobText}
          rightText={right.jobText}
          dict={dict}
        />
        <SimilarityChip
          label={dict.compare.resumeSnapshot}
          leftText={left.cvText}
          rightText={right.cvText}
          dict={dict}
        />
        <SimilarityChip
          label={dict.compare.coverLetter}
          leftText={left.result.coverLetter}
          rightText={right.result.coverLetter}
          dict={dict}
        />
      </section>

      <Separator />

      <Tabs defaultValue="jobs">
        <TabsList xstyle={styles.tabsList}>
          <TabsTrigger value="jobs">{dict.compare.openingText}</TabsTrigger>
          <TabsTrigger value="summary">{dict.extra.summary}</TabsTrigger>
          <TabsTrigger value="letter">{dict.compare.coverLetter}</TabsTrigger>
          <TabsTrigger value="keywords">{dict.extra.keywordsTab}</TabsTrigger>
          <TabsTrigger value="advice">{dict.extra.advice}</TabsTrigger>
          <TabsTrigger value="resume">{dict.compare.resumeSnapshot}</TabsTrigger>
        </TabsList>
        <TabsContent value="jobs" xstyle={styles.tabPad}>
          <article {...stylex.props(styles.panel)}>
            <header {...stylex.props(styles.panelHead)}>
              <h2 {...stylex.props(styles.heading)}>{dict.extra.openingDiff}</h2>
              <p {...stylex.props(styles.lead)}>
                {dict.extra.openingDiffLead}
              </p>
            </header>
            <TextDiffView
              leftLabel={openingTitle(left, dict)}
              rightLabel={openingTitle(right, dict)}
              leftText={left.jobText}
              rightText={right.jobText}
            />
          </article>
        </TabsContent>
        <TabsContent value="summary" xstyle={styles.tabPad}>
          <article {...stylex.props(styles.panel)}>
            <header {...stylex.props(styles.panelHead)}>
              <h2 {...stylex.props(styles.heading)}>{dict.extra.summaryDiff}</h2>
              <p {...stylex.props(styles.lead)}>
                {dict.extra.summaryDiffLead}
              </p>
            </header>
            <TextDiffView
              leftLabel={openingTitle(left, dict)}
              rightLabel={openingTitle(right, dict)}
              leftText={`${left.result.headline}\n\n${left.result.summary}`}
              rightText={`${right.result.headline}\n\n${right.result.summary}`}
            />
          </article>
        </TabsContent>
        <TabsContent value="letter" xstyle={styles.tabPad}>
          <article {...stylex.props(styles.panel)}>
            <header {...stylex.props(styles.panelHead)}>
              <h2 {...stylex.props(styles.heading)}>{dict.extra.letterDiff}</h2>
              <p {...stylex.props(styles.lead)}>
                {dict.extra.letterLead}
              </p>
            </header>
            <TextDiffView
              leftLabel={openingTitle(left, dict)}
              rightLabel={openingTitle(right, dict)}
              leftText={left.result.coverLetter}
              rightText={right.result.coverLetter}
            />
          </article>
        </TabsContent>
        <TabsContent value="keywords" xstyle={styles.tabStack}>
          <div {...stylex.props(styles.keywordBar)}>
            <p {...stylex.props(layout.sm, layout.muted)}>
              {dict.extra.keywordColumns}
            </p>
            <Popover>
              <PopoverTrigger asChild>
                <Button type="button" variant="outline" xstyle={styles.btnH9}>
                  {dict.extra.howToRead}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" xstyle={styles.popover}>
                <p {...stylex.props(styles.popoverTitle)}>{dict.extra.keywordDiff}</p>
                <p {...stylex.props(styles.popoverCopy)}>
                  {dict.extra.keywordHelp}
                </p>
              </PopoverContent>
            </Popover>
          </div>
          <div>
            <h2 {...stylex.props(styles.heading)}>{dict.extra.alreadyOn}</h2>
            <div {...stylex.props(styles.cols3)}>
              <KeywordColumn title={dict.compare.leftOnly} items={present.onlyLeft} empty={dict.compare.nothingLeft} tone="left" dict={dict} />
              <KeywordColumn title={dict.compare.shared} items={present.shared} empty={dict.compare.noSharedPresent} tone="shared" dict={dict} />
              <KeywordColumn title={dict.compare.rightOnly} items={present.onlyRight} empty={dict.compare.nothingRight} tone="right" dict={dict} />
            </div>
          </div>
          <div>
            <h2 {...stylex.props(styles.heading)}>{dict.extra.missingFrom}</h2>
            <div {...stylex.props(styles.cols3)}>
              <KeywordColumn title={dict.compare.leftOnly} items={missing.onlyLeft} empty={dict.compare.noLeftGaps} tone="left" dict={dict} />
              <KeywordColumn title={dict.compare.shared} items={missing.shared} empty={dict.compare.noSharedMissing} tone="shared" dict={dict} />
              <KeywordColumn title={dict.compare.rightOnly} items={missing.onlyRight} empty={dict.compare.noRightGaps} tone="right" dict={dict} />
            </div>
          </div>
          <div>
            <h2 {...stylex.props(styles.heading)}>{dict.extra.keywordShift}</h2>
            <p {...stylex.props(styles.lead)}>
              {dict.extra.keywordShiftLead}
            </p>
            <div {...stylex.props(styles.cols2)}>
              <KeywordColumn
                title={dict.compare.gained}
                items={shift.gained}
                empty={dict.compare.noGained}
                tone="right"
                dict={dict}
              />
              <KeywordColumn
                title={dict.compare.dropped}
                items={shift.dropped}
                empty={dict.compare.noDropped}
                tone="left"
                dict={dict}
              />
            </div>
          </div>
        </TabsContent>
        <TabsContent value="advice" xstyle={styles.adviceStack}>
          <div>
            <h2 {...stylex.props(styles.heading)}>{dict.extra.resumeFixes}</h2>
            <div {...stylex.props(styles.cols3)}>
              <KeywordColumn title={dict.compare.leftOnly} items={fixes.onlyLeft} empty={dict.compare.noLeftFixes} tone="left" dict={dict} />
              <KeywordColumn title={dict.compare.shared} items={fixes.shared} empty={dict.compare.noSharedFixes} tone="shared" dict={dict} />
              <KeywordColumn title={dict.compare.rightOnly} items={fixes.onlyRight} empty={dict.compare.noRightFixes} tone="right" dict={dict} />
            </div>
          </div>
          <div>
            <h2 {...stylex.props(styles.heading)}>{dict.extra.improvements}</h2>
            <div {...stylex.props(styles.cols3)}>
              <KeywordColumn title={dict.compare.leftOnly} items={improvements.onlyLeft} empty={dict.compare.noLeftImprove} tone="left" dict={dict} />
              <KeywordColumn title={dict.compare.shared} items={improvements.shared} empty={dict.compare.noSharedImprove} tone="shared" dict={dict} />
              <KeywordColumn title={dict.compare.rightOnly} items={improvements.onlyRight} empty={dict.compare.noRightImprove} tone="right" dict={dict} />
            </div>
          </div>
          <div>
            <h2 {...stylex.props(styles.heading)}>{dict.extra.keepAsIs}</h2>
            <div {...stylex.props(styles.cols3)}>
              <KeywordColumn title={dict.compare.leftOnly} items={keep.onlyLeft} empty={dict.compare.noLeftKeep} tone="left" dict={dict} />
              <KeywordColumn title={dict.compare.shared} items={keep.shared} empty={dict.compare.noSharedKeep} tone="shared" dict={dict} />
              <KeywordColumn title={dict.compare.rightOnly} items={keep.onlyRight} empty={dict.compare.noRightKeep} tone="right" dict={dict} />
            </div>
          </div>
          <article {...stylex.props(styles.panel)}>
            <header {...stylex.props(styles.panelHead)}>
              <h2 {...stylex.props(styles.heading)}>{dict.extra.gapNotes}</h2>
              <p {...stylex.props(styles.lead)}>
                {dict.extra.gapLead}
              </p>
            </header>
            <TextDiffView
              leftLabel={openingTitle(left, dict)}
              rightLabel={openingTitle(right, dict)}
              leftText={gapNotes(left, dict)}
              rightText={gapNotes(right, dict)}
            />
          </article>
        </TabsContent>
        <TabsContent value="resume" xstyle={styles.tabPad}>
          <article {...stylex.props(styles.panel)}>
            <header {...stylex.props(styles.panelHead)}>
              <h2 {...stylex.props(styles.heading)}>{dict.extra.resumeDiff}</h2>
              <p {...stylex.props(styles.lead)}>
                {dict.extra.resumeDiffLead}
              </p>
            </header>
            <TextDiffView
              leftLabel={dict.compare.leftResume}
              rightLabel={dict.compare.rightResume}
              leftText={left.cvText}
              rightText={right.cvText}
            />
          </article>
        </TabsContent>
      </Tabs>

      <Accordion type="multiple" defaultValue={["strengths", "gaps"]} xstyle={styles.accordion}>
        <AccordionItem value="strengths">
          <AccordionTrigger>{dict.extra.strengthsCompared}</AccordionTrigger>
          <AccordionContent>
            <div {...stylex.props(styles.accordionGrid)}>
              <KeywordColumn title={dict.compare.leftOnly} items={strengths.onlyLeft} empty={dict.compare.noLeftStrengths} tone="left" dict={dict} />
              <KeywordColumn title={dict.compare.shared} items={strengths.shared} empty={dict.compare.noSharedStrengths} tone="shared" dict={dict} />
              <KeywordColumn title={dict.compare.rightOnly} items={strengths.onlyRight} empty={dict.compare.noRightStrengths} tone="right" dict={dict} />
            </div>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="gaps">
          <AccordionTrigger>{dict.extra.gapsCompared}</AccordionTrigger>
          <AccordionContent>
            <div {...stylex.props(styles.accordionGrid)}>
              <KeywordColumn title={dict.compare.leftOnly} items={gaps.onlyLeft} empty={dict.extra.noUniqueLeftGaps} tone="left" dict={dict} />
              <KeywordColumn title={dict.compare.shared} items={gaps.shared} empty={dict.extra.noSharedGaps} tone="shared" dict={dict} />
              <KeywordColumn title={dict.compare.rightOnly} items={gaps.onlyRight} empty={dict.extra.noUniqueRightGaps} tone="right" dict={dict} />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div {...stylex.props(styles.pair)}>
        {[left, right].map((analysis) => (
          <article key={analysis.id} {...stylex.props(styles.resultCard)}>
            <div>
              <p {...stylex.props(layout.sm, layout.muted)}>
                {analysis.company || dict.compare.opening} · {statusCopy(dict, analysis.status)}
              </p>
              <h2 {...stylex.props(styles.resultTitle)}>{openingTitle(analysis, dict)}</h2>
            </div>
            <p {...stylex.props(styles.resultHeadline)}>{analysis.result.headline}</p>
            <p {...stylex.props(styles.resultScore)}>
              {analysis.score} · {verdictCopy(dict, analysis.verdict)}
            </p>
            <Button asChild variant="outline" xstyle={styles.btnH10Fit}>
              <Link href={`/analyses/${analysis.id}`} prefetch={true}>
                {dict.dashboard.openResult}
              </Link>
            </Button>
          </article>
        ))}
      </div>
    </div>
  );
}
