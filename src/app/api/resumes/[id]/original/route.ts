import { getUser } from "@/lib/auth";
import { textResponse, unauthorizedApiResponse, withApiErrors } from "@/lib/api-response";
import { contentDisposition } from "@/lib/http-filename";
import { apiRateLimitChecks, assertRateLimits } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";
import { getResumeFile } from "@/server/db/queries";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors("Original resume", async () => {
    const ip = clientIp(request.headers);
    const user = await getUser();
    if (!user) {
      await assertRateLimits(apiRateLimitChecks(ip));
      return unauthorizedApiResponse(request);
    }
    await assertRateLimits(apiRateLimitChecks(ip, user.id));
    const { id } = await params;
    const file = await getResumeFile(user.id, id);
    if (!file?.bytes) return textResponse("Original file not found.", 404);

    return new Response(Buffer.from(file.bytes), {
      headers: {
        "Content-Type":
          file.mimeType === "application/pdf" ? "application/pdf" : "application/octet-stream",
        "Content-Disposition": contentDisposition(file.filename || "resume.pdf", "attachment"),
        "Cache-Control": "private, no-store",
      },
    });
  }, request);
}
