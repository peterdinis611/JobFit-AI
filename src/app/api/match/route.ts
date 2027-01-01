import { getUser } from "@/lib/auth";
import { textResponse, unauthorizedApiResponse, withApiErrors } from "@/lib/api-response";
import { MATCH_TIMEOUT_MESSAGE } from "@/lib/match/timeout";
import { executeMatch, type MatchStage } from "@/lib/match/run";
import { publicErrorMessage } from "@/lib/public-error";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { parseJsonSafe } from "@/lib/safe-json";
import { z } from "zod";

const matchSchema = z.object({
  jobTitle: z.string().trim().max(120).optional(),
  company: z.string().trim().max(120).optional(),
  jobText: z
    .string()
    .trim()
    .min(80, "Paste the job opening, at least a few paragraphs.")
    .max(20000, "That job opening is too long."),
  jobUrl: z.string().trim().max(500).optional(),
  resumeId: z.uuid().optional(),
  tone: z.enum(["direct", "warm", "formal"]).optional(),
  length: z.enum(["short", "standard", "long"]).optional(),
  language: z.enum(["auto", "en", "sk", "cs"]).optional(),
});

function line(payload: unknown) {
  return `${JSON.stringify(payload)}\n`;
}

export async function POST(request: Request) {
  return withApiErrors("Match", async () => {
    const user = await getUser();
    if (!user) return unauthorizedApiResponse(request);

    let body: unknown;
    try {
      body = parseJsonSafe(await request.text());
    } catch {
      return textResponse("Paste the job opening, at least a few paragraphs.", 400);
    }

    const parsed = matchSchema.safeParse(body);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Paste the job opening, at least a few paragraphs.";
      return textResponse(message, 400);
    }

    await assertRateLimit(`match:${user.id}`, RATE_LIMITS.match.limit, RATE_LIMITS.match.windowMs);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (payload: unknown) => controller.enqueue(encoder.encode(line(payload)));
        try {
          const id = await executeMatch(user.id, parsed.data, (stage: MatchStage) => {
            send({ stage });
          });
          send({ stage: "done", id });
        } catch (error) {
          const message = publicErrorMessage(
            error instanceof Error ? error.message : undefined,
            MATCH_TIMEOUT_MESSAGE,
          );
          send({ stage: "error", message });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "private, no-store",
      },
    });
  }, request);
}
