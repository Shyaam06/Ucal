import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KpiCard } from "../components/KpiCard";
import { LoadingCard, PageHeader } from "../components/PageHeader";
import { hrApi, type AbsenteeismRow } from "../lib/hrApi";

export function AbsenteeismPage() {
  const [rows, setRows] = useState<AbsenteeismRow[] | null>(null);

  useEffect(() => {
    hrApi.getAbsenteeism().then((r) => setRows(r.monthly)).catch(() => {});
  }, []);

  if (!rows) return <LoadingCard label="Loading absenteeism trends..." />;

  const latest = rows[rows.length - 1];
  const avgMm2 = (rows.reduce((s, r) => s + r.mm2Rate, 0) / rows.length).toFixed(1);
  const avgBawal = (rows.reduce((s, r) => s + r.bawalRate, 0) / rows.length).toFixed(1);

  return (
    <div>
      <PageHeader
        title="Absenteeism"
        subtitle="Monthly absenteeism rate vs 5% target threshold · Apr'25 – Mar'26"
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          title="MM2 Absenteeism (Mar'26)"
          value={`${latest.mm2Rate.toFixed(1)}%`}
          badge="Target 5%"
          badgeTone="rose"
          caption="Above target every month"
        />
        <KpiCard
          title="MM2 12-Month Average"
          value={`${avgMm2}%`}
          badge="18%–28% range"
          badgeTone="amber"
        />
        <KpiCard
          title="Bawal Absenteeism (Mar'26)"
          value={`${latest.bawalRate.toFixed(1)}%`}
          badge={`Avg ${avgBawal}%`}
          badgeTone="slate"
          caption="No target benchmark set"
        />
      </section>

      <section className="mt-5 rounded-2xl border border-zinc-200/75 bg-white p-6 shadow-soft">
        <h2 className="text-[15.5px] font-semibold text-zinc-900">
          Monthly absenteeism trend (%)
        </h2>
        <p className="mt-0.5 text-[12px] text-zinc-500">
          Dashed line indicates the 5% target for MM2
        </p>

        <div className="mt-5 h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="#ECEFF2" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11.5, fill: "#64748B" }} axisLine={{ stroke: "#E2E8F0" }} tickLine={false} />
              <YAxis domain={[0, 32]} unit="%" tick={{ fontSize: 11.5, fill: "#64748B" }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(value) =>
                  typeof value === "number" ? `${value.toFixed(1)}%` : String(value ?? "")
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
              <ReferenceLine
                y={5}
                stroke="#E11D48"
                strokeDasharray="5 5"
                label={{ value: "Target 5%", position: "right", fill: "#E11D48", fontSize: 11 }}
              />
              <Line type="monotone" dataKey="mm2Rate" name="MM2" stroke="#C27803" strokeWidth={2.4} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="bawalRate" name="Bawal" stroke="#0F4C45" strokeWidth={2.4} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
