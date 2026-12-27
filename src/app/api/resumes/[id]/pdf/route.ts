import { getUser } from "@/lib/auth";
import { textResponse, unauthorizedApiResponse, withApiErrors } from "@/lib/api-response";
import { contentDisposition, safeFilename } from "@/lib/http-filename";
import { resumePdfBytes } from "@/lib/pdf/documents";
import { apiRateLimitChecks, assertRateLimits } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";
import { getResumeFile, listResumeRevisions } from "@/lib/workspace";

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
    const file = await getResumeFile(user.id, id);
    if (!file) return textResponse("Resume not found.", 404);

    const revisions = await listResumeRevisions(user.id, id);
    const latest = revisions[0];
    const serveOriginal =
      file.mimeType === "application/pdf" &&
      Boolean(file.bytes) &&
      (latest?.source === "upload" || latest?.source === "migrate");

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
