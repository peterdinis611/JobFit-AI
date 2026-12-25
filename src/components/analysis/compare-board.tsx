"use client";

import Link from "next/link";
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
import { diffLists } from "@/lib/diff/sets";
import { verdictLabel } from "@/lib/match/score";
import type { StoredAnalysis } from "@/lib/workspace";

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
      <CardContent className="flex flex-wrap gap-2">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">{empty}</p>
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
    <div className="grid gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            {side}
          </p>
          <HoverCard>
            <HoverCardTrigger asChild>
              <button type="button" className="mt-1 text-left text-lg font-medium tracking-[-0.03em]">
                {openingTitle(analysis)}
              </button>
            </HoverCardTrigger>
            <HoverCardContent align="start" className="w-72">
              <p className="font-medium">{openingTitle(analysis)}</p>
              <p className="mt-1 text-muted-foreground">
                {analysis.company || "Opening"} · {applicationStatusLabel(analysis.status)}
              </p>
              <p className="mt-2">{analysis.result.headline}</p>
            </HoverCardContent>
          </HoverCard>
          <p className="mt-1 text-sm text-muted-foreground">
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
  const delta = right.score - left.score;

  return (
    <div className="grid gap-4">
      <section className="grid gap-5 rounded-2xl border border-border bg-card p-5 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
        <ScoreRail analysis={left} side="Left" />
        <div className="justify-self-center rounded-2xl border border-border bg-background px-4 py-3 text-center">
          <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Score delta
          </p>
          <p className="num mt-1 text-3xl tracking-[-0.05em] text-primary">
            {delta > 0 ? `+${delta}` : delta}
          </p>
          <p className="mt-1 max-w-[12rem] text-xs text-muted-foreground">{deltaCopy(left.score, right.score)}</p>
        </div>
        <ScoreRail analysis={right} side="Right" />
      </section>

      <Separator />

      <Tabs defaultValue="jobs">
        <TabsList>
          <TabsTrigger value="jobs">Opening text</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="keywords">Keywords</TabsTrigger>
          <TabsTrigger value="resume">Resume snapshot</TabsTrigger>
        </TabsList>
        <TabsContent value="jobs" className="pt-4">
          <article className="overflow-hidden rounded-2xl border border-border bg-card">
            <header className="border-b border-border px-5 py-4">
              <h2 className="text-base font-semibold tracking-[-0.03em]">Opening text diff</h2>
              <p className="mt-1 text-sm text-muted-foreground">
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
        <TabsContent value="summary" className="pt-4">
          <article className="overflow-hidden rounded-2xl border border-border bg-card">
            <header className="border-b border-border px-5 py-4">
              <h2 className="text-base font-semibold tracking-[-0.03em]">Fit summary diff</h2>
              <p className="mt-1 text-sm text-muted-foreground">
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
        <TabsContent value="keywords" className="grid gap-4 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-muted-foreground">
              Keyword columns split terms that belong to one opening or to both.
            </p>
            <Popover>
              <PopoverTrigger asChild>
                <Button type="button" variant="outline" className="h-9">
                  How to read this
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-80">
                <p className="font-medium">Keyword diff</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Left only is unique to the left opening. Shared appears in both results.
                  Right only is unique to the right opening. The same split is used for
                  present keywords, missing keywords, strengths, and gaps.
                </p>
              </PopoverContent>
            </Popover>
          </div>
          <div>
            <h2 className="text-base font-semibold tracking-[-0.03em]">Already on the resume</h2>
            <div className="mt-3 grid gap-4 lg:grid-cols-3">
              <KeywordColumn title="Left only" items={present.onlyLeft} empty="Nothing unique on the left." tone="left" />
              <KeywordColumn title="Shared" items={present.shared} empty="No shared present keywords." tone="shared" />
              <KeywordColumn title="Right only" items={present.onlyRight} empty="Nothing unique on the right." tone="right" />
            </div>
          </div>
          <div>
            <h2 className="text-base font-semibold tracking-[-0.03em]">Missing from the resume</h2>
            <div className="mt-3 grid gap-4 lg:grid-cols-3">
              <KeywordColumn title="Left only" items={missing.onlyLeft} empty="The left opening has no unique gaps." tone="left" />
              <KeywordColumn title="Shared" items={missing.shared} empty="No shared missing keywords." tone="shared" />
              <KeywordColumn title="Right only" items={missing.onlyRight} empty="The right opening has no unique gaps." tone="right" />
            </div>
          </div>
        </TabsContent>
        <TabsContent value="resume" className="pt-4">
          <article className="overflow-hidden rounded-2xl border border-border bg-card">
            <header className="border-b border-border px-5 py-4">
              <h2 className="text-base font-semibold tracking-[-0.03em]">Resume snapshot diff</h2>
              <p className="mt-1 text-sm text-muted-foreground">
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

      <Accordion type="multiple" defaultValue={["strengths", "gaps"]} className="rounded-2xl border border-border bg-card px-5">
        <AccordionItem value="strengths">
          <AccordionTrigger>Strengths compared</AccordionTrigger>
          <AccordionContent>
            <div className="grid gap-4 pb-3 lg:grid-cols-3">
              <KeywordColumn title="Left only" items={strengths.onlyLeft} empty="No unique left strengths." tone="left" />
              <KeywordColumn title="Shared" items={strengths.shared} empty="No shared strengths." tone="shared" />
              <KeywordColumn title="Right only" items={strengths.onlyRight} empty="No unique right strengths." tone="right" />
            </div>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="gaps">
          <AccordionTrigger>Gaps compared</AccordionTrigger>
          <AccordionContent>
            <div className="grid gap-4 pb-3 lg:grid-cols-3">
              <KeywordColumn title="Left only" items={gaps.onlyLeft} empty="No unique left gaps." tone="left" />
              <KeywordColumn title="Shared" items={gaps.shared} empty="No shared gaps." tone="shared" />
              <KeywordColumn title="Right only" items={gaps.onlyRight} empty="No unique right gaps." tone="right" />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="grid gap-4 xl:grid-cols-2">
        {[left, right].map((analysis) => (
          <article key={analysis.id} className="grid gap-4 rounded-2xl border border-border bg-card p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                {analysis.company || "Opening"} · {applicationStatusLabel(analysis.status)}
              </p>
              <h2 className="mt-2 text-2xl tracking-[-0.04em]">{openingTitle(analysis)}</h2>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">{analysis.result.headline}</p>
            <p className="text-sm">
              {analysis.score} · {verdictLabel(analysis.verdict)}
            </p>
            <Button asChild variant="outline" className="h-10 w-fit">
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
