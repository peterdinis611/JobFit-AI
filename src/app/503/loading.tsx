import { StatusLoading } from "@/components/app/status-loading";

export default function ServiceUnavailableLoading() {
  return <StatusLoading code="503" label="Checking availability" />;
}
