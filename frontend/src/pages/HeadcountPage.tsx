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
import { hrApi, type HiringExitRow, type MonthlyHeadcountRow } from "../lib/hrApi";

export function HeadcountPage() {
  const [data, setData] = useState<{
    monthly: MonthlyHeadcountRow[];
    mix: HiringExitRow[];
  } | null>(null);
  const [selectedPlant, setSelectedPlant] = useState<
    "all" | "mm1" | "bawal" | "mm2" | "mahindraCity"
  >("all");

  useEffect(() => {
    hrApi.getHeadcount().then(setData).catch(() => {});
  }, []);

  if (!data) return <LoadingCard label="Loading headcount breakdown..." />;

  const latest = data.monthly[data.monthly.length - 1];
  const totalPlant = latest
    ? latest.mm1 + latest.bawal + latest.mm2 + latest.mahindraCity
    : 0;

  const permTempChart = data.mix.map((row) => {
    const total = row.permanentCount + row.temporaryCount;
    return {
      location: row.location,
      permanent: row.permanentCount,
      temporary: row.temporaryCount,
      tempPct: total ? Math.round((row.temporaryCount / total) * 100) : 0,
    };
  });

  const filteredMonthly = data.monthly.map((row) => {
    const total =
      selectedPlant === "all"
        ? row.mm1 + row.bawal + row.mm2 + row.mahindraCity
        : row[selectedPlant];
    return { month: row.month, headcount: total };
  });

  return (
    <div>
      <PageHeader
        title="Headcount"
        subtitle="Monthly plant strength and permanent vs temporary workforce mix"
        actions={
          <select
            value={selectedPlant}
            onChange={(e) =>
              setSelectedPlant(
                e.target.value as "all" | "mm1" | "bawal" | "mm2" | "mahindraCity"
              )
            }
            className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-[12.5px] font-medium text-zinc-700 outline-none focus:border-brand-700"
          >
            <option value="all">All Plants</option>
            <option value="mm1">MM1</option>
            <option value="bawal">Bawal</option>
            <option value="mm2">MM2</option>
            <option value="mahindraCity">Mahindra City</option>
          </select>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Total Plant Headcount (Mar'26)"
          value={totalPlant.toLocaleString("en-IN")}
          badge="4 Locations"
          badgeTone="teal"
        />
        <KpiCard
          title="Bawal Temporary Share"
          value="89%"
          badge="70 Permanent"
          badgeTone="amber"
          caption="543 temporary"
        />
        <KpiCard
          title="MM2 Temporary Share"
          value="70%"
          badge="103 Permanent"
          badgeTone="amber"
          caption="236 temporary"
        />
        <KpiCard
          title="Corporate SEM (Mar'26)"
          value={latest ? latest.corporateSem.toString() : "—"}
          badge="+44 YoY"
          badgeTone="emerald"
        />
      </section>

      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/75 bg-white p-6 shadow-soft">
          <h2 className="text-[15.5px] font-semibold text-zinc-900">
            Selected location trend
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500">
            Monthly strength (Apr&apos;25 – Mar&apos;26)
          </p>
          <div className="mt-4 h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredMonthly} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid stroke="#ECEFF2" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11.5, fill: "#64748B" }} axisLine={{ stroke: "#E2E8F0" }} tickLine={false} />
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
                <Bar dataKey="headcount" name="Headcount" fill="#0F4C45" radius={[5, 5, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/75 bg-white p-6 shadow-soft">
          <h2 className="text-[15.5px] font-semibold text-zinc-900">
            Permanent vs temporary mix
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500">
            Key plants with contract labor tracking
          </p>
          <div className="mt-4 h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={permTempChart} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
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
                <Bar dataKey="permanent" name="Permanent" stackId="a" fill="#0F4C45" radius={[0, 0, 4, 4]} maxBarSize={56} />
                <Bar dataKey="temporary" name="Temporary" stackId="a" fill="#149B8F" radius={[5, 5, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
