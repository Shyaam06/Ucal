import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Table2 } from "lucide-react";
import { KpiCard } from "../components/KpiCard";
import { LoadingCard, PageHeader } from "../components/PageHeader";
import { hrApi, type HrOverviewData } from "../lib/hrApi";

const PLANT_SERIES = [
  { key: "mm1", label: "MM1", color: "#0F4C45" },
  { key: "mm2", label: "MM2", color: "#C27803" },
  { key: "bawal", label: "Bawal", color: "#149B8F" },
  { key: "mahindraCity", label: "Mahindra City", color: "#7C3AED" },
] as const;

export function OverviewPage() {
  const [data, setData] = useState<HrOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [workforceView, setWorkforceView] = useState<"chart" | "table">("chart");
  const [corpView, setCorpView] = useState<"chart" | "table">("chart");

  useEffect(() => {
    let active = true;
    hrApi
      .getOverview()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setError("Could not load HR overview data.");
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  if (!data) {
    return <LoadingCard label="Loading HR overview..." />;
  }

  const { kpis, monthly, latestMix, observations } = data;
  const maxMix = Math.max(...latestMix.map((item) => item.count), 1);

  return (
    <div>
      <PageHeader
        title="Overview"
        subtitle={`Workforce snapshot across all locations · ${data.period}`}
        badge={data.fiscalYear}
      />

      {/* KPI Cards — 4 across on desktop + 5th card */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={`Plant workforce (${kpis.plantWorkforce.label})`}
          value={kpis.plantWorkforce.current.toLocaleString("en-IN")}
          badge={`▲ ${kpis.plantWorkforce.growthPct}%`}
          badgeTone="emerald"
          caption={`vs Apr'25 (${kpis.plantWorkforce.baseline.toLocaleString("en-IN")})`}
        />
        <KpiCard
          title={`Corporate staff – SEM (${kpis.corporateSem.label})`}
          value={kpis.corporateSem.current.toLocaleString("en-IN")}
          badge={`▲ ${kpis.corporateSem.growthPct}%`}
          badgeTone="emerald"
          caption={`vs Apr'25 (${kpis.corporateSem.baseline.toLocaleString("en-IN")})`}
        />
        <KpiCard
          title="Additions / exits (MM2, Bawal, MCP)"
          value={`${kpis.additionsExits.joiners.toLocaleString("en-IN")} / ${kpis.additionsExits.leavers.toLocaleString("en-IN")}`}
          badge={`Net ${kpis.additionsExits.net}`}
          badgeTone={kpis.additionsExits.net < 0 ? "amber" : "emerald"}
          caption="12-month total"
        />
        <KpiCard
          title="Absenteeism – MM2 (Mar'26)"
          value={`${kpis.absenteeism.mm2Rate.toFixed(1)}%`}
          badge={`Target ${kpis.absenteeism.target}%`}
          badgeTone="rose"
          extraLine={`Bawal ${kpis.absenteeism.bawalRate.toFixed(1)}% (no target set)`}
        />
        <KpiCard
          title="Female share – permanent roles"
          value={`${kpis.diversity.sharePct.toFixed(1)}%`}
          badge={`${kpis.diversity.womenCount} women`}
          badgeTone="teal"
          extraLine={`of ${kpis.diversity.permanentTotal} (MM1, MM2, Bawal, MWC)`}
        />
      </section>

      {/* Middle Row: Workforce by Location + Latest Mix */}
      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.85fr_1fr]">
        <div className="rounded-2xl border border-zinc-200/75 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[15.5px] font-semibold text-zinc-900">
                Workforce by location
              </h2>
              <p className="mt-0.5 text-[12px] text-zinc-500">
                Total headcount per month
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setWorkforceView((v) => (v === "chart" ? "table" : "chart"))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-[12px] font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              {workforceView === "chart" ? (
                <>
                  <Table2 className="h-3.5 w-3.5" />
                  Table view
                </>
              ) : (
                <>
                  <BarChart3 className="h-3.5 w-3.5" />
                  Chart view
                </>
              )}
            </button>
          </div>

          {workforceView === "chart" ? (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-zinc-600">
                {PLANT_SERIES.map((series) => (
                  <span key={series.key} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-[3px]"
                      style={{ backgroundColor: series.color }}
                    />
                    {series.label}
                  </span>
                ))}
              </div>

              <div className="mt-4 h-[265px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={monthly}
                    margin={{ top: 10, right: 12, left: -8, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="#ECEFF2"
                      strokeDasharray="0"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11.5, fill: "#64748B" }}
                      axisLine={{ stroke: "#E2E8F0" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11.5, fill: "#64748B" }}
                      axisLine={false}
                      tickLine={false}
                      domain={[0, 2000]}
                      ticks={[0, 500, 1000, 1500, 2000]}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#122925",
                        border: "none",
                        borderRadius: "10px",
                        color: "#FFFFFF",
                        fontSize: "12px",
                        boxShadow: "0 12px 24px rgba(15, 38, 34, 0.25)",
                      }}
                      itemStyle={{ color: "#FFFFFF", padding: "1px 0" }}
                      labelStyle={{
                        color: "#A7F3D0",
                        fontWeight: 600,
                        marginBottom: "4px",
                      }}
                    />
                    {PLANT_SERIES.map((series) => (
                      <Line
                        key={series.key}
                        type="monotone"
                        dataKey={series.key}
                        name={series.label}
                        stroke={series.color}
                        strokeWidth={2.2}
                        dot={false}
                        activeDot={{ r: 4.5, strokeWidth: 0 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className="mt-4 max-h-[290px] overflow-auto rounded-xl border border-zinc-200/70">
              <table className="w-full min-w-[480px] text-left text-[12.5px]">
                <thead className="sticky top-0 bg-zinc-50 text-zinc-500">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Month</th>
                    <th className="px-4 py-2.5 text-right font-medium">MM1</th>
                    <th className="px-4 py-2.5 text-right font-medium">Bawal</th>
                    <th className="px-4 py-2.5 text-right font-medium">MM2</th>
                    <th className="px-4 py-2.5 text-right font-medium">
                      Mahindra City
                    </th>
                    <th className="px-4 py-2.5 text-right font-semibold text-zinc-700">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {monthly.map((row) => (
                    <tr key={row.month} className="hover:bg-zinc-50/70">
                      <td className="px-4 py-2 font-medium text-zinc-900">
                        {row.month}
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums text-zinc-700">
                        {row.mm1.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums text-zinc-700">
                        {row.bawal.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums text-zinc-700">
                        {row.mm2.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums text-zinc-700">
                        {row.mahindraCity.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-2 text-right font-semibold tabular-nums text-zinc-900">
                        {(
                          row.mm1 +
                          row.bawal +
                          row.mm2 +
                          row.mahindraCity
                        ).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Latest Mix by Location */}
        <div className="rounded-2xl border border-zinc-200/75 bg-white p-5 shadow-soft sm:p-6">
          <h2 className="text-[15.5px] font-semibold text-zinc-900">
            Latest mix by location
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500">Mar&apos;26 headcount</p>

          <div className="mt-6 space-y-5">
            {latestMix.map((item) => {
              const widthPct = Math.max(4, Math.round((item.count / maxMix) * 100));
              return (
                <div
                  key={item.location}
                  className="grid grid-cols-[112px_1fr_48px] items-center gap-3 text-[13px]"
                >
                  <span className="truncate font-medium text-zinc-700">
                    {item.location}
                  </span>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-brand-700 transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <span className="text-right font-semibold tabular-nums text-zinc-900">
                    {item.count.toLocaleString("en-IN")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Row: Corporate Staff SEM + Key Observations */}
      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/75 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[15.5px] font-semibold text-zinc-900">
                Corporate staff (SEM) headcount
              </h2>
              <p className="mt-0.5 text-[12px] text-zinc-500">
                All departments + group companies
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCorpView((v) => (v === "chart" ? "table" : "chart"))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-[12px] font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              {corpView === "chart" ? (
                <>
                  <Table2 className="h-3.5 w-3.5" />
                  Table view
                </>
              ) : (
                <>
                  <BarChart3 className="h-3.5 w-3.5" />
                  Chart view
                </>
              )}
            </button>
          </div>

          {corpView === "chart" ? (
            <div className="mt-5 h-[245px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthly}
                  margin={{ top: 10, right: 8, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="#ECEFF2"
                    strokeDasharray="0"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11.5, fill: "#64748B" }}
                    axisLine={{ stroke: "#E2E8F0" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11.5, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 400]}
                    ticks={[0, 100, 200, 300, 400]}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(15, 76, 69, 0.08)" }}
                    contentStyle={{
                      backgroundColor: "#122925",
                      border: "none",
                      borderRadius: "10px",
                      color: "#FFFFFF",
                      fontSize: "12px",
                      boxShadow: "0 12px 24px rgba(15, 38, 34, 0.25)",
                    }}
                    itemStyle={{ color: "#FFFFFF" }}
                    labelStyle={{
                      color: "#A7F3D0",
                      fontWeight: 600,
                      marginBottom: "2px",
                    }}
                  />
                  <Bar
                    dataKey="corporateSem"
                    name="Headcount"
                    fill="#0F5C53"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4 max-h-[245px] overflow-auto rounded-xl border border-zinc-200/70">
              <table className="w-full text-left text-[12.5px]">
                <thead className="sticky top-0 bg-zinc-50 text-zinc-500">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Month</th>
                    <th className="px-4 py-2.5 text-right font-medium">
                      Corporate SEM
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {monthly.map((row) => (
                    <tr key={row.month} className="hover:bg-zinc-50/70">
                      <td className="px-4 py-2 font-medium text-zinc-900">
                        {row.month}
                      </td>
                      <td className="px-4 py-2 text-right font-semibold tabular-nums text-zinc-800">
                        {row.corporateSem}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Key Observations */}
        <div className="rounded-2xl border border-zinc-200/75 bg-white p-5 shadow-soft sm:p-6">
          <h2 className="text-[15.5px] font-semibold text-zinc-900">
            Key observations
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500">
            Auto-derived from the files
          </p>

          <ul className="mt-5 space-y-3.5 text-[13px] leading-relaxed text-zinc-700">
            {observations.map((obs) => (
              <li key={obs.id} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-700" />
                <span>{obs.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
