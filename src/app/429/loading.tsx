import { StatusLoading } from "@/components/app/status-loading";

export default function TooManyRequestsLoading() {
  return <StatusLoading code="429" label="Checking the request limit" />;
}
