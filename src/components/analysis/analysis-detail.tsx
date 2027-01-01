"use client";

import { Activity, useState } from "react";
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

export function AnalysisOverview({ result }: { result: MatchResult }) {
  const improvements = resultImprovements(result);
  const keepAsIs = resultKeepAsIs(result);

  return (
    <div className="grid gap-4">
      <section className="grid overflow-hidden rounded-2xl border border-border bg-card lg:grid-cols-[1.15fr_0.85fr]">
        <div className="border-b border-border p-5 lg:border-r lg:border-b-0">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Improve
          </p>
          <h2 className="mt-2 text-xl font-medium tracking-[-0.03em]">
            Highest-impact changes
          </h2>
          <ol className="mt-4 grid list-decimal gap-3 pl-5 text-sm leading-relaxed">
            {improvements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>
        <div className="bg-primary/[0.04] p-5">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Keep
          </p>
          <h2 className="mt-2 text-xl font-medium tracking-[-0.03em]">
            Do not weaken these parts
          </h2>
          <ul className="mt-4 grid gap-3 text-sm leading-relaxed">
            {keepAsIs.map((item) => (
              <li key={item} className="border-l-2 border-primary/40 pl-3">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>What fits</CardTitle>
            <CardDescription>Strengths against this opening.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-2.5 text-sm leading-relaxed">
              {result.strengths.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--fit)]"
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
              <p className="text-sm text-muted-foreground">No material gap stood out.</p>
            ) : (
              <ul className="grid gap-3 text-sm leading-relaxed">
                {result.gaps.map((gap) => (
                  <li key={gap.skill} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive"
                    />
                    <span>
                      <strong className="font-medium">{gap.skill}.</strong> {gap.why}{" "}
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
        <div className="pt-4">
          <Card>
            <CardHeader className="flex-row items-center justify-between gap-3">
              <CardTitle>How to move the resume closer</CardTitle>
              <CopyButton
                text={result.cvFixes.map((item, index) => `${index + 1}. ${item}`).join("\n")}
                label="Copy fixes"
              />
            </CardHeader>
            <CardContent>
              <ol className="grid list-decimal gap-3 pl-5 text-sm">
                {result.cvFixes.map((item) => (
                  <li key={item} className="grid gap-2">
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
        <div className="pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Cover letter</CardTitle>
            </CardHeader>
            <CardContent>
              {analysisId ? (
                <CoverLetterForm analysisId={analysisId} coverLetter={result.coverLetter} />
              ) : (
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{result.coverLetter}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </Activity>
      <Activity mode={tab === "keywords" ? "visible" : "hidden"} name="keywords">
        <div className="grid gap-4 pt-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Already on the resume</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {result.keywordsPresent.map((word) => (
                <Badge
                  key={word}
                  variant="outline"
                  className="border-[color-mix(in_srgb,var(--fit)_30%,var(--border))] bg-[color-mix(in_srgb,var(--fit)_12%,var(--card))] text-[var(--fit)]"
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
            <CardContent className="flex flex-wrap gap-2">
              {result.keywordsMissing.map((word) => (
                <Badge
                  key={word}
                  variant="outline"
                  className="border-[color-mix(in_srgb,var(--destructive)_28%,var(--border))] bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] text-destructive"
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
