"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { regenerateCoverLetterAction } from "@/server/actions/match";
import { CopyButton } from "@/components/analysis/copy-button";
import { FormSelect } from "@/components/forms/form-select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  coverLanguageLabel,
  coverLanguages,
  coverLengthLabel,
  coverLengths,
  coverToneLabel,
  coverTones,
  type CoverLanguage,
  type CoverLength,
  type CoverTone,
} from "@/lib/cover-letter";
import { toast } from "@/lib/toast";

export function CoverLetterForm({
  analysisId,
  coverLetter,
}: {
  analysisId: string;
  coverLetter: string;
}) {
  const router = useRouter();
  const toneId = useId();
  const lengthId = useId();
  const languageId = useId();
  const [tone, setTone] = useState<CoverTone>("direct");
  const [length, setLength] = useState<CoverLength>("standard");
  const [language, setLanguage] = useState<CoverLanguage>("auto");
  const [letter, setLetter] = useState(coverLetter);
  const [pending, start] = useTransition();

  function rewrite() {
    start(async () => {
      const result = await regenerateCoverLetterAction({
        id: analysisId,
        tone,
        length,
        language,
      });
      if (result?.serverError || !result?.data?.coverLetter) {
        toast.error(result?.serverError ?? "The cover letter could not be rewritten.");
        return;
      }
      setLetter(result.data.coverLetter);
      toast.success("Cover letter updated.");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="grid gap-2">
          <Label htmlFor={toneId}>Tone</Label>
          <FormSelect
            id={toneId}
            name="tone"
            defaultValue={tone}
            onValueChange={(value) => setTone(value as CoverTone)}
            disabled={pending}
            options={coverTones.map((value) => ({ value, label: coverToneLabel(value) }))}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={lengthId}>Length</Label>
          <FormSelect
            id={lengthId}
            name="length"
            defaultValue={length}
            onValueChange={(value) => setLength(value as CoverLength)}
            disabled={pending}
            options={coverLengths.map((value) => ({ value, label: coverLengthLabel(value) }))}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={languageId}>Language</Label>
          <FormSelect
            id={languageId}
            name="language"
            defaultValue={language}
            onValueChange={(value) => setLanguage(value as CoverLanguage)}
            disabled={pending}
            options={coverLanguages.map((value) => ({
              value,
              label: coverLanguageLabel(value),
            }))}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" className="h-10" disabled={pending} onClick={rewrite}>
          {pending ? "Rewriting…" : "Rewrite letter"}
        </Button>
        <CopyButton text={letter} label="Copy letter" />
      </div>
      <p className="whitespace-pre-wrap text-sm leading-relaxed">{letter}</p>
    </div>
  );
}
