import { getUser } from "@/lib/auth";
import { applicationStatusLabel } from "@/lib/application-status";
import { textResponse, unauthorizedApiResponse, withApiErrors } from "@/lib/api-response";
import { analysisTextExport } from "@/lib/pdf/documents";
import { apiRateLimitChecks, assertRateLimits } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";
import { getAnalysis } from "@/lib/workspace";
import { verdictLabel } from "@/lib/match/score";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors("Analysis export", async () => {
    const ip = clientIp(request.headers);
    const user = await getUser();
    if (!user) {
      await assertRateLimits(apiRateLimitChecks(ip));
      return unauthorizedApiResponse(request);
    }
    await assertRateLimits(apiRateLimitChecks(ip, user.id));
    const { id } = await params;
    const analysis = await getAnalysis(user.id, id);
    if (!analysis) return textResponse("Analysis not found.", 404);

    const text = analysisTextExport({
      jobTitle: analysis.jobTitle,
      company: analysis.company,
      jobUrl: analysis.jobUrl,
      score: analysis.score,
      verdict: verdictLabel(analysis.verdict),
      status: applicationStatusLabel(analysis.status),
      notes: analysis.notes,
      result: analysis.result,
    });

    return new Response(text, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="analysis-${analysis.id}.txt"`,
        "Cache-Control": "private, no-store",
      },
    });
  }, request);
}
