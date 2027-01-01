"use client";

import { useEffect, useRef } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { toast } from "@/lib/toast";

const BOOT_TOAST_ID = "workspace-boot";

export function WorkspaceBootFeedback() {
  const { dict } = useI18n();
  const toastId = useRef<string | null>(null);

  useEffect(() => {
    const show = window.setTimeout(() => {
      toastId.current = toast.loading(
        dict.loading.workspace,
        dict.loading.workspaceDetail,
        BOOT_TOAST_ID,
      );
    }, 180);
    const slow = window.setTimeout(() => {
      if (toastId.current) toast.dismiss(toastId.current);
      toastId.current = toast.loading(
        dict.loading.workspaceSlow,
        dict.loading.slow,
        BOOT_TOAST_ID,
      );
    }, 3200);

    return () => {
      window.clearTimeout(show);
      window.clearTimeout(slow);
      if (toastId.current) {
        toast.dismiss(toastId.current);
        toastId.current = null;
      }
    };
  }, [dict]);

  return null;
}
