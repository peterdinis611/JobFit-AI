import { getUser } from "@/lib/auth";
import { applicationStatusLabel } from "@/lib/application-status";
import { textResponse, unauthorizedApiResponse, withApiErrors } from "@/lib/api-response";
import { analysisPdfBytes } from "@/lib/pdf/documents";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getAnalysis } from "@/lib/workspace";
import { verdictLabel } from "@/lib/match/score";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors("Analysis PDF", async () => {
    const user = await getUser();
    if (!user) return unauthorizedApiResponse(request);
    assertRateLimit(`file:${user.id}`, RATE_LIMITS.file.limit, RATE_LIMITS.file.windowMs);
    const { id } = await params;
    const analysis = await getAnalysis(user.id, id);
    if (!analysis) return textResponse("Analysis not found.", 404);

    const bytes = await analysisPdfBytes({
      jobTitle: analysis.jobTitle,
      company: analysis.company,
      score: analysis.score,
      verdict: verdictLabel(analysis.verdict),
      status: applicationStatusLabel(analysis.status),
      notes: analysis.notes,
      result: analysis.result,
    });

    return new Response(Buffer.from(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="analysis-${analysis.id}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  });
}
