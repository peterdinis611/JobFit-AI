import { getUser } from "@/lib/auth";
import { textResponse, unauthorizedApiResponse, withApiErrors } from "@/lib/api-response";
import { contentDisposition, safeFilename } from "@/lib/http-filename";
import { resumePdfBytes } from "@/lib/pdf/documents";
import { apiRateLimitChecks, assertRateLimits } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";
import { getResumePdfPayload } from "@/server/db/queries";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors("Resume PDF", async () => {
    const ip = clientIp(request.headers);
    const user = await getUser();
    if (!user) {
      await assertRateLimits(apiRateLimitChecks(ip));
      return unauthorizedApiResponse(request);
    }
    await assertRateLimits(apiRateLimitChecks(ip, user.id));
    const { id } = await params;
    const payload = await getResumePdfPayload(user.id, id);
    if (!payload) return textResponse("Resume not found.", 404);
    const { file, source } = payload;

    const serveOriginal =
      file.mimeType === "application/pdf" &&
      Boolean(file.bytes) &&
      (source === "upload" || source === "migrate");

    const bytes = serveOriginal && file.bytes ? file.bytes : await resumePdfBytes(file);

    return new Response(Buffer.from(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": contentDisposition(
          `${safeFilename(file.filename.replace(/\.[^.]+$/, ""), "resume")}.pdf`,
          "inline",
        ),
        "Cache-Control": "private, no-store",
      },
    });
  }, request);
}
