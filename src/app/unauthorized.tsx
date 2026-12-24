import { StatusPage, statusMetadata } from "@/components/app/status-page";

export const metadata = statusMetadata("401");

export default function Unauthorized() {
  return <StatusPage code="401" />;
}
