import { getUser } from "@/lib/auth";
import { textResponse, withApiErrors } from "@/lib/api-response";
import { resumePdfBytes } from "@/lib/pdf/documents";
import { getResumeFile, listResumeRevisions } from "@/lib/workspace";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors("Resume PDF", async () => {
    const user = await getUser();
    if (!user) return textResponse("Sign in to continue.", 401);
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
