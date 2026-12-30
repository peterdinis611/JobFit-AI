import { StatusLoading } from "@/components/app/status-loading";

export default function BadGatewayLoading() {
  return <StatusLoading code="502" label="Checking the connection" />;
}
