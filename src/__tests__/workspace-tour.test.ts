import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ANALYSES_TOUR_KEY,
  ANALYSIS_TOUR_KEY,
  COMPARE_TOUR_KEY,
  LANDING_TOUR_KEY,
  ONBOARDING_TOUR_KEY,
  RESUME_TOUR_KEY,
  SETTINGS_TOUR_KEY,
  WORKSPACE_TOUR_KEY,
  WORKSPACE_TOUR_PENDING_KEY,
  analysesTourSteps,
  analysisTourSteps,
  compareTourSteps,
  consumeTourPending,
  dashboardTourSteps,
  fullTourChapterForPath,
  fullTourChapters,
  hasCompletedTour,
  hasTourPending,
  landingTourSteps,
  markFullTourChapter,
  markTourComplete,
  markTourPending,
  onboardingTourSteps,
  readFullTourChapter,
  resumeTourSteps,
  settingsTourSteps,
  tourSpecForPath,
  visibleTourSteps,
  type TourStore,
} from "@/lib/workspace-tour";

function memoryStore(initial: Record<string, string> = {}): TourStore {
  const data = { ...initial };
  return {
    getItem(key) {
      return data[key] ?? null;
    },
    setItem(key, value) {
      data[key] = value;
    },
    removeItem(key) {
      delete data[key];
    },
  };
}

const allStepLists = [
  landingTourSteps,
  dashboardTourSteps,
  resumeTourSteps,
  analysesTourSteps,
  analysisTourSteps,
  compareTourSteps,
  settingsTourSteps,
  onboardingTourSteps,
];

describe("workspace tour storage", () => {
  it("starts incomplete and remembers a finished tour", () => {
    const store = memoryStore();
    assert.equal(hasCompletedTour(WORKSPACE_TOUR_KEY, store), false);
    markTourComplete(WORKSPACE_TOUR_KEY, store);
    assert.equal(hasCompletedTour(WORKSPACE_TOUR_KEY, store), true);
    assert.equal(hasCompletedTour(ONBOARDING_TOUR_KEY, store), false);
    assert.equal(hasCompletedTour(LANDING_TOUR_KEY, store), false);
  });

  it("consumes a pending replay once", () => {
    const store = memoryStore();
    assert.equal(consumeTourPending(store), false);
    markTourPending(store);
    assert.equal(store.getItem(WORKSPACE_TOUR_PENDING_KEY), "1");
    assert.equal(hasTourPending(store), true);
    assert.equal(consumeTourPending(store), true);
    assert.equal(hasTourPending(store), false);
    assert.equal(consumeTourPending(store), false);
  });
});

describe("workspace tour steps", () => {
  it("keeps unique ids and at least one highlighted target", () => {
    for (const steps of allStepLists) {
      const ids = steps.map((step) => step.id);
      assert.equal(new Set(ids).size, ids.length);
      assert.equal(steps.some((step) => Boolean(step.element)), true);
      assert.equal(steps.every((step) => step.title && step.description), true);
    }
  });

  it("drops steps whose targets are hidden", () => {
    const visible = visibleTourSteps(dashboardTourSteps, (selector) => selector.includes("job"));
    assert.deepEqual(
      visible.map((step) => step.id),
      ["welcome", "job", "job-link", "next-pages"],
    );
  });

  it("maps each workspace path to a thorough tour", () => {
    assert.equal(tourSpecForPath("/dashboard")?.key, WORKSPACE_TOUR_KEY);
    assert.equal(tourSpecForPath("/resume")?.key, RESUME_TOUR_KEY);
    assert.equal(tourSpecForPath("/analyses")?.key, ANALYSES_TOUR_KEY);
    assert.equal(tourSpecForPath("/analyses/compare")?.key, COMPARE_TOUR_KEY);
    assert.equal(tourSpecForPath("/analyses/abc")?.key, ANALYSIS_TOUR_KEY);
    assert.equal(tourSpecForPath("/settings")?.key, SETTINGS_TOUR_KEY);
    assert.equal(tourSpecForPath("/sign-in"), null);
    assert.equal(fullTourChapterForPath("/resume")?.nextChapter, "analyses");
    assert.equal(fullTourChapters.at(-1)?.nextPath, "/dashboard");
  });

  it("remembers the full-tour chapter", () => {
    const store = memoryStore();
    assert.equal(readFullTourChapter(store), null);
    markFullTourChapter("resume", store);
    assert.equal(readFullTourChapter(store), "resume");
  });
});
