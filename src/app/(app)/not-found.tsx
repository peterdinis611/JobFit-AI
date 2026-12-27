import { NotFoundPanel } from "@/components/app/not-found-panel";

export default function AppNotFound() {
  return (
    <NotFoundPanel
      title="This workspace page is not here"
      description="The link may be incomplete, or the saved opening was removed. Open the history or start a new comparison."
      primaryHref="/analyses"
      primaryLabel="Analysis history"
      secondaryHref="/dashboard"
      secondaryLabel="Check an opening"
    />
  );
}
