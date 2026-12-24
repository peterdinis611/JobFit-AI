"use client";

import { Button } from "@/components/ui/button";

export function ReloadButton({
  label = "Retry request",
}: {
  label?: string;
}) {
  return (
    <Button type="button" className="h-11" onClick={() => window.location.reload()}>
      {label}
    </Button>
  );
}
