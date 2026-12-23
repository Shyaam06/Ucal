import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { KpiCard } from "../components/KpiCard";
import { LoadingCard, PageHeader } from "../components/PageHeader";
import { hrApi, type DepartmentRow } from "../lib/hrApi";

export function DepartmentsPage() {
  const [data, setData] = useState<{
    departments: DepartmentRow[];
    totals: {
      headcount: number;
      newPositions: number;
      replacements: number;
      leavers: number;
    };
  } | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    hrApi.getDepartments().then(setData).catch(() => {});
  }, []);

  if (!data) return <LoadingCard label="Loading department breakdown..." />;

  const filtered = data.departments.filter((d) =>
    d.department.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div>
      <PageHeader
        title="Departments"
        subtitle="Corporate SEM headcount, new hires, replacements, and exits"
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Corporate SEM Total"
          value={data.totals.headcount.toString()}
          badge="7 Departments"
          badgeTone="teal"
        />
        <KpiCard
          title="New Positions"
          value={data.totals.newPositions.toString()}
          badge="Planned / Made"
          badgeTone="emerald"
        />
        <KpiCard
          title="Replacements"
          value={data.totals.replacements.toString()}
          badge="Total 56 hires"
          badgeTone="slate"
        />
        <KpiCard
          title="Department Leavers"
          value={data.totals.leavers.toString()}
          badge="17 better opp."
          badgeTone="amber"
        />
      </section>

      <section className="mt-5 rounded-2xl border border-zinc-200/75 bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15.5px] font-semibold text-zinc-900">
              Department sheet summary
            </h2>
            <p className="mt-0.5 text-[12px] text-zinc-500">
              Aggregated counts only — no employee names included
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search department..."
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 py-1.5 pl-9 pr-3 text-[13px] text-zinc-900 outline-none focus:border-brand-700 focus:bg-white"
            />
          </div>
        </div>

        <div className="mt-5 overflow-x-auto rounded-xl border border-zinc-200/70">
          <table className="w-full min-w-[580px] text-left text-[13px]">
            <thead className="bg-zinc-50 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Department</th>
                <th className="px-4 py-3 text-right font-medium">Headcount</th>
                <th className="px-4 py-3 text-right font-medium">New Positions</th>
                <th className="px-4 py-3 text-right font-medium">Replacements</th>
                <th className="px-4 py-3 text-right font-medium">Total Hires</th>
                <th className="px-4 py-3 text-right font-medium">Leavers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((dept) => (
                <tr key={dept.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {dept.department}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-zinc-900">
                    {dept.headcount}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-emerald-700">
                    {dept.newPositions}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-zinc-700">
                    {dept.replacements}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-zinc-800">
                    {dept.newPositions + dept.replacements}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-amber-700">
                    {dept.leavers}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-zinc-400">
                    No matching departments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
