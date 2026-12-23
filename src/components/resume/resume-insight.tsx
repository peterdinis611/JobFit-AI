import type { ResumeInsight } from "@/lib/resume/inspect";

export function ResumeInsightPanel({
  insight,
  title = "What this resume already shows",
}: {
  insight: ResumeInsight;
  title?: string;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <header className="border-b border-border px-5 py-4">
        <h2 className="text-base font-semibold tracking-[-0.03em]">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {insight.readyCount} of {insight.checks.length} resume checks are visible in the text.
        </p>
      </header>
      <div className="grid gap-5 p-5">
        <ul className="grid gap-2 sm:grid-cols-2">
          {insight.checks.map((check) => (
            <li
              key={check.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 text-sm"
            >
              <span>{check.label}</span>
              <span className={check.ok ? "text-primary" : "text-muted-foreground"}>
                {check.ok ? "Visible" : "Missing"}
              </span>
            </li>
          ))}
        </ul>

        <div>
          <p className="text-sm text-muted-foreground">Skills found</p>
          {insight.skills.length > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {insight.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full border border-border bg-secondary px-3 py-1 text-sm"
                >
                  {skill}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              No named tools yet. Add the stack this resume should prove.
            </p>
          )}
        </div>

        {insight.notes.length > 0 ? (
          <ul className="grid gap-2">
            {insight.notes.map((note) => (
              <li key={note} className="text-sm leading-relaxed text-muted-foreground">
                {note}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            The saved text covers the checks this comparison looks for.
          </p>
        )}
      </div>
    </section>
  );
}
