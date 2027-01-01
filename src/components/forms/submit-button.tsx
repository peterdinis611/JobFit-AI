"use client";

import type { ComponentProps, ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { type XStyle } from "@/lib/sx";

export function SubmitButton({
  idle,
  pendingLabel,
  disabled,
  className,
  xstyle,
  variant,
}: {
  idle: ReactNode;
  pendingLabel: string;
  disabled?: boolean;
  className?: string;
  xstyle?: XStyle;
  variant?: ComponentProps<typeof Button>["variant"];
}) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant={variant}
      disabled={disabled || pending}
      className={className}
      xstyle={xstyle}
    >
      {pending ? <Spinner /> : null}
      {pending ? pendingLabel : idle}
    </Button>
  );
}
