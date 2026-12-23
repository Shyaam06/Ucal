import type { ReactNode } from "react";

interface KpiCardProps {
  title: string;
  value: string;
  badge?: string;
  badgeTone?: "emerald" | "amber" | "rose" | "teal" | "slate";
  caption?: string;
  extraLine?: string;
  icon?: ReactNode;
}

const BADGE_STYLES: Record<NonNullable<KpiCardProps["badgeTone"]>, string> = {
  emerald: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  rose: "bg-rose-50 text-rose-700",
  teal: "bg-brand-50 text-brand-700",
  slate: "bg-zinc-100 text-zinc-700",
};

export function KpiCard({
  title,
  value,
  badge,
  badgeTone = "slate",
  caption,
  extraLine,
  icon,
}: KpiCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-zinc-200/75 bg-white p-5 shadow-soft transition hover:border-zinc-300/80">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12.5px] font-medium leading-snug text-zinc-500">
          {title}
        </p>
        {icon && <div className="text-zinc-400">{icon}</div>}
      </div>

      <p className="mt-3 text-[28px] font-bold leading-none tracking-[-0.03em] text-zinc-900">
        {value}
      </p>

      <div className="mt-3.5 space-y-1.5">
        {(badge || caption) && (
          <div className="flex flex-wrap items-center gap-2">
            {badge && (
              <span
                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${BADGE_STYLES[badgeTone]}`}
              >
                {badge}
              </span>
            )}
            {caption && (
              <span className="text-[11.5px] text-zinc-500">{caption}</span>
            )}
          </div>
        )}
        {extraLine && (
          <p className="text-[11.5px] text-zinc-500">{extraLine}</p>
        )}
      </div>
    </div>
  );
}
