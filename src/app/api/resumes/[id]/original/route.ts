import { getUser } from "@/lib/auth";
import { getResumeFile } from "@/lib/workspace";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getUser();
  if (!user) return new Response("Sign in to continue.", { status: 401 });
  const { id } = await params;
  const file = await getResumeFile(user.id, id);
  if (!file?.bytes) return new Response("Original file not found.", { status: 404 });

  return new Response(Buffer.from(file.bytes), {
    headers: {
      "Content-Type": file.mimeType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${file.filename || "resume"}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
