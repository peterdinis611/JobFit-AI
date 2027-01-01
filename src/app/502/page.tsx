import { StatusPage, generateStatusMetadata } from "@/components/app/status-page";

export function generateMetadata() {
  return generateStatusMetadata("502");
}

export default function BadGatewayPage() {
  return <StatusPage code="502" />;
}
