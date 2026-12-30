import { StatusLoading } from "@/components/app/status-loading";

export default function UnauthorizedLoading() {
  return <StatusLoading code="401" label="Checking access" />;
}
