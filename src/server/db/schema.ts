import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { MatchResult } from "@/lib/match/score";
import type { JobSearchProfile } from "@/lib/onboarding/profile";

export const applicationStatuses = [
  "saved",
  "applied",
  "interview",
  "rejected",
] as const;
export type ApplicationStatus = (typeof applicationStatuses)[number];

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(),
  displayName: text("display_name").notNull().default(""),
  cvFilename: text("cv_filename").notNull().default(""),
  cvText: text("cv_text").notNull().default(""),
  activeResumeId: uuid("active_resume_id"),
  onboarding: jsonb("onboarding").$type<JobSearchProfile>().notNull().default({} as JobSearchProfile),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const resumes = pgTable(
  "resumes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    label: text("label").notNull().default("Resume"),
    filename: text("filename").notNull().default(""),
    text: text("text").notNull().default(""),
    fileMime: text("file_mime").notNull().default(""),
    fileBase64: text("file_base64").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("resumes_user_updated_idx").on(table.userId, table.updatedAt.desc())],
);

export const resumeRevisions = pgTable(
  "resume_revisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    resumeId: uuid("resume_id")
      .notNull()
      .references(() => resumes.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    filename: text("filename").notNull().default(""),
    text: text("text").notNull().default(""),
    source: text("source").notNull().default("save"),
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("resume_revisions_resume_created_idx").on(table.resumeId, table.createdAt.desc()),
    index("resume_revisions_user_resume_created_idx").on(
      table.userId,
      table.resumeId,
      table.createdAt.desc(),
    ),
  ],
);

export const analyses = pgTable(
  "analyses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    resumeId: uuid("resume_id").references(() => resumes.id, { onDelete: "set null" }),
    jobTitle: text("job_title").notNull().default(""),
    company: text("company").notNull().default(""),
    jobUrl: text("job_url").notNull().default(""),
    jobText: text("job_text").notNull(),
    cvText: text("cv_text").notNull(),
    score: integer("score").notNull(),
    verdict: text("verdict").notNull(),
    result: jsonb("result").$type<MatchResult>().notNull(),
    status: text("status").notNull().default("saved"),
    notes: text("notes").notNull().default(""),
    appliedAt: timestamp("applied_at", { withTimezone: true }),
    followUpAt: timestamp("follow_up_at", { withTimezone: true }),
    interviewAt: timestamp("interview_at", { withTimezone: true }),
    deadlineAt: timestamp("deadline_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("analyses_user_created_idx").on(table.userId, table.createdAt.desc())],
);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});
