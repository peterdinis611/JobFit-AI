"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import * as stylex from "@stylexjs/stylex";
import { regenerateCoverLetterAction } from "@/server/actions/match";
import { CopyButton } from "@/components/analysis/copy-button";
import { FormSelect } from "@/components/forms/form-select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  coverLanguages,
  coverLengths,
  coverTones,
  type CoverLanguage,
  type CoverLength,
  type CoverTone,
} from "@/lib/cover-letter";
import { coverLanguageCopy, coverLengthCopy, coverToneCopy } from "@/lib/i18n/labels";
import { localizeMessage } from "@/lib/i18n/messages";
import { useI18n } from "@/lib/i18n/provider";
import { toast } from "@/lib/toast";

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  fields: {
    display: "grid",
    gap: "0.75rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "repeat(3, minmax(0, 1fr))",
    },
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  rewrite: {
    height: "2.5rem",
  },
  letter: {
    whiteSpace: "pre-wrap",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
});

export function CoverLetterForm({
  analysisId,
  coverLetter,
}: {
  analysisId: string;
  coverLetter: string;
}) {
  const router = useRouter();
  const { dict } = useI18n();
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
        toast.error(localizeMessage(dict, result?.serverError ?? dict.analyses.rewriteFailed));
        return;
      }
      setLetter(result.data.coverLetter);
      toast.success(dict.analyses.letterUpdated);
      router.refresh();
    });
  }

  return (
    <div {...stylex.props(styles.stack)}>
      <div {...stylex.props(styles.fields)}>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={toneId}>{dict.extra.tone}</Label>
          <FormSelect
            id={toneId}
            name="tone"
            defaultValue={tone}
            onValueChange={(value) => setTone(value as CoverTone)}
            disabled={pending}
            options={coverTones.map((value) => ({ value, label: coverToneCopy(dict, value) }))}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={lengthId}>{dict.extra.length}</Label>
          <FormSelect
            id={lengthId}
            name="length"
            defaultValue={length}
            onValueChange={(value) => setLength(value as CoverLength)}
            disabled={pending}
            options={coverLengths.map((value) => ({ value, label: coverLengthCopy(dict, value) }))}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={languageId}>{dict.extra.language}</Label>
          <FormSelect
            id={languageId}
            name="language"
            defaultValue={language}
            onValueChange={(value) => setLanguage(value as CoverLanguage)}
            disabled={pending}
            options={coverLanguages.map((value) => ({
              value,
              label: coverLanguageCopy(dict, value),
            }))}
          />
        </div>
      </div>
      <div {...stylex.props(styles.actions)}>
        <Button type="button" xstyle={styles.rewrite} disabled={pending} onClick={rewrite}>
          {pending ? dict.analyses.rewriting : dict.analyses.rewrite}
        </Button>
        <CopyButton text={letter} label={dict.analyses.copyLetter} />
      </div>
      <p {...stylex.props(styles.letter)}>{letter}</p>
    </div>
  );
}
