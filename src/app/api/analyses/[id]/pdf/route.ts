import { getUser } from "@/lib/auth";
import { applicationStatusLabel } from "@/lib/application-status";
import { analysisPdfBytes } from "@/lib/pdf/documents";
import { getAnalysis } from "@/lib/workspace";
import { verdictLabel } from "@/lib/match/score";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getUser();
  if (!user) return new Response("Sign in to continue.", { status: 401 });
  const { id } = await params;
  const analysis = await getAnalysis(user.id, id);
  if (!analysis) return new Response("Analysis not found.", { status: 404 });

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
}
