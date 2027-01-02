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

const {
  isFirstAccountConfirm,
  landingCtas,
  postSignUpPath,
  signInReturnPath,
  signedInHomePath,
  signedOutLandingCtas,
} = await import("@/lib/post-auth");

describe("post-auth routing", () => {
  beforeEach(() => {
    getUserMock.mockReset();
    getProfileMock.mockReset();
    isSupabaseConfiguredMock.mockReset();
  });

  it("sends a new unfinished account to onboarding", async () => {
    getProfileMock.mockResolvedValue({ onboarding: emptyJobSearchProfile() });
    await expect(postSignUpPath("user")).resolves.toBe("/onboarding");
  });

  it("sends a finished or skipped new account to the dashboard", async () => {
    getProfileMock.mockResolvedValue({
      onboarding: { ...emptyJobSearchProfile(), skipped: true },
    });
    await expect(postSignUpPath("user")).resolves.toBe("/dashboard");

    getProfileMock.mockResolvedValue({
      onboarding: {
        ...emptyJobSearchProfile(),
        completedAt: "2027-01-02T12:00:00.000Z",
      },
    });
    await expect(postSignUpPath("user")).resolves.toBe("/dashboard");
  });

  it("keeps a returning sign-in off onboarding", () => {
    expect(signInReturnPath(undefined)).toBe("/dashboard");
    expect(signInReturnPath("/onboarding")).toBe("/dashboard");
    expect(signInReturnPath("/onboarding?step=jobs")).toBe("/dashboard");
    expect(signInReturnPath("/resume")).toBe("/resume");
  });

  it("treats signup confirmation as the first account visit", () => {
    expect(isFirstAccountConfirm("signup")).toBe(true);
    expect(isFirstAccountConfirm("email")).toBe(true);
    expect(isFirstAccountConfirm("magiclink")).toBe(false);
    expect(isFirstAccountConfirm("recovery")).toBe(false);
  });

  it("keeps landing calls signed out when auth is unavailable", async () => {
    isSupabaseConfiguredMock.mockReturnValue(false);
    await expect(landingCtas()).resolves.toEqual(signedOutLandingCtas);

    isSupabaseConfiguredMock.mockReturnValue(true);
    getUserMock.mockResolvedValue(null);
    await expect(landingCtas()).resolves.toEqual(signedOutLandingCtas);
  });

  it("sends a signed-in landing visit to the dashboard", async () => {
    isSupabaseConfiguredMock.mockReturnValue(true);
    getUserMock.mockResolvedValue({ id: "user" });
    await expect(landingCtas()).resolves.toEqual({
      startHref: signedInHomePath,
      accountHref: signedInHomePath,
      accountLabel: "Dashboard",
    });
  });
});
