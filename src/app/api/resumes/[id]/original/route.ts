import { getUser } from "@/lib/auth";
import { textResponse, unauthorizedApiResponse, withApiErrors } from "@/lib/api-response";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getResumeFile } from "@/lib/workspace";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors("Original resume", async () => {
    const user = await getUser();
    if (!user) return unauthorizedApiResponse(request);
    assertRateLimit(`file:${user.id}`, RATE_LIMITS.file.limit, RATE_LIMITS.file.windowMs);
    const { id } = await params;
    const file = await getResumeFile(user.id, id);
    if (!file?.bytes) return textResponse("Original file not found.", 404);

    return new Response(Buffer.from(file.bytes), {
      headers: {
        "Content-Type": file.mimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${file.filename || "resume"}"`,
        "Cache-Control": "private, no-store",
      },
    });
  });
}
