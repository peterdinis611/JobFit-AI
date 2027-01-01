import { StatusPage, generateStatusMetadata } from "@/components/app/status-page";

export function generateMetadata() {
  return generateStatusMetadata("404");
}

export default function NotFoundStatusPage() {
  return <StatusPage code="404" />;
}
