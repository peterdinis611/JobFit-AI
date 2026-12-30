import { beforeEach, describe, expect, it, vi } from "vitest";

const { getUserMock, fetchImportedJobMock } = vi.hoisted(() => ({
  getUserMock: vi.fn(),
  fetchImportedJobMock: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getUser: getUserMock,
}));

vi.mock("@/lib/job-import", () => ({
  fetchImportedJob: fetchImportedJobMock,
}));

import { importJobAction } from "@/server/actions/linkedin-job";
import { resetRateLimitStore } from "@/lib/rate-limit";

describe("importJobAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimitStore();
    getUserMock.mockResolvedValue({ id: "user-123", email: "peter@example.com" });
  });

  it("returns the imported opening for a signed-in user", async () => {
    fetchImportedJobMock.mockResolvedValue({
      jobTitle: "Software Development Engineer",
      company: "Amazon",
      jobText:
        "Design and develop scalable solutions using cloud-native architectures and microservices in a large distributed computing environment.",
      sourceUrl: "https://www.linkedin.com/jobs/view/4443043184",
    });

    const result = await importJobAction({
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

  it("returns a Profesia opening for a signed-in user", async () => {
    fetchImportedJobMock.mockResolvedValue({
      jobTitle: "Mechanik SKR",
      company: "Slovenské elektrárne, a.s.",
      jobText:
        "Práca s profesionálnou kalibračnou technikou a softvérom značky BEAMEX. Zabezpečenie prevádzky a údržby meradiel.",
      sourceUrl: "https://www.profesia.sk/praca/slovenske-elektrarne/O5384606",
    });

    const result = await importJobAction({
      url: "https://www.profesia.sk/praca/slovenske-elektrarne/O5384606",
    });

    expect(result?.data?.sourceUrl).toBe(
      "https://www.profesia.sk/praca/slovenske-elektrarne/O5384606",
    );
    expect(fetchImportedJobMock).toHaveBeenCalledWith(
      "https://www.profesia.sk/praca/slovenske-elektrarne/O5384606",
    );
  });

  it("asks the user to sign in before importing", async () => {
    getUserMock.mockResolvedValue(null);
    const result = await importJobAction({
      url: "https://www.jobs.cz/rpd/2001612875/",
    });
    expect(result?.serverError).toBe("Sign in to continue.");
    expect(fetchImportedJobMock).not.toHaveBeenCalled();
  });
});
