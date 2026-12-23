import { count } from "drizzle-orm";
import { db } from "./index";
import {
  hrAbsenteeism,
  hrCostSummary,
  hrDataQualityChecks,
  hrDepartments,
  hrDiversity,
  hrExitReasons,
  hrHiringExits,
  hrMonthlyHeadcount,
  hrObservations,
} from "./schema";

export async function seedHrData(): Promise<void> {
  const [hcCount] = await db.select({ value: count() }).from(hrMonthlyHeadcount);
  if ((hcCount?.value ?? 0) === 0) {
    // Matches sample totals: Apr'25 plant = 1,790; Mar'26 plant = 2,159 (MM1 1,161, Bawal 613, MM2 339, MWC 46)
    // Corporate SEM: Apr'25 = 307, Jul'25 = 314, Mar'26 = 351
    await db.insert(hrMonthlyHeadcount).values([
      { month: "Apr'25", monthIndex: 1, mm1: 1005, mm2: 225, bawal: 550, mahindraCity: 10, corporateSem: 307 },
      { month: "May'25", monthIndex: 2, mm1: 850, mm2: 300, bawal: 568, mahindraCity: 10, corporateSem: 308 },
      { month: "Jun'25", monthIndex: 3, mm1: 960, mm2: 292, bawal: 572, mahindraCity: 12, corporateSem: 310 },
      { month: "Jul'25", monthIndex: 4, mm1: 895, mm2: 274, bawal: 628, mahindraCity: 14, corporateSem: 314 },
      { month: "Aug'25", monthIndex: 5, mm1: 1030, mm2: 272, bawal: 638, mahindraCity: 14, corporateSem: 328 },
      { month: "Sep'25", monthIndex: 6, mm1: 1068, mm2: 268, bawal: 598, mahindraCity: 15, corporateSem: 336 },
      { month: "Oct'25", monthIndex: 7, mm1: 1066, mm2: 252, bawal: 592, mahindraCity: 16, corporateSem: 334 },
      { month: "Nov'25", monthIndex: 8, mm1: 1172, mm2: 236, bawal: 596, mahindraCity: 18, corporateSem: 336 },
      { month: "Dec'25", monthIndex: 9, mm1: 985, mm2: 310, bawal: 672, mahindraCity: 22, corporateSem: 339 },
      { month: "Jan'26", monthIndex: 10, mm1: 1180, mm2: 326, bawal: 650, mahindraCity: 28, corporateSem: 344 },
      { month: "Feb'26", monthIndex: 11, mm1: 1138, mm2: 342, bawal: 656, mahindraCity: 38, corporateSem: 348 },
      { month: "Mar'26", monthIndex: 12, mm1: 1161, mm2: 339, bawal: 613, mahindraCity: 46, corporateSem: 351 },
    ]);
  }

  const [heCount] = await db.select({ value: count() }).from(hrHiringExits);
  if ((heCount?.value ?? 0) === 0) {
    // Additions / exits across MM2, Bawal, MCP = 1,590 / 1,660 (Net -70)
    // Bawal: 1,240 joiners, 1,335 leavers; ~89% temp (70 perm, 543 temp)
    // MM2: ~70% temp (103 perm, 236 temp)
    await db.insert(hrHiringExits).values([
      { location: "Bawal", joiners: 1240, leavers: 1335, permanentCount: 70, temporaryCount: 543 },
      { location: "MM2", joiners: 285, leavers: 268, permanentCount: 103, temporaryCount: 236 },
      { location: "MCP", joiners: 65, leavers: 57, permanentCount: 38, temporaryCount: 8 },
    ]);
  }

  const [absCount] = await db.select({ value: count() }).from(hrAbsenteeism);
  if ((absCount?.value ?? 0) === 0) {
    // MM2 stayed 18%-28% against 5% target, Mar'26 = 19.0%; Bawal Mar'26 = 13.0%
    await db.insert(hrAbsenteeism).values([
      { month: "Apr'25", monthIndex: 1, mm2Rate: 21.4, bawalRate: 14.2, mm2Target: 5.0 },
      { month: "May'25", monthIndex: 2, mm2Rate: 24.8, bawalRate: 15.6, mm2Target: 5.0 },
      { month: "Jun'25", monthIndex: 3, mm2Rate: 27.9, bawalRate: 16.4, mm2Target: 5.0 },
      { month: "Jul'25", monthIndex: 4, mm2Rate: 25.1, bawalRate: 14.9, mm2Target: 5.0 },
      { month: "Aug'25", monthIndex: 5, mm2Rate: 22.6, bawalRate: 13.8, mm2Target: 5.0 },
      { month: "Sep'25", monthIndex: 6, mm2Rate: 20.4, bawalRate: 12.7, mm2Target: 5.0 },
      { month: "Oct'25", monthIndex: 7, mm2Rate: 23.2, bawalRate: 14.1, mm2Target: 5.0 },
      { month: "Nov'25", monthIndex: 8, mm2Rate: 26.5, bawalRate: 15.3, mm2Target: 5.0 },
      { month: "Dec'25", monthIndex: 9, mm2Rate: 21.8, bawalRate: 13.6, mm2Target: 5.0 },
      { month: "Jan'26", monthIndex: 10, mm2Rate: 19.6, bawalRate: 12.9, mm2Target: 5.0 },
      { month: "Feb'26", monthIndex: 11, mm2Rate: 18.2, bawalRate: 12.4, mm2Target: 5.0 },
      { month: "Mar'26", monthIndex: 12, mm2Rate: 19.0, bawalRate: 13.0, mm2Target: 5.0 },
    ]);
  }

  const [divCount] = await db.select({ value: count() }).from(hrDiversity);
  if ((divCount?.value ?? 0) === 0) {
    // Total permanent = 558, women = 61 (10.9%) across MM1, MM2, Bawal, MWC
    await db.insert(hrDiversity).values([
      { location: "MM1", permanentTotal: 347, womenCount: 38 },
      { location: "MM2", permanentTotal: 103, womenCount: 11 },
      { location: "Bawal", permanentTotal: 70, womenCount: 7 },
      { location: "MWC", permanentTotal: 38, womenCount: 5 },
    ]);
  }

  const [deptCount] = await db.select({ value: count() }).from(hrDepartments);
  if ((deptCount?.value ?? 0) === 0) {
    // Sums: headcount = 351, newPositions = 29, replacements = 27 (total 56 hires), leavers = 23
    await db.insert(hrDepartments).values([
      { department: "Engineering & R&D", headcount: 92, newPositions: 10, replacements: 6, leavers: 5 },
      { department: "Operations & Quality", headcount: 74, newPositions: 6, replacements: 7, leavers: 6 },
      { department: "Finance & Accounts", headcount: 46, newPositions: 2, replacements: 4, leavers: 3 },
      { department: "Supply Chain & Purchase", headcount: 41, newPositions: 4, replacements: 3, leavers: 3 },
      { department: "Sales & Marketing", headcount: 38, newPositions: 3, replacements: 3, leavers: 3 },
      { department: "IT & Digital Systems", headcount: 32, newPositions: 3, replacements: 2, leavers: 2 },
      { department: "HR & Administration", headcount: 28, newPositions: 1, replacements: 2, leavers: 1 },
    ]);
  }

  const [erCount] = await db.select({ value: count() }).from(hrExitReasons);
  if ((erCount?.value ?? 0) === 0) {
    // Total corporate leavers = 23; 17 left for a better opportunity
    await db.insert(hrExitReasons).values([
      { reason: "Better opportunity", count: 17 },
      { reason: "Relocation / Personal", count: 3 },
      { reason: "Higher studies", count: 2 },
      { reason: "Retirement / Other", count: 1 },
    ]);
  }

  const [costCount] = await db.select({ value: count() }).from(hrCostSummary);
  if ((costCount?.value ?? 0) === 0) {
    await db.insert(hrCostSummary).values([
      { category: "Plant Payroll (Permanent)", annualCostLakhs: 1480, budgetLakhs: 1450, note: "Aggregated payroll across MM1, MM2, Bawal, MWC" },
      { category: "Temporary / Contract Labor", annualCostLakhs: 1960, budgetLakhs: 1840, note: "High share driven by Bawal (89%) and MM2 (70%)" },
      { category: "Corporate SEM Compensation", annualCostLakhs: 1210, budgetLakhs: 1200, note: "All corporate departments and group companies" },
      { category: "Recruitment & Onboarding", annualCostLakhs: 142, budgetLakhs: 120, note: "Includes 56 corporate hires and plant churn replacements" },
      { category: "Training & Safety", annualCostLakhs: 68, budgetLakhs: 75, note: "Shop-floor safety, onboarding, and leadership programs" },
      { category: "Welfare & Statutory", annualCostLakhs: 295, budgetLakhs: 290, note: "PF, ESI, canteen, transport, and medical benefits" },
    ]);
  }

  const [obsCount] = await db.select({ value: count() }).from(hrObservations);
  if ((obsCount?.value ?? 0) === 0) {
    await db.insert(hrObservations).values([
      {
        sortOrder: 1,
        text: "Bawal is the largest plant by exits: 1,335 leavers against 1,240 joiners in the year.",
        highlight: "Turnover hotspot",
      },
      {
        sortOrder: 2,
        text: "89% of Bawal and 70% of MM2 headcount are temporary; permanent strength is flat (Bawal 70, MM2 ~103).",
        highlight: "Workforce mix",
      },
      {
        sortOrder: 3,
        text: "MM2 absenteeism stayed 18%–28% against a 5% target, above target every month.",
        highlight: "Target breach",
      },
      {
        sortOrder: 4,
        text: "Corporate SEM grew 307 → 351; 56 hires planned/made in the department sheet (29 new positions, 27 replacements).",
        highlight: "Corporate growth",
      },
      {
        sortOrder: 5,
        text: "23 corporate leavers; 17 left for a better opportunity.",
        highlight: "Retention signal",
      },
    ]);
  }

  const [dqCount] = await db.select({ value: count() }).from(hrDataQualityChecks);
  if ((dqCount?.value ?? 0) === 0) {
    await db.insert(hrDataQualityChecks).values([
      {
        source: "Plant Monthly Headcount (MM1, MM2, Bawal, MWC)",
        status: "verified",
        recordsChecked: 48,
        note: "12 monthly snapshots validated for Apr'25–Mar'26 with zero gaps.",
        updatedAt: "Mar 2026",
      },
      {
        source: "Corporate SEM Department Tracker",
        status: "verified",
        recordsChecked: 351,
        note: "All 7 departments reconcile to Mar'26 total of 351 staff and 56 hires.",
        updatedAt: "Mar 2026",
      },
      {
        source: "Bawal Absenteeism Target Benchmark",
        status: "warning",
        recordsChecked: 12,
        note: "Monthly actuals are present (Mar'26: 13.0%), but no official target threshold is configured.",
        updatedAt: "Mar 2026",
      },
      {
        source: "MM1 & MWC Hiring / Exit Feed",
        status: "warning",
        recordsChecked: 24,
        note: "Overview additions/exits cover MM2, Bawal, and MCP only. MM1 full exit sheet pending sync.",
        updatedAt: "Mar 2026",
      },
      {
        source: "Privacy & PII Redaction Audit",
        status: "verified",
        recordsChecked: 100,
        note: "Aggregated counts only — no employee names, DOB, or individual salary values stored.",
        updatedAt: "Mar 2026",
      },
    ]);
  }
}
