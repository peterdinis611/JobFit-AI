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

const styles = stylex.create({
  tall: {
    height: "2.5rem",
  },
});

const initialState: FormActionState = {};

export function DeleteResumeButton({ resumeId }: { resumeId: string }) {
  const router = useRouter();
  const [, formAction] = useActionState(
    guardFormAction(async () => {
      const result = await deleteResumeAction({ resumeId });
      const state = toFormActionState(result);
      if (state.data?.ok) {
        toast.success("Resume removed. Upload your own PDF when you are ready.");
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
        <Button type="button" variant="destructive" xstyle={styles.tall}>
          Remove resume
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove this resume?</AlertDialogTitle>
          <AlertDialogDescription>
            The saved PDF, extracted text, and earlier versions of this resume will be deleted.
            You can upload your own resume after that.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep</AlertDialogCancel>
          <form action={formAction}>
            <SubmitButton
              idle="Remove resume"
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
