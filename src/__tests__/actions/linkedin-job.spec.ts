import { beforeEach, describe, expect, it, vi } from "vitest";

const { getUserMock, fetchLinkedInJobMock } = vi.hoisted(() => ({
  getUserMock: vi.fn(),
  fetchLinkedInJobMock: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getUser: getUserMock,
}));

vi.mock("@/lib/linkedin-job-fetch", () => ({
  fetchLinkedInJob: fetchLinkedInJobMock,
}));

import { importLinkedInJobAction } from "@/server/actions/linkedin-job";
import { resetRateLimitStore } from "@/lib/rate-limit";

describe("importLinkedInJobAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimitStore();
    getUserMock.mockResolvedValue({ id: "user-123", email: "peter@example.com" });
  });

  it("returns the imported opening for a signed-in user", async () => {
    fetchLinkedInJobMock.mockResolvedValue({
      jobId: "4443043184",
      jobTitle: "Software Development Engineer",
      company: "Amazon",
      jobText:
        "Design and develop scalable solutions using cloud-native architectures and microservices in a large distributed computing environment.",
      sourceUrl: "https://www.linkedin.com/jobs/view/4443043184",
    });

    const result = await importLinkedInJobAction({
      url: "https://www.linkedin.com/jobs/view/4443043184",
    });

    expect(result?.data).toEqual({
      jobTitle: "Software Development Engineer",
      company: "Amazon",
      jobText:
        "Design and develop scalable solutions using cloud-native architectures and microservices in a large distributed computing environment.",
      sourceUrl: "https://www.linkedin.com/jobs/view/4443043184",
    });
  });

  it("asks the user to sign in before importing", async () => {
    getUserMock.mockResolvedValue(null);
    const result = await importLinkedInJobAction({
      url: "https://www.linkedin.com/jobs/view/4443043184",
    });
    expect(result?.serverError).toBe("Sign in to continue.");
    expect(fetchLinkedInJobMock).not.toHaveBeenCalled();
  });
});
