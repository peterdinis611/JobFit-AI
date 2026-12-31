"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function ReloadButton({
  label = "Retry request",
  href,
}: {
  label?: string;
  href?: string;
}) {
  const [pending, setPending] = useState(false);

  return (
    <Button
      type="button"
      className="h-11"
      disabled={pending}
      onClick={() => {
        setPending(true);
        if (href) {
          window.location.assign(href);
          return;
        }
        window.location.reload();
      }}
    >
      {pending ? <Spinner /> : null}
      {pending ? "Retrying…" : label}
    </Button>
  );
}
