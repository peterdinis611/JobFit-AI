"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import * as stylex from "@stylexjs/stylex";
import { toast } from "@/lib/toast";
import { deleteResumeAction } from "@/server/actions/match";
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
import { styles } from "@/styles/components/resume/delete-resume-button.stylex";

const initialState: FormActionState = {};

export function DeleteResumeButton({ resumeId }: { resumeId: string }) {
  const router = useRouter();
  const { dict } = useI18n();
  const [, formAction] = useActionState(
    guardFormAction(async () => {
      const result = await deleteResumeAction({ resumeId });
      const state = toFormActionState(result);
      const dict = currentDictionary();
      if (state.data?.ok) {
        toast.success(dict.resume.removed);
        router.refresh();
      }
      if (state.serverError) toast.error(localizeMessage(dict, state.serverError));
      return state;
    }),
    initialState,
  );

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive" xstyle={styles.tall}>
          {dict.resume.remove}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{dict.extra.removeTitle}</AlertDialogTitle>
          <AlertDialogDescription>
            {dict.extra.removeCopy}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{dict.extra.keep}</AlertDialogCancel>
          <form action={formAction}>
            <SubmitButton
              idle={dict.resume.remove}
              pendingLabel={dict.resume.removing}
              variant="destructive"
              className={stylex.props(styles.tall).className}
            />
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
