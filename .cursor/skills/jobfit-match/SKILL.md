---
name: jobfit-match
description: Changes jobfitAI resume matching, job-board import, PDF or pasted resume intake, scoring, and cover letters. Use when editing match, analyze, job import, LinkedIn or other boards, resume extraction, or analysis results.
---

# jobfitAI match

Read the match and import sections in [architecture.md](../../../architecture.md).

## Steps

1. Keep intake checks in the existing helpers: PDF header and 4 MB limit, pasted resume at least 80 characters, job text at least 80 characters.
2. For a job URL, reuse `src/lib/job-board.ts` and `src/lib/linkedin-job.ts`. Accept only the allowlisted HTTPS hosts. Follow redirects only while they stay on those hosts. Reject private addresses.
3. Run comparison through `executeMatch` / `analyzeMatch`. Keep the structured `matchSchema` result.
4. Score stays 0–100. Verdict is `fit` from 75, `partial` from 50, otherwise `miss`.
5. The onboarding search brief may change cover-letter angle and tips. Leave the score unchanged.
6. Update EN/SK/CS result copy if the UI labels change.
7. Cover the change with the existing match or import tests when those files already pin the behavior.

## Rules

- The model must not invent resume experience.
- If the model call fails or times out, keep the local comparison path.
- Rate limits: match 8 / 10 min, job import 10 / 10 min.
- Model work goes through `withMatchSlot` so one instance runs a bounded number of comparisons at once.
- Do not log resume text, job text, or analysis ids in user-facing replies.

## Done when

- Invalid files and off-allowlist links still fail closed
- A successful match still saves score, verdict, gaps, fixes, and cover letter
- Related tests pass
