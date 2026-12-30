import { beforeEach, describe, expect, it, vi } from "vitest";

const { getUserMock, deleteResumeMock } = vi.hoisted(() => ({
  getUserMock: vi.fn(),
  deleteResumeMock: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getUser: getUserMock,
}));

vi.mock("@/lib/cache-tags", () => ({
  refreshProfileCache: vi.fn(),
  refreshAnalysesCache: vi.fn(),
}));

vi.mock("@/lib/workspace", () => ({
  getProfile: vi.fn(),
  getResume: vi.fn(),
  getAnalysis: vi.fn(),
  saveResume: vi.fn(),
  saveAnalysis: vi.fn(),
  setActiveResume: vi.fn(),
  deleteResume: deleteResumeMock,
  deleteAnalysis: vi.fn(),
  clearAnalysisSources: vi.fn(),
  renameResume: vi.fn(),
  restoreResumeRevision: vi.fn(),
  updateAnalysisTracking: vi.fn(),
}));

vi.mock("@/lib/match/extract-resume", () => ({
  extractResume: vi.fn(),
}));

vi.mock("@/lib/match/analyze", () => ({
  analyzeMatch: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

import { deleteResumeAction } from "@/server/actions/match";
import { resetRateLimitStore } from "@/lib/rate-limit";

describe("deleteResumeAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimitStore();
    getUserMock.mockResolvedValue({ id: "user-123", email: "peter@example.com" });
    deleteResumeMock.mockResolvedValue(undefined);
  });

  it("removes the signed-in user's resume", async () => {
    const result = await deleteResumeAction({
      resumeId: "22222222-2222-4222-8222-222222222222",
    });

    expect(deleteResumeMock).toHaveBeenCalledWith(
      "user-123",
      "22222222-2222-4222-8222-222222222222",
    );
    expect(result?.data).toEqual({ ok: true });
  });

  it("asks the user to sign in before removing a resume", async () => {
    getUserMock.mockResolvedValue(null);
    const result = await deleteResumeAction({
      resumeId: "22222222-2222-4222-8222-222222222222",
    });
    expect(result?.serverError).toBe("Sign in to continue.");
    expect(deleteResumeMock).not.toHaveBeenCalled();
  });
});
