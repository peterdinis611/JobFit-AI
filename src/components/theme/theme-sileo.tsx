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
    consumeQueuedToast();
  }, [pathname]);

  return (
    <Toaster
      position="top-center"
      offset={18}
      options={{
        fill: dark ? "#f4efe6" : "#fcfaf5",
        roundness: 16,
      }}
    />
  );
}
