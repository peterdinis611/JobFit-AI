import { getUser } from "@/lib/auth";
import { textResponse, unauthorizedApiResponse, withApiErrors } from "@/lib/api-response";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { statusCopy, verdictCopy } from "@/lib/i18n/labels";
import { analysisPdfBytes } from "@/lib/pdf/documents";
import { apiRateLimitChecks, assertRateLimits } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";
import { getAnalysis } from "@/server/db/queries";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors("Analysis PDF", async () => {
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
    const { dict } = await getRequestI18n();

    const bytes = await analysisPdfBytes({
      jobTitle: analysis.jobTitle,
      company: analysis.company,
      jobUrl: analysis.jobUrl,
      score: analysis.score,
      verdict: verdictCopy(dict, analysis.verdict),
      status: statusCopy(dict, analysis.status),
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
  }, request);
}
