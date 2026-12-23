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
import { hrApi, type DiversityRow } from "../lib/hrApi";

export function DiversityPage() {
  const [data, setData] = useState<{
    locations: DiversityRow[];
    totals: {
      permanentTotal: number;
      womenCount: number;
      menCount: number;
      femalePct: number;
    };
  } | null>(null);

  useEffect(() => {
    hrApi.getDiversity().then(setData).catch(() => {});
  }, []);

  if (!data) return <LoadingCard label="Loading diversity metrics..." />;

  return (
    <div>
      <PageHeader
        title="Diversity"
        subtitle="Gender representation across permanent roles (MM1, MM2, Bawal, MWC)"
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          title="Female Share – Permanent Roles"
          value={`${data.totals.femalePct.toFixed(1)}%`}
          badge={`${data.totals.womenCount} women`}
          badgeTone="teal"
          caption={`of ${data.totals.permanentTotal}`}
        />
        <KpiCard
          title="Permanent Women Employees"
          value={data.totals.womenCount.toString()}
          badge="4 Locations"
          badgeTone="emerald"
        />
        <KpiCard
          title="Permanent Men Employees"
          value={data.totals.menCount.toString()}
          badge={`${(100 - data.totals.femalePct).toFixed(1)}% share`}
          badgeTone="slate"
        />
      </section>

      <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-zinc-200/75 bg-white p-6 shadow-soft">
          <h2 className="text-[15.5px] font-semibold text-zinc-900">
            Permanent workforce by location
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500">
            Aggregated headcount split
          </p>
          <div className="mt-4 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.locations} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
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
                <Bar dataKey="menCount" name="Men" stackId="a" fill="#0F4C45" maxBarSize={54} />
                <Bar dataKey="womenCount" name="Women" stackId="a" fill="#149B8F" radius={[5, 5, 0, 0]} maxBarSize={54} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/75 bg-white p-6 shadow-soft">
          <h2 className="text-[15.5px] font-semibold text-zinc-900">
            Female share breakdown
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500">
            Percentage of permanent strength per plant
          </p>

          <div className="mt-6 space-y-5">
            {data.locations.map((loc) => (
              <div key={loc.location}>
                <div className="mb-1.5 flex items-center justify-between text-[13px]">
                  <span className="font-medium text-zinc-700">{loc.location}</span>
                  <span className="text-zinc-500">
                    <strong className="font-semibold text-zinc-900">
                      {loc.femalePct.toFixed(1)}%
                    </strong>{" "}
                    ({loc.womenCount}/{loc.permanentTotal})
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-brand-600"
                    style={{ width: `${Math.min(100, loc.femalePct * 4)}%` }}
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
