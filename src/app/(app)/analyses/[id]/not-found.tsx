import { NotFoundPanel } from "@/components/app/not-found-panel";

export default function AnalysisNotFound() {
  return (
    <NotFoundPanel
      title="This opening is not here"
      description="The analysis may have been deleted, or the link is incomplete. Open the history or start a new comparison."
      primaryHref="/analyses"
      primaryLabel="Analysis history"
      secondaryHref="/dashboard"
      secondaryLabel="Check an opening"
    />
  );
}
