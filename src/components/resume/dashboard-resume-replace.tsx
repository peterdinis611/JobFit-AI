"use client";

import { useState } from "react";
import { usePdfDropIncoming } from "@/components/forms/pdf-drop-scope";
import { ResumeForm } from "@/components/forms/resume-form";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function DashboardResumeReplace({
  filename,
  resumeId,
}: {
  filename?: string;
  resumeId?: string;
}) {
  const [open, setOpen] = useState(false);
  usePdfDropIncoming(() => setOpen(true));

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="grid gap-3">
      <CollapsibleTrigger asChild>
        <Button type="button" variant="outline" className="h-10 w-fit">
          {open ? "Hide replace form" : "Replace this PDF"}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent forceMount className="data-[state=closed]:hidden">
        <ResumeForm
          filename={filename}
          resumeId={resumeId}
          dropLabel="Drop a PDF to replace the saved resume"
        />
      </CollapsibleContent>
    </Collapsible>
  );
}
