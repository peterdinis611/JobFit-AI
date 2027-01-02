import { beforeEach, describe, expect, it, vi } from "vitest";
import { emptyJobSearchProfile } from "@/lib/onboarding/profile";

const { getUserMock, getProfileMock, isSupabaseConfiguredMock } = vi.hoisted(() => ({
  getUserMock: vi.fn(),
  getProfileMock: vi.fn(),
  isSupabaseConfiguredMock: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getUser: getUserMock,
}));

vi.mock("@/server/db/queries", () => ({
  getProfile: getProfileMock,
}));

vi.mock("@/lib/supabase/keys", () => ({
  isSupabaseConfigured: isSupabaseConfiguredMock,
}));

const { landingCtas, postAuthPath, signedOutLandingCtas } = await import("@/lib/post-auth");

describe("post-auth routing", () => {
  beforeEach(() => {
    getUserMock.mockReset();
    getProfileMock.mockReset();
    isSupabaseConfiguredMock.mockReset();
  });

  it("sends an unfinished search brief to onboarding", async () => {
    getProfileMock.mockResolvedValue({ onboarding: emptyJobSearchProfile() });
    await expect(postAuthPath("user")).resolves.toBe("/onboarding");
  });

  it("sends a finished or skipped brief to the dashboard", async () => {
    getProfileMock.mockResolvedValue({
      onboarding: { ...emptyJobSearchProfile(), skipped: true },
    });
    await expect(postAuthPath("user")).resolves.toBe("/dashboard");

    getProfileMock.mockResolvedValue({
      onboarding: {
        ...emptyJobSearchProfile(),
        completedAt: "2027-01-02T12:00:00.000Z",
      },
    });
    await expect(postAuthPath("user")).resolves.toBe("/dashboard");
  });

  it("keeps landing calls signed out when auth is unavailable", async () => {
    isSupabaseConfiguredMock.mockReturnValue(false);
    await expect(landingCtas()).resolves.toEqual(signedOutLandingCtas);

    isSupabaseConfiguredMock.mockReturnValue(true);
    getUserMock.mockResolvedValue(null);
    await expect(landingCtas()).resolves.toEqual(signedOutLandingCtas);
  });

  it("labels the signed-in landing action from onboarding state", async () => {
    isSupabaseConfiguredMock.mockReturnValue(true);
    getUserMock.mockResolvedValue({ id: "user" });
    getProfileMock.mockResolvedValue({ onboarding: emptyJobSearchProfile() });
    await expect(landingCtas()).resolves.toEqual({
      startHref: "/onboarding",
      accountHref: "/onboarding",
      accountLabel: "Continue",
    });
  });
});
