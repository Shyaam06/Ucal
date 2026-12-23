const API_BASE = import.meta.env.VITE_API_URL ?? "";

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return (await response.json()) as T;
}

export interface MonthlyHeadcountRow {
  id: number;
  month: string;
  monthIndex: number;
  mm1: number;
  mm2: number;
  bawal: number;
  mahindraCity: number;
  corporateSem: number;
}

export interface HiringExitRow {
  id: number;
  location: string;
  joiners: number;
  leavers: number;
  permanentCount: number;
  temporaryCount: number;
}

export interface AbsenteeismRow {
  id: number;
  month: string;
  monthIndex: number;
  mm2Rate: number;
  bawalRate: number;
  mm2Target: number;
}

export interface DiversityRow {
  id: number;
  location: string;
  permanentTotal: number;
  womenCount: number;
  menCount: number;
  femalePct: number;
}

export interface DepartmentRow {
  id: number;
  department: string;
  headcount: number;
  newPositions: number;
  replacements: number;
  leavers: number;
}

export interface ExitReasonRow {
  id: number;
  reason: string;
  count: number;
}

export interface CostRow {
  id: number;
  category: string;
  annualCostLakhs: number;
  budgetLakhs: number;
  varianceLakhs: number;
  sharePct: number;
  note: string;
}

export interface ObservationRow {
  id: number;
  sortOrder: number;
  text: string;
  highlight: string | null;
}

export interface DataQualityRow {
  id: number;
  source: string;
  status: "verified" | "warning";
  recordsChecked: number;
  note: string;
  updatedAt: string;
}

export interface HrOverviewData {
  fiscalYear: string;
  period: string;
  kpis: {
    plantWorkforce: {
      current: number;
      baseline: number;
      growthPct: number;
      label: string;
    };
    corporateSem: {
      current: number;
      baseline: number;
      growthPct: number;
      label: string;
    };
    additionsExits: {
      joiners: number;
      leavers: number;
      net: number;
    };
    absenteeism: {
      mm2Rate: number;
      bawalRate: number;
      target: number;
    };
    diversity: {
      sharePct: number;
      womenCount: number;
      permanentTotal: number;
    };
  };
  monthly: MonthlyHeadcountRow[];
  latestMix: { location: string; count: number }[];
  observations: ObservationRow[];
}

export const hrApi = {
  getOverview: () => fetchJson<HrOverviewData>("/api/hr/overview"),
  getHeadcount: () =>
    fetchJson<{ monthly: MonthlyHeadcountRow[]; mix: HiringExitRow[] }>(
      "/api/hr/headcount"
    ),
  getHiringExits: () =>
    fetchJson<{
      plants: HiringExitRow[];
      exitReasons: ExitReasonRow[];
      totals: {
        joiners: number;
        leavers: number;
        newPositions: number;
        replacements: number;
        corporateLeavers: number;
      };
    }>("/api/hr/hiring-exits"),
  getAbsenteeism: () =>
    fetchJson<{ monthly: AbsenteeismRow[] }>("/api/hr/absenteeism"),
  getDiversity: () =>
    fetchJson<{
      locations: DiversityRow[];
      totals: {
        permanentTotal: number;
        womenCount: number;
        menCount: number;
        femalePct: number;
      };
    }>("/api/hr/diversity"),
  getDepartments: () =>
    fetchJson<{
      departments: DepartmentRow[];
      totals: {
        headcount: number;
        newPositions: number;
        replacements: number;
        leavers: number;
      };
    }>("/api/hr/departments"),
  getCost: () =>
    fetchJson<{
      categories: CostRow[];
      totals: {
        annualCostLakhs: number;
        budgetLakhs: number;
        varianceLakhs: number;
      };
    }>("/api/hr/cost"),
  getDataQuality: () =>
    fetchJson<{
      checks: DataQualityRow[];
      summary: {
        totalChecks: number;
        verifiedCount: number;
        warningCount: number;
      };
    }>("/api/hr/data-quality"),
};
