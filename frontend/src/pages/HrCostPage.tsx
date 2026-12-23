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
import { hrApi, type CostRow } from "../lib/hrApi";

export function HrCostPage() {
  const [data, setData] = useState<{
    categories: CostRow[];
    totals: {
      annualCostLakhs: number;
      budgetLakhs: number;
      varianceLakhs: number;
    };
  } | null>(null);

  useEffect(() => {
    hrApi.getCost().then(setData).catch(() => {});
  }, []);

  if (!data) return <LoadingCard label="Loading aggregated HR cost..." />;

  const toCrores = (lakhs: number) => `₹${(lakhs / 100).toFixed(2)} Cr`;
  const chartData = data.categories.map((c) => ({
    name: c.category.split(" ")[0],
    fullName: c.category,
    actual: c.annualCostLakhs,
    budget: c.budgetLakhs,
  }));

  return (
    <div>
      <PageHeader
        title="HR Cost"
        subtitle="Aggregated annual cost categories in INR · No individual salary data shown"
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          title="Total HR Spend (FY 2025-26)"
          value={toCrores(data.totals.annualCostLakhs)}
          badge="Aggregated"
          badgeTone="teal"
          caption={`${data.totals.annualCostLakhs.toLocaleString("en-IN")} Lakhs`}
        />
        <KpiCard
          title="Annual Budget"
          value={toCrores(data.totals.budgetLakhs)}
          badge="FY Plan"
          badgeTone="slate"
        />
        <KpiCard
          title="Budget Variance"
          value={`${data.totals.varianceLakhs >= 0 ? "+" : ""}₹${data.totals.varianceLakhs}L`}
          badge={data.totals.varianceLakhs > 0 ? "Over budget" : "Under budget"}
          badgeTone={data.totals.varianceLakhs > 0 ? "amber" : "emerald"}
        />
      </section>

      <section className="mt-5 rounded-2xl border border-zinc-200/75 bg-white p-6 shadow-soft">
        <h2 className="text-[15.5px] font-semibold text-zinc-900">
          Budget vs actual spend (₹ Lakhs)
        </h2>
        <div className="mt-4 h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -4, bottom: 0 }}>
              <CartesianGrid stroke="#ECEFF2" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={{ stroke: "#E2E8F0" }} tickLine={false} />
              <YAxis tick={{ fontSize: 11.5, fill: "#64748B" }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val) =>
                  typeof val === "number"
                    ? `₹${val.toLocaleString("en-IN")}L`
                    : String(val ?? "")
                }
                contentStyle={{
                  backgroundColor: "#122925",
                  border: "none",
                  borderRadius: "10px",
                  color: "#fff",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="budget" name="Budget (₹L)" fill="#94A3B8" radius={[5, 5, 0, 0]} maxBarSize={36} />
              <Bar dataKey="actual" name="Actual (₹L)" fill="#0F4C45" radius={[5, 5, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-200/70">
          <table className="w-full min-w-[600px] text-left text-[13px]">
            <thead className="bg-zinc-50 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 text-right font-medium">Actual (₹L)</th>
                <th className="px-4 py-3 text-right font-medium">Budget (₹L)</th>
                <th className="px-4 py-3 text-right font-medium">Share</th>
                <th className="px-4 py-3 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {data.categories.map((row) => (
                <tr key={row.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {row.category}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-zinc-900">
                    {row.annualCostLakhs.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-zinc-600">
                    {row.budgetLakhs.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-brand-700">
                    {row.sharePct}%
                  </td>
                  <td className="px-4 py-3 text-zinc-500">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
