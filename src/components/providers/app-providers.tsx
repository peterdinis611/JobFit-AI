"use client";

import type { ReactNode } from "react";
import { ConnectionWatch } from "@/components/app/connection-watch";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <ConnectionWatch />
    </>
  );
}
