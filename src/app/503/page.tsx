import { StatusPage, statusMetadata } from "@/components/app/status-page";

export const metadata = statusMetadata("503");

export default function ServiceUnavailablePage() {
  return <StatusPage code="503" />;
}
