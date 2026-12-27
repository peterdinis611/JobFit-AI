import { NotFoundPanel } from "@/components/app/not-found-panel";

export default function CompareNotFound() {
  return (
    <NotFoundPanel
      title="This comparison is not here"
      description="One of the openings is missing, or the link is incomplete. Open the history and pick two saved results."
      primaryHref="/analyses"
      primaryLabel="Analysis history"
      secondaryHref="/analyses/compare"
      secondaryLabel="Compare openings"
    />
  );
}
