"use client";

import type { ReactNode } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { ConnectionWatch } from "@/components/app/connection-watch";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <HotkeysProvider>
      <DndProvider backend={HTML5Backend}>
        {children}
        <ConnectionWatch />
      </DndProvider>
    </HotkeysProvider>
  );
}
