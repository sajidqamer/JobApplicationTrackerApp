/**
 * applications table — Stage 8 Phase 8.2b (tech-stack.md §7).
 *
 * Enum columns mirror the domain model's unions exactly (src/types/
 * application.ts). The composite (company_id, user_id) foreign key prevents
 * an application from referencing another user's company; the (id, user_id)
 * unique index is the FK target for application_events' composite key.
 *
 * No derived dashboard columns — metrics are computed from rows (tech-stack
 * §7). `updated_at` is maintained by the Stage 9 write paths, not a trigger.
 */

import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { companies } from "./companies";
import { applicationStatus, employmentType, workType } from "./enums";
import { profiles } from "./profiles";

// The domain enums live in `./enums` (extracted so profiles can reference
// application_status without a circular import); re-exported here so every
// existing import keeps working unchanged.
export { applicationStatus, workType, employmentType } from "./enums";

export const applications = pgTable(
  "applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    companyId: uuid("company_id").notNull(),
    jobTitle: text("job_title").notNull(),
    location: text("location"),
    workType: workType("work_type").notNull(),
    employmentType: employmentType("employment_type").notNull(),
    salaryMin: integer("salary_min"),
    salaryMax: integer("salary_max"),
    salaryCurrency: text("salary_currency"),
    jobUrl: text("job_url"),
    appliedAt: timestamp("applied_at", { withTimezone: true }).notNull(),
    status: applicationStatus("status").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // FK target for application_events' composite (application_id, user_id).
    // A UNIQUE constraint (not an index) so it exists inside CREATE TABLE —
    // the composite FK needs it at FK-creation time.
    unique("applications_id_user_id_key").on(table.id, table.userId),
    index("applications_user_id_idx").on(table.userId),
    index("applications_company_id_idx").on(table.companyId),
    index("applications_status_idx").on(table.status),
    index("applications_applied_at_idx").on(table.appliedAt),
    // Cross-user company reference guard + cascade with the owning company.
    foreignKey({
      name: "applications_company_user_fk",
      columns: [table.companyId, table.userId],
      foreignColumns: [companies.id, companies.userId],
    }).onDelete("cascade"),
    check(
      "applications_salary_range_check",
      sql`${table.salaryMin} is null or ${table.salaryMax} is null or ${table.salaryMin} <= ${table.salaryMax}`,
    ),
  ],
);
