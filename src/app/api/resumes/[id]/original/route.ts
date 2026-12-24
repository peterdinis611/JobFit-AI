import { getUser } from "@/lib/auth";
import { textResponse, withApiErrors } from "@/lib/api-response";
import { getResumeFile } from "@/lib/workspace";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors("Original resume", async () => {
    const user = await getUser();
    if (!user) return textResponse("Sign in to continue.", 401);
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
