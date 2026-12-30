import { StatusLoading } from "@/components/app/status-loading";

export default function NotFoundLoading() {
  return <StatusLoading code="404" label="Looking up this page" />;
}
