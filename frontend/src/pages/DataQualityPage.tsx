import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { KpiCard } from "../components/KpiCard";
import { LoadingCard, PageHeader } from "../components/PageHeader";
import { hrApi, type DataQualityRow } from "../lib/hrApi";

export function DataQualityPage() {
  const [data, setData] = useState<{
    checks: DataQualityRow[];
    summary: {
      totalChecks: number;
      verifiedCount: number;
      warningCount: number;
    };
  } | null>(null);

  useEffect(() => {
    hrApi.getDataQuality().then(setData).catch(() => {});
  }, []);

  if (!data) return <LoadingCard label="Loading data quality checks..." />;

  return (
    <div>
      <PageHeader
        title="Data Quality"
        subtitle="Source validation, benchmark completeness, and privacy redaction status"
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          title="Total Source Checks"
          value={data.summary.totalChecks.toString()}
          badge="FY 2025-26"
          badgeTone="slate"
        />
        <KpiCard
          title="Verified Sources"
          value={data.summary.verifiedCount.toString()}
          badge="Healthy"
          badgeTone="emerald"
        />
        <KpiCard
          title="Warnings / Missing Targets"
          value={data.summary.warningCount.toString()}
          badge="Review needed"
          badgeTone="amber"
        />
      </section>

      <section className="mt-5 space-y-3">
        {data.checks.map((check) => {
          const isOk = check.status === "verified";
          return (
            <div
              key={check.id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-zinc-200/75 bg-white p-5 shadow-soft"
            >
              <div className="flex items-start gap-3.5">
                {isOk ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                )}
                <div>
                  <h3 className="text-[14px] font-semibold text-zinc-900">
                    {check.source}
                  </h3>
                  <p className="mt-1 text-[13px] text-zinc-500">{check.note}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-[12px]">
                <span className="text-zinc-400">
                  {check.recordsChecked} records &middot; {check.updatedAt}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${
                    isOk
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {check.status}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-brand-700/15 bg-brand-50/70 p-5 text-[13px] text-brand-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
        <p>
          <strong>Privacy compliance confirmed:</strong> This HR workspace
          displays aggregated metrics only. No individual employee names, dates
          of birth, or personal salary figures are exposed in the API or UI.
        </p>
      </div>
    </div>
  );
}
