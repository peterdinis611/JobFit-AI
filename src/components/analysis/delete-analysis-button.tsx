"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import * as stylex from "@stylexjs/stylex";
import { toast } from "@/lib/toast";
import { deleteAnalysisAction } from "@/server/actions/match";
import { SubmitButton } from "@/components/forms/submit-button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";
import { localizeMessage } from "@/lib/i18n/messages";
import { currentDictionary, useI18n } from "@/lib/i18n/provider";
import { styles } from "@/styles/components/analysis/delete-analysis-button.stylex";

const initialState: FormActionState = {};

export function DeleteAnalysisButton({
  id,
  redirectTo,
  onDeleted,
  quiet = false,
}: {
  id: string;
  redirectTo?: string;
  onDeleted?: () => void;
  quiet?: boolean;
}) {
  const router = useRouter();
  const { dict } = useI18n();
  const [, formAction] = useActionState(
    guardFormAction(async () => {
      onDeleted?.();
      const result = await deleteAnalysisAction({ id });
      const state = toFormActionState(result);
      const dict = currentDictionary();
      if (state.data?.ok) {
        toast.success(dict.analyses.deleted);
        if (redirectTo) router.push(redirectTo);
        else router.refresh();
      }
      if (state.serverError) toast.error(localizeMessage(dict, state.serverError));
      return state;
    }),
    initialState,
  );

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant={quiet ? "ghost" : "destructive"}
          xstyle={quiet ? styles.quiet : styles.tall}
        >
          {dict.common.delete}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{dict.extra.deleteTitle}</AlertDialogTitle>
          <AlertDialogDescription>
            {dict.extra.deleteCopy}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{dict.extra.cancelKeep}</AlertDialogCancel>
          <form action={formAction}>
            <SubmitButton
              idle={dict.common.delete}
              pendingLabel={dict.analyses.deleting}
              variant="destructive"
              className={stylex.props(styles.tall).className}
            />
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
