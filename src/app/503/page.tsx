import { StatusPage, generateStatusMetadata } from "@/components/app/status-page";

export function generateMetadata() {
  return generateStatusMetadata("503");
}

export default function ServiceUnavailablePage() {
  return <StatusPage code="503" />;
}
