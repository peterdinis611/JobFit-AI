import { StatusLoading } from "@/components/app/status-loading";

export default function ServerErrorLoading() {
  return <StatusLoading code="500" label="Checking the workspace" />;
}
