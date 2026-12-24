import { StatusPage, statusMetadata } from "@/components/app/status-page";

export const metadata = statusMetadata("502");

export default function BadGatewayPage() {
  return <StatusPage code="502" />;
}
