"use client";

import { useEffect, useState } from "react";
import { ProgressStatus } from "@/components/app/progress-status";
import { useI18n } from "@/lib/i18n/provider";

export function WorkspaceBootFeedback() {
  const { dict } = useI18n();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 3200);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <ProgressStatus
      title={slow ? dict.loading.workspaceSlow : dict.loading.workspace}
      detail={slow ? dict.loading.slow : dict.loading.workspaceDetail}
    />
  );
}
