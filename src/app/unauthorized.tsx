import { StatusPage, generateStatusMetadata } from "@/components/app/status-page";

export function generateMetadata() {
  return generateStatusMetadata("401");
}

export default function Unauthorized() {
  return <StatusPage code="401" />;
}
