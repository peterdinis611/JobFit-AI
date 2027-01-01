import { StatusPage, generateStatusMetadata } from "@/components/app/status-page";

export function generateMetadata() {
  return generateStatusMetadata("500");
}

export default function ServerErrorStatusPage() {
  return <StatusPage code="500" />;
}
