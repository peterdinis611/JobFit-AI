"use client";

import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect } from "react";
import { Toaster } from "sileo";
import { consumeQueuedToast } from "@/lib/toast";

export function ThemeSileo() {
  const { resolvedTheme } = useTheme();
  const pathname = usePathname();
  const dark = resolvedTheme === "dark";

  useEffect(() => {
    void pathname;
    consumeQueuedToast();
  }, [pathname]);

  return (
    <Toaster
      key={dark ? "dark" : "light"}
      position="top-center"
      offset={20}
      options={{
        fill: dark ? "#25221d" : "#fcfaf5",
        roundness: 16,
        duration: 6800,
        autopilot: { expand: 120, collapse: 4600 },
      }}
    />
  );
}
