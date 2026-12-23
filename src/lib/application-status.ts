import {
  applicationStatuses,
  type ApplicationStatus,
} from "@/server/db/schema";

export { applicationStatuses, type ApplicationStatus };

export function normalizeApplicationStatus(value: string | null | undefined): ApplicationStatus {
  return applicationStatuses.includes(value as ApplicationStatus)
    ? (value as ApplicationStatus)
    : "saved";
}

export function applicationStatusLabel(status: ApplicationStatus) {
  if (status === "applied") return "Applied";
  if (status === "interview") return "Interview";
  if (status === "rejected") return "Rejected";
  return "Saved";
}
