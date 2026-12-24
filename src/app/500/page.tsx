import { StatusPage, statusMetadata } from "@/components/app/status-page";

export const metadata = statusMetadata("500");

export default function ServerErrorStatusPage() {
  return <StatusPage code="500" />;
}
