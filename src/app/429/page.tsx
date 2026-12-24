import { StatusPage, statusMetadata } from "@/components/app/status-page";

export const metadata = statusMetadata("429");

export default function TooManyRequestsPage() {
  return <StatusPage code="429" />;
}
