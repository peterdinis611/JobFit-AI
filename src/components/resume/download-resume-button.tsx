"use client";

import { Button } from "@/components/ui/button";

export function DownloadResumeButton({
  filename,
  text,
}: {
  filename: string;
  text: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      className="h-10"
      onClick={() => {
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const base = filename.replace(/\.[^.]+$/, "") || "resume";
        link.href = url;
        link.download = `${base}.txt`;
        link.click();
        URL.revokeObjectURL(url);
      }}
    >
      Download text
    </Button>
  );
}
