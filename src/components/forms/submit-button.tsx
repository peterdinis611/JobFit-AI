"use client";

import type { ComponentProps, ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function SubmitButton({
  idle,
  pendingLabel,
  disabled,
  className,
  variant,
}: {
  idle: ReactNode;
  pendingLabel: string;
  disabled?: boolean;
  className?: string;
  variant?: ComponentProps<typeof Button>["variant"];
}) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant={variant}
      disabled={disabled || pending}
      className={className}
    >
      {pending ? <Spinner /> : null}
      {pending ? pendingLabel : idle}
    </Button>
  );
}
