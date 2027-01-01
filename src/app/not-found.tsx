import { StatusPage, generateStatusMetadata } from "@/components/app/status-page";

export function generateMetadata() {
  return generateStatusMetadata("404");
}

export default function NotFound() {
  return <StatusPage code="404" />;
}
