import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KpiCard } from "../components/KpiCard";
import { LoadingCard, PageHeader } from "../components/PageHeader";
import { hrApi, type ExitReasonRow, type HiringExitRow } from "../lib/hrApi";

export function HiringExitsPage() {
  const [data, setData] = useState<{
    plants: HiringExitRow[];
    exitReasons: ExitReasonRow[];
    totals: {
      joiners: number;
      leavers: number;
      newPositions: number;
      replacements: number;
      corporateLeavers: number;
    };
  } | null>(null);

  useEffect(() => {
    hrApi.getHiringExits().then(setData).catch(() => {});
  }, []);

  if (!data) return <LoadingCard label="Loading hiring & exits..." />;

  const net = data.totals.joiners - data.totals.leavers;
  const maxReason = Math.max(...data.exitReasons.map((r) => r.count), 1);

  return (
    <div>
      <PageHeader
        title="Hiring & Exits"
        subtitle="Annual additions, separations, and corporate exit drivers · FY 2025-26"
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Plant Joiners (MM2, Bawal, MCP)"
          value={data.totals.joiners.toLocaleString("en-IN")}
          badge="12-month total"
          badgeTone="emerald"
        />
        <KpiCard
          title="Plant Exits (MM2, Bawal, MCP)"
          value={data.totals.leavers.toLocaleString("en-IN")}
          badge={`Net ${net}`}
          badgeTone="amber"
        />
        <KpiCard
          title="Corporate Hires (Planned / Made)"
          value={`${data.totals.newPositions + data.totals.replacements}`}
          badge={`${data.totals.newPositions} new`}
          badgeTone="teal"
          caption={`${data.totals.replacements} replacements`}
        />
        <KpiCard
          title="Corporate Leavers"
          value={`${data.totals.corporateLeavers}`}
          badge="17 better opp."
          badgeTone="rose"
        />
      </section>

      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-zinc-200/75 bg-white p-6 shadow-soft">
          <h2 className="text-[15.5px] font-semibold text-zinc-900">
            Joiners vs leavers by plant
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500">
            Bawal represents the largest share of churn (1,335 exits vs 1,240 joiners)
          </p>
          <div className="mt-4 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.plants} margin={{ top: 10, right: 8, left: -6, bottom: 0 }}>
                <CartesianGrid stroke="#ECEFF2" vertical={false} />
                <XAxis dataKey="location" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={{ stroke: "#E2E8F0" }} tickLine={false} />
                <YAxis tick={{ fontSize: 11.5, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#122925",
                    border: "none",
                    borderRadius: "10px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="joiners" name="Joiners" fill="#149B8F" radius={[5, 5, 0, 0]} maxBarSize={44} />
                <Bar dataKey="leavers" name="Leavers" fill="#C27803" radius={[5, 5, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/75 bg-white p-6 shadow-soft">
          <h2 className="text-[15.5px] font-semibold text-zinc-900">
            Corporate exit reasons
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500">
            {data.totals.corporateLeavers} total corporate separations
          </p>
          <div className="mt-6 space-y-5">
            {data.exitReasons.map((item) => (
              <div key={item.reason}>
                <div className="mb-1.5 flex items-center justify-between text-[13px]">
                  <span className="font-medium text-zinc-700">{item.reason}</span>
                  <span className="font-semibold tabular-nums text-zinc-900">
                    {item.count}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-brand-700"
                    style={{ width: `${Math.round((item.count / maxReason) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
