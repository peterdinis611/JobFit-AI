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

const styles = stylex.create({
  tall: {
    height: "2.5rem",
  },
});

const initialState: FormActionState = {};

export function DeleteAnalysisButton({
  id,
  redirectTo,
  onDeleted,
}: {
  id: string;
  redirectTo?: string;
  onDeleted?: () => void;
}) {
  const router = useRouter();
  const [, formAction] = useActionState(
    guardFormAction(async () => {
      onDeleted?.();
      const result = await deleteAnalysisAction({ id });
      const state = toFormActionState(result);
      if (state.data?.ok) {
        toast.success("Analysis deleted.");
        if (redirectTo) router.push(redirectTo);
        else router.refresh();
      }
      if (state.serverError) toast.error(state.serverError);
      return state;
    }),
    initialState,
  );

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive" xstyle={styles.tall}>
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this analysis?</AlertDialogTitle>
          <AlertDialogDescription>
            The score, saved resume copy, job text, and cover letter for this opening will be removed
            from your workspace.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep</AlertDialogCancel>
          <form action={formAction}>
            <SubmitButton
              idle="Delete"
              pendingLabel="Deleting…"
              variant="destructive"
              className={stylex.props(styles.tall).className}
            />
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
