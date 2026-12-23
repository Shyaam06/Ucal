import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  badge?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, badge = "FY 2025-26", actions }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-[24px] font-bold tracking-[-0.025em] text-zinc-900 sm:text-[26px]">
          {title}
        </h1>
        <p className="mt-1 text-[13px] text-zinc-500">{subtitle}</p>
      </div>
      <div className="flex items-center gap-2.5">
        {actions}
        <span className="inline-flex items-center rounded-full border border-brand-700/15 bg-brand-50 px-3.5 py-1 text-[12px] font-semibold text-brand-700">
          {badge}
        </span>
      </div>
    </header>
  );
}

export function LoadingCard({ label = "Loading analytics..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-2xl border border-zinc-200/70 bg-white py-20 text-sm text-zinc-500 shadow-soft">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-200 border-t-brand-700" />
      {label}
    </div>
  );
}
