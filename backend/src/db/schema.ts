import { integer, pgTable, real, serial, text, timestamp } from "drizzle-orm/pg-core";

// --- Auth tables ---
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  googleId: text("google_id").notNull().unique(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  avatarUrl: text("avatar_url"),
  provider: text("provider").notNull().default("google"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }).notNull(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

// --- Aggregated HR Analytics tables (no employee PII, DOB, or individual salary) ---
export const hrMonthlyHeadcount = pgTable("hr_monthly_headcount", {
  id: serial("id").primaryKey(),
  month: text("month").notNull().unique(),
  monthIndex: integer("month_index").notNull(),
  mm1: integer("mm1").notNull(),
  mm2: integer("mm2").notNull(),
  bawal: integer("bawal").notNull(),
  mahindraCity: integer("mahindra_city").notNull(),
  corporateSem: integer("corporate_sem").notNull(),
});

export const hrHiringExits = pgTable("hr_hiring_exits", {
  id: serial("id").primaryKey(),
  location: text("location").notNull().unique(),
  joiners: integer("joiners").notNull(),
  leavers: integer("leavers").notNull(),
  permanentCount: integer("permanent_count").notNull(),
  temporaryCount: integer("temporary_count").notNull(),
});

export const hrAbsenteeism = pgTable("hr_absenteeism", {
  id: serial("id").primaryKey(),
  month: text("month").notNull().unique(),
  monthIndex: integer("month_index").notNull(),
  mm2Rate: real("mm2_rate").notNull(),
  bawalRate: real("bawal_rate").notNull(),
  mm2Target: real("mm2_target").notNull(),
});

export const hrDiversity = pgTable("hr_diversity", {
  id: serial("id").primaryKey(),
  location: text("location").notNull().unique(),
  permanentTotal: integer("permanent_total").notNull(),
  womenCount: integer("women_count").notNull(),
});

export const hrDepartments = pgTable("hr_departments", {
  id: serial("id").primaryKey(),
  department: text("department").notNull().unique(),
  headcount: integer("headcount").notNull(),
  newPositions: integer("new_positions").notNull(),
  replacements: integer("replacements").notNull(),
  leavers: integer("leavers").notNull(),
});

export const hrExitReasons = pgTable("hr_exit_reasons", {
  id: serial("id").primaryKey(),
  reason: text("reason").notNull().unique(),
  count: integer("count").notNull(),
});

export const hrCostSummary = pgTable("hr_cost_summary", {
  id: serial("id").primaryKey(),
  category: text("category").notNull().unique(),
  annualCostLakhs: real("annual_cost_lakhs").notNull(),
  budgetLakhs: real("budget_lakhs").notNull(),
  note: text("note").notNull(),
});

export const hrObservations = pgTable("hr_observations", {
  id: serial("id").primaryKey(),
  sortOrder: integer("sort_order").notNull().unique(),
  text: text("text").notNull(),
  highlight: text("highlight"),
});

export const hrDataQualityChecks = pgTable("hr_data_quality_checks", {
  id: serial("id").primaryKey(),
  source: text("source").notNull().unique(),
  status: text("status").notNull(),
  recordsChecked: integer("records_checked").notNull(),
  note: text("note").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
