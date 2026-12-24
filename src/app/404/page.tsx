import { StatusPage, statusMetadata } from "@/components/app/status-page";

export const metadata = statusMetadata("404");

export default function NotFoundStatusPage() {
  return <StatusPage code="404" />;
}
