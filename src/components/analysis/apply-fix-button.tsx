"use client";

import { useActionState, useState, useTransition } from "react";
import * as stylex from "@stylexjs/stylex";
import { applyResumeFixAction, previewResumeFixAction } from "@/server/actions/match";
import { TextDiffView } from "@/components/diff/text-diff-view";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";
import { localizeMessage } from "@/lib/i18n/messages";
import { currentDictionary, useI18n } from "@/lib/i18n/provider";
import { toast } from "@/lib/toast";

const styles = stylex.create({
  previewBtn: {
    height: "2.25rem",
  },
  dialog: {
    maxHeight: "90vh",
    overflow: "hidden",
    maxWidth: {
      default: "calc(100% - 2rem)",
      "@media (min-width: 640px)": "64rem",
    },
  },
  checkRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: "0.5rem",
    fontSize: "0.875rem",
  },
  check: {
    marginTop: "0.25rem",
  },
  submit: {
    height: "2.5rem",
  },
});

const initialState: FormActionState = {};

async function applyAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await applyResumeFixAction({
    analysisId: String(formData.get("analysisId") ?? ""),
    fix: String(formData.get("fix") ?? ""),
    asNew: String(formData.get("asNew") ?? "") === "true",
  });
  const state = { ...toFormActionState(result), attempt: (_prev.attempt ?? 0) + 1 };
  if (state.serverError) toast.error(localizeMessage(currentDictionary(), state.serverError));
  return state;
}

export function ApplyFixButton({
  analysisId,
  fix,
}: {
  analysisId: string;
  fix: string;
}) {
  const { dict } = useI18n();
  const [, formAction] = useActionState(guardFormAction(applyAction), initialState);
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<{ currentText: string; nextText: string } | null>(null);
  const [asNew, setAsNew] = useState(true);
  const [loading, startPreview] = useTransition();

  function openPreview() {
    startPreview(async () => {
      const result = await previewResumeFixAction({ analysisId, fix });
      if (result?.serverError || !result?.data) {
        toast.error(localizeMessage(dict, result?.serverError ?? dict.analyses.previewFailed));
        return;
      }
      setPreview({
        currentText: result.data.currentText,
        nextText: result.data.nextText,
      });
      setOpen(true);
    });
  }

  return (
    <>
      <Button type="button" variant="outline" xstyle={styles.previewBtn} disabled={loading} onClick={openPreview}>
        {loading ? dict.analyses.preparing : dict.analyses.previewFix}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent xstyle={styles.dialog}>
          <DialogHeader>
            <DialogTitle>{dict.extra.previewTitle}</DialogTitle>
            <DialogDescription>
              {dict.extra.previewCopy}
            </DialogDescription>
          </DialogHeader>
          {preview ? (
            <TextDiffView
              leftLabel={dict.analyses.currentResume}
              rightLabel={dict.analyses.afterFix}
              leftText={preview.currentText}
              rightText={preview.nextText}
            />
          ) : null}
          <label {...stylex.props(styles.checkRow)}>
            <input
              type="checkbox"
              {...stylex.props(styles.check)}
              checked={asNew}
              onChange={(event) => setAsNew(event.target.checked)}
            />
            <span>{dict.extra.saveNewResume}</span>
          </label>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {dict.extra.applyCancel}
            </Button>
            <form action={formAction}>
              <input type="hidden" name="analysisId" value={analysisId} />
              <input type="hidden" name="fix" value={fix} />
              <input type="hidden" name="asNew" value={asNew ? "true" : "false"} />
              <SubmitButton
                idle={asNew ? dict.analyses.saveNewVersion : dict.analyses.applyFix}
                pendingLabel={dict.analyses.applying}
                className={stylex.props(styles.submit).className}
              />
            </form>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
