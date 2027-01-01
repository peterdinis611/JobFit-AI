"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import * as stylex from "@stylexjs/stylex";
import { toast } from "@/lib/toast";
import { clearAnalysisSourcesAction } from "@/server/actions/match";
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

export function ClearAnalysisSourcesButton({ id }: { id: string }) {
  const router = useRouter();
  const [, formAction] = useActionState(
    guardFormAction(async () => {
      const result = await clearAnalysisSourcesAction({ id });
      const state = toFormActionState(result);
      if (state.data?.ok) {
        toast.success("Saved resume and job text removed.");
        router.refresh();
      }
      if (state.serverError) toast.error(state.serverError);
      return state;
    }),
    initialState,
  );

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline" xstyle={styles.tall}>
          Remove saved texts
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove the saved texts?</AlertDialogTitle>
          <AlertDialogDescription>
            The resume copy and job opening stored with this analysis will be deleted. The score and
            notes stay.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep</AlertDialogCancel>
          <form action={formAction}>
            <SubmitButton
              idle="Remove texts"
              pendingLabel="Removing…"
              variant="destructive"
              className={stylex.props(styles.tall).className}
            />
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
