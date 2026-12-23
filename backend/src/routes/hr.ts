import { Router } from "express";
import { asc } from "drizzle-orm";
import { db } from "../db";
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
} from "../db/schema";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

router.get("/overview", async (_req, res, next) => {
  try {
    const [monthly, hiringExits, absenteeism, diversity, observations] =
      await Promise.all([
        db
          .select()
          .from(hrMonthlyHeadcount)
          .orderBy(asc(hrMonthlyHeadcount.monthIndex)),
        db.select().from(hrHiringExits),
        db.select().from(hrAbsenteeism).orderBy(asc(hrAbsenteeism.monthIndex)),
        db.select().from(hrDiversity),
        db.select().from(hrObservations).orderBy(asc(hrObservations.sortOrder)),
      ]);

    const firstMonth = monthly[0];
    const latestMonth = monthly[monthly.length - 1];

    const plantFirst = firstMonth
      ? firstMonth.mm1 + firstMonth.mm2 + firstMonth.bawal + firstMonth.mahindraCity
      : 0;
    const plantLatest = latestMonth
      ? latestMonth.mm1 + latestMonth.mm2 + latestMonth.bawal + latestMonth.mahindraCity
      : 0;
    const plantGrowthPct = plantFirst
      ? Number((((plantLatest - plantFirst) / plantFirst) * 100).toFixed(1))
      : 0;

    const corpFirst = firstMonth?.corporateSem ?? 0;
    const corpLatest = latestMonth?.corporateSem ?? 0;
    const corpGrowthPct = corpFirst
      ? Number((((corpLatest - corpFirst) / corpFirst) * 100).toFixed(1))
      : 0;

    const totalJoiners = hiringExits.reduce((sum, row) => sum + row.joiners, 0);
    const totalLeavers = hiringExits.reduce((sum, row) => sum + row.leavers, 0);

    const latestAbs = absenteeism[absenteeism.length - 1];

    const permTotal = diversity.reduce((sum, row) => sum + row.permanentTotal, 0);
    const womenTotal = diversity.reduce((sum, row) => sum + row.womenCount, 0);
    const femaleSharePct = permTotal
      ? Number(((womenTotal / permTotal) * 100).toFixed(1))
      : 0;

    const latestMix = latestMonth
      ? [
          { location: "MM1", count: latestMonth.mm1 },
          { location: "Bawal", count: latestMonth.bawal },
          { location: "MM2", count: latestMonth.mm2 },
          { location: "Mahindra City", count: latestMonth.mahindraCity },
        ].sort((a, b) => b.count - a.count)
      : [];

    res.json({
      fiscalYear: "FY 2025-26",
      period: "Apr'25 – Mar'26",
      kpis: {
        plantWorkforce: {
          current: plantLatest,
          baseline: plantFirst,
          growthPct: plantGrowthPct,
          label: "Mar'26",
        },
        corporateSem: {
          current: corpLatest,
          baseline: corpFirst,
          growthPct: corpGrowthPct,
          label: "Mar'26",
        },
        additionsExits: {
          joiners: totalJoiners,
          leavers: totalLeavers,
          net: totalJoiners - totalLeavers,
        },
        absenteeism: {
          mm2Rate: latestAbs?.mm2Rate ?? 0,
          bawalRate: latestAbs?.bawalRate ?? 0,
          target: latestAbs?.mm2Target ?? 5,
        },
        diversity: {
          sharePct: femaleSharePct,
          womenCount: womenTotal,
          permanentTotal: permTotal,
        },
      },
      monthly,
      latestMix,
      observations,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/headcount", async (_req, res, next) => {
  try {
    const [monthly, mix] = await Promise.all([
      db
        .select()
        .from(hrMonthlyHeadcount)
        .orderBy(asc(hrMonthlyHeadcount.monthIndex)),
      db.select().from(hrHiringExits),
    ]);
    res.json({ monthly, mix });
  } catch (err) {
    next(err);
  }
});

router.get("/hiring-exits", async (_req, res, next) => {
  try {
    const [plants, departments, exitReasons] = await Promise.all([
      db.select().from(hrHiringExits),
      db.select().from(hrDepartments),
      db.select().from(hrExitReasons),
    ]);
    const totals = {
      joiners: plants.reduce((s, r) => s + r.joiners, 0),
      leavers: plants.reduce((s, r) => s + r.leavers, 0),
      newPositions: departments.reduce((s, r) => s + r.newPositions, 0),
      replacements: departments.reduce((s, r) => s + r.replacements, 0),
      corporateLeavers: exitReasons.reduce((s, r) => s + r.count, 0),
    };
    res.json({ plants, exitReasons, totals });
  } catch (err) {
    next(err);
  }
});

router.get("/absenteeism", async (_req, res, next) => {
  try {
    const monthly = await db
      .select()
      .from(hrAbsenteeism)
      .orderBy(asc(hrAbsenteeism.monthIndex));
    res.json({ monthly });
  } catch (err) {
    next(err);
  }
});

router.get("/diversity", async (_req, res, next) => {
  try {
    const locations = await db.select().from(hrDiversity);
    const totalPermanent = locations.reduce((s, r) => s + r.permanentTotal, 0);
    const totalWomen = locations.reduce((s, r) => s + r.womenCount, 0);
    res.json({
      locations: locations.map((row) => ({
        ...row,
        menCount: row.permanentTotal - row.womenCount,
        femalePct: Number(((row.womenCount / row.permanentTotal) * 100).toFixed(1)),
      })),
      totals: {
        permanentTotal: totalPermanent,
        womenCount: totalWomen,
        menCount: totalPermanent - totalWomen,
        femalePct: totalPermanent
          ? Number(((totalWomen / totalPermanent) * 100).toFixed(1))
          : 0,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/departments", async (_req, res, next) => {
  try {
    const departments = await db.select().from(hrDepartments);
    const totals = {
      headcount: departments.reduce((s, r) => s + r.headcount, 0),
      newPositions: departments.reduce((s, r) => s + r.newPositions, 0),
      replacements: departments.reduce((s, r) => s + r.replacements, 0),
      leavers: departments.reduce((s, r) => s + r.leavers, 0),
    };
    res.json({ departments, totals });
  } catch (err) {
    next(err);
  }
});

router.get("/cost", async (_req, res, next) => {
  try {
    const categories = await db.select().from(hrCostSummary);
    const totalAnnualLakhs = categories.reduce((s, r) => s + r.annualCostLakhs, 0);
    const totalBudgetLakhs = categories.reduce((s, r) => s + r.budgetLakhs, 0);
    res.json({
      categories: categories.map((row) => ({
        ...row,
        varianceLakhs: Number((row.annualCostLakhs - row.budgetLakhs).toFixed(1)),
        sharePct: totalAnnualLakhs
          ? Number(((row.annualCostLakhs / totalAnnualLakhs) * 100).toFixed(1))
          : 0,
      })),
      totals: {
        annualCostLakhs: Number(totalAnnualLakhs.toFixed(1)),
        budgetLakhs: Number(totalBudgetLakhs.toFixed(1)),
        varianceLakhs: Number((totalAnnualLakhs - totalBudgetLakhs).toFixed(1)),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/data-quality", async (_req, res, next) => {
  try {
    const checks = await db.select().from(hrDataQualityChecks);
    const verifiedCount = checks.filter((c) => c.status === "verified").length;
    const warningCount = checks.filter((c) => c.status === "warning").length;
    res.json({
      checks,
      summary: {
        totalChecks: checks.length,
        verifiedCount,
        warningCount,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
