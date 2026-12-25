"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { DriveStep, Driver } from "driver.js";
import {
  ONBOARDING_TOUR_EVENT,
  ONBOARDING_TOUR_KEY,
  WORKSPACE_TOUR_EVENT,
  WORKSPACE_TOUR_KEY,
  consumeTourPending,
  dashboardTourSteps,
  hasCompletedTour,
  hasTourPending,
  markTourComplete,
  markTourPending,
  onboardingTourSteps,
  visibleTourSteps,
  type TourStepDef,
} from "@/lib/workspace-tour";
import { Button } from "@/components/ui/button";
import { Map } from "lucide-react";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function overlayColor() {
  return document.documentElement.classList.contains("dark") ? "#050814" : "#111318";
}

function toDriveSteps(steps: TourStepDef[]): DriveStep[] {
  return steps.map((step) => ({
    element: step.element,
    popover: {
      title: step.title,
      description: step.description,
      side: step.side,
      popoverClass: "jobfit-tour",
    },
  }));
}

async function waitForSelector(selector: string, timeoutMs = 4000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (document.querySelector(selector)) return;
    await new Promise((resolve) => window.setTimeout(resolve, 80));
  }
}

async function startTour(
  steps: TourStepDef[],
  storageKey: string,
  driverRef: { current: Driver | null },
) {
  const visible = visibleTourSteps(steps);
  if (visible.length === 0) return;

  const { driver } = await import("driver.js");
  driverRef.current?.destroy();
  const tour = driver({
    animate: !prefersReducedMotion(),
    duration: 280,
    overlayColor: overlayColor(),
    overlayOpacity: 0.64,
    stagePadding: 10,
    stageRadius: 16,
    smoothScroll: true,
    allowClose: true,
    skipMissingElement: true,
    showProgress: true,
    progressText: "{{current}} of {{total}}",
    nextBtnText: "Next",
    prevBtnText: "Back",
    doneBtnText: "Done",
    popoverClass: "jobfit-tour",
    disableActiveInteraction: true,
    steps: toDriveSteps(visible),
    onDestroyed: (_element, _step, opts) => {
      if (opts.reason && opts.reason !== "api" && opts.reason !== "replaced") {
        markTourComplete(storageKey);
      }
      driverRef.current = null;
    },
  });
  driverRef.current = tour;
  tour.drive();
}

export function WorkspaceTour() {
  const pathname = usePathname();
  const driverRef = useRef<Driver | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function maybeStart(force: boolean) {
      if (pathname !== "/dashboard") return;
      const pending = hasTourPending();
      if (!force && !pending && hasCompletedTour(WORKSPACE_TOUR_KEY)) return;
      await waitForSelector("[data-tour='job']");
      if (cancelled) return;
      if (pending) consumeTourPending();
      await startTour(dashboardTourSteps, WORKSPACE_TOUR_KEY, driverRef);
    }

    function onReplay() {
      void maybeStart(true);
    }

    window.addEventListener(WORKSPACE_TOUR_EVENT, onReplay);
    void maybeStart(false);

    return () => {
      cancelled = true;
      window.removeEventListener(WORKSPACE_TOUR_EVENT, onReplay);
      driverRef.current?.destroy();
      driverRef.current = null;
    };
  }, [pathname]);

  return null;
}

export function OnboardingTour() {
  const driverRef = useRef<Driver | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function maybeStart(force: boolean) {
      if (!force && hasCompletedTour(ONBOARDING_TOUR_KEY)) return;
      await waitForSelector("[data-tour='onboarding-panel']");
      if (cancelled) return;
      await startTour(onboardingTourSteps, ONBOARDING_TOUR_KEY, driverRef);
    }

    function onReplay() {
      void maybeStart(true);
    }

    window.addEventListener(ONBOARDING_TOUR_EVENT, onReplay);
    void maybeStart(false);

    return () => {
      cancelled = true;
      window.removeEventListener(ONBOARDING_TOUR_EVENT, onReplay);
      driverRef.current?.destroy();
      driverRef.current = null;
    };
  }, []);

  return null;
}

export function TourButton({ className }: { className?: string }) {
  const pathname = usePathname();
  const classes = className ?? "h-9 gap-2 px-2 text-muted-foreground";

  if (pathname !== "/dashboard") {
    return (
      <Button asChild variant="ghost" className={classes}>
        <Link
          href="/dashboard"
          prefetch={true}
          aria-label="Replay workspace tour"
          onClick={() => {
            markTourPending();
          }}
          onNavigate={() => {
            markTourPending();
          }}
        >
          <Map />
          <span className="hidden sm:inline">Tour</span>
        </Link>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      className={classes}
      onClick={() => {
        window.dispatchEvent(new Event(WORKSPACE_TOUR_EVENT));
      }}
      aria-label="Replay workspace tour"
    >
      <Map />
      <span className="hidden sm:inline">Tour</span>
    </Button>
  );
}

export function OnboardingTourButton() {
  return (
    <Button
      type="button"
      variant="ghost"
      className="h-10 px-3"
      onClick={() => {
        window.dispatchEvent(new Event(ONBOARDING_TOUR_EVENT));
      }}
    >
      Tour
    </Button>
  );
}
