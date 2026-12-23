import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";

function formatDateTime(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function ProfilePage() {
  const { user } = useAuth();

  const initials = (user?.name ?? user?.email ?? "U")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="w-full">
      <PageHeader
        title="User Profile"
        subtitle="Account identity and details"
        badge="Active Account"
        actions={
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-[12px] font-medium text-zinc-700 transition hover:bg-zinc-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Overview
          </Link>
        }
      />

      {/* Full-width Profile Card aligned with header */}
      <section className="w-full rounded-2xl border border-zinc-200/75 bg-white p-6 shadow-soft sm:p-8">
        {/* Identity Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-6">
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-20 w-20 rounded-full border border-zinc-200 object-cover shadow-sm"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-700 text-2xl font-bold text-white shadow-sm">
                {initials}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
                  {user?.name ?? "Workspace Member"}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-500">{user?.email}</p>
            </div>
          </div>

          <span className="inline-flex items-center rounded-full border border-brand-700/15 bg-brand-50 px-3.5 py-1 text-[12px] font-semibold text-brand-700">
            UCAL HR Workspace &middot; FY 2025-26
          </span>
        </div>

        {/* Balanced 3x2 Account Details Grid */}
        <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-zinc-200/70 bg-surface-canvas/60 p-4">
            <dt className="flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-500">
              <UserIcon className="h-3.5 w-3.5 text-zinc-400" />
              Full Name
            </dt>
            <dd className="mt-2 text-[14.5px] font-semibold text-zinc-900">
              {user?.name ?? "—"}
            </dd>
          </div>

          <div className="rounded-xl border border-zinc-200/70 bg-surface-canvas/60 p-4">
            <dt className="flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-500">
              <Mail className="h-3.5 w-3.5 text-zinc-400" />
              Gmail Address
            </dt>
            <dd className="mt-2 truncate text-[14.5px] font-semibold text-zinc-900">
              {user?.email ?? "—"}
            </dd>
          </div>

          <div className="rounded-xl border border-zinc-200/70 bg-surface-canvas/60 p-4">
            <dt className="flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-500">
              <BadgeCheck className="h-3.5 w-3.5 text-zinc-400" />
              Workspace Access
            </dt>
            <dd className="mt-2 text-[14.5px] font-semibold text-zinc-900">
              Authorized Member
            </dd>
          </div>

          <div className="rounded-xl border border-zinc-200/70 bg-surface-canvas/60 p-4">
            <dt className="flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-500">
              <Calendar className="h-3.5 w-3.5 text-zinc-400" />
              Account Created
            </dt>
            <dd className="mt-2 text-[14px] font-semibold text-zinc-900">
              {formatDateTime(user?.createdAt)}
            </dd>
          </div>

          <div className="rounded-xl border border-zinc-200/70 bg-surface-canvas/60 p-4">
            <dt className="flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-500">
              <Clock className="h-3.5 w-3.5 text-zinc-400" />
              Last Sign-In
            </dt>
            <dd className="mt-2 text-[14px] font-semibold text-zinc-900">
              {formatDateTime(user?.lastLoginAt)}
            </dd>
          </div>

          <div className="rounded-xl border border-zinc-200/70 bg-surface-canvas/60 p-4">
            <dt className="flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" />
              Account ID
            </dt>
            <dd
              className="mt-2 truncate font-mono text-[12px] text-zinc-700"
              title={user?.id}
            >
              {user?.id ?? "—"}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
