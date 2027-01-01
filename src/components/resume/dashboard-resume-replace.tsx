"use client";

import { useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { usePdfDropIncoming } from "@/components/forms/pdf-drop-scope";
import { ResumeForm } from "@/components/forms/resume-form";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useI18n } from "@/lib/i18n/provider";

const styles = stylex.create({
  root: {
    display: "grid",
    gap: "0.75rem",
  },
  trigger: {
    height: "2.5rem",
    width: "fit-content",
  },
  closed: {
    display: {
      default: null,
      ':is([data-state="closed"])': "none",
    },
  },
});

export function DashboardResumeReplace({
  filename,
  resumeId,
}: {
  filename?: string;
  resumeId?: string;
}) {
  const { dict } = useI18n();
  const [open, setOpen] = useState(false);
  usePdfDropIncoming(() => setOpen(true));

  return (
    <Collapsible open={open} onOpenChange={setOpen} {...stylex.props(styles.root)}>
      <CollapsibleTrigger asChild>
        <Button type="button" variant="outline" xstyle={styles.trigger}>
          {open ? dict.resume.hideReplace : dict.resume.replacePdf}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent forceMount {...stylex.props(styles.closed)}>
        <ResumeForm
          filename={filename}
          resumeId={resumeId}
          dropLabel={dict.extra.replaceSaved}
        />
      </CollapsibleContent>
    </Collapsible>
  );
}
