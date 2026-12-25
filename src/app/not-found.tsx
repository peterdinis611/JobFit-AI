import { StatusPage, statusMetadata } from "@/components/app/status-page";

export const metadata = statusMetadata("404");

export default function NotFound() {
  return <StatusPage code="404" />;
}
