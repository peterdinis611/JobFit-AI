import { getUser } from "@/lib/auth";
import { textResponse, unauthorizedApiResponse, withApiErrors } from "@/lib/api-response";
import { resumePdfBytes } from "@/lib/pdf/documents";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getResumeFile, listResumeRevisions } from "@/lib/workspace";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors("Resume PDF", async () => {
    const user = await getUser();
    if (!user) return unauthorizedApiResponse(request);
    assertRateLimit(`file:${user.id}`, RATE_LIMITS.file.limit, RATE_LIMITS.file.windowMs);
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
        "Content-Disposition": `inline; filename="${file.filename.replace(/\.[^.]+$/, "") || "resume"}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  });
}
