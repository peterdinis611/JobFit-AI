import { beforeEach, describe, expect, it, vi } from "vitest";

const { selectMock, insertMock } = vi.hoisted(() => ({
  selectMock: vi.fn(),
  insertMock: vi.fn(),
}));

vi.mock("@/server/db", () => ({
  isDatabaseConfigured: () => true,
}));

vi.mock("@/server/db/user-scope", () => ({
  withUserScope: async (_userId: string, run: (db: unknown) => unknown) =>
    run({
      select: selectMock,
      insert: insertMock,
    }),
}));

import { getProfile, getResume } from "@/lib/workspace";

const USER_ID = "11111111-1111-4111-8111-111111111111";
const RESUME_ID = "22222222-2222-4222-8222-222222222222";

function makeSelectChain(result: unknown) {
  const chain = {
    from: vi.fn(() => chain),
    where: vi.fn(() => chain),
    orderBy: vi.fn(() => Promise.resolve(result)),
    limit: vi.fn(() => Promise.resolve(result)),
  };
  return chain;
}

describe("optimized Supabase workspace queries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getProfile reads profile and resumes in parallel without write-locking INSERT for existing users", async () => {
    selectMock
      .mockReturnValueOnce(
        makeSelectChain([{ displayName: "Peter", activeResumeId: RESUME_ID }]),
      )
      .mockReturnValueOnce(
        makeSelectChain([
          {
            id: RESUME_ID,
            label: "Main CV",
            filename: "peter.pdf",
            text: "React TypeScript Next.js",
            fileMime: "application/pdf",
            hasFile: true,
            updatedAt: new Date("2026-12-23T18:55:00.000Z"),
          },
        ]),
      );

    const profile = await getProfile(USER_ID);

    expect(insertMock).not.toHaveBeenCalled();
    expect(selectMock).toHaveBeenCalledTimes(2);
    expect(profile.displayName).toBe("Peter");
    expect(profile.resume?.id).toBe(RESUME_ID);
    expect(profile.resume?.hasFile).toBe(true);
  });

  it("getResume queries a single resume with limit(1) instead of scanning all resumes", async () => {
    const chain = makeSelectChain([
      {
        id: RESUME_ID,
        label: "Main CV",
        filename: "peter.pdf",
        text: "React TypeScript",
        fileMime: "application/pdf",
        hasFile: true,
        updatedAt: new Date("2026-12-23T18:55:00.000Z"),
      },
    ]);
    selectMock.mockReturnValueOnce(chain);

    const resume = await getResume(USER_ID, RESUME_ID);

    expect(selectMock).toHaveBeenCalledTimes(1);
    expect(chain.limit).toHaveBeenCalledWith(1);
    expect(resume?.id).toBe(RESUME_ID);
  });

  it("getResume does not query the database for a non-uuid id", async () => {
    const resume = await getResume(USER_ID, "'; drop table resumes; --");
    expect(resume).toBeNull();
    expect(selectMock).not.toHaveBeenCalled();
  });
});

