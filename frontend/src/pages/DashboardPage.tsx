import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRightLeft,
  CalendarDays,
  CircleDot,
  Home,
  IndianRupee,
  LayoutGrid,
  LogOut,
  Menu,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface NavItem {
  to: string;
  label: string;
  icon: typeof Home;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "Overview", icon: Home, end: true },
  { to: "/dashboard/headcount", label: "Headcount", icon: Users },
  { to: "/dashboard/hiring-exits", label: "Hiring & Exits", icon: ArrowRightLeft },
  { to: "/dashboard/absenteeism", label: "Absenteeism", icon: CalendarDays },
  { to: "/dashboard/diversity", label: "Diversity", icon: CircleDot },
  { to: "/dashboard/departments", label: "Departments", icon: LayoutGrid },
  { to: "/dashboard/hr-cost", label: "HR Cost", icon: IndianRupee },
  { to: "/dashboard/data-quality", label: "Data Quality", icon: AlertTriangle },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const desktopMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const inDesktop = desktopMenuRef.current?.contains(target) ?? false;
      const inMobile = mobileMenuRef.current?.contains(target) ?? false;
      if (!inDesktop && !inMobile) {
        setMenuOpen(false);
        setConfirmSignOut(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logout();
      navigate("/", { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  function toggleProfileMenu() {
    setMenuOpen((open) => {
      if (open) setConfirmSignOut(false);
      return !open;
    });
  }

  const initials = (user?.name ?? user?.email ?? "U")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const avatarNode = (sizeClass: string, textClass = "text-xs") =>
    user?.avatarUrl ? (
      <img
        src={user.avatarUrl}
        alt={user.name}
        className={`${sizeClass} shrink-0 rounded-full object-cover`}
        referrerPolicy="no-referrer"
      />
    ) : (
      <div
        className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full bg-brand-700 font-semibold text-white ${textClass}`}
      >
        {initials}
      </div>
    );

  // Dropdown shown when clicking the top-right profile button
  const profileDropdown = menuOpen && (
    <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-zinc-200 bg-white p-2 shadow-panel">
      <div className="border-b border-zinc-100 px-3 py-2.5">
        <p className="truncate text-[13px] font-semibold text-zinc-900">
          {user?.name}
        </p>
        <p className="truncate text-[11.5px] text-zinc-500">{user?.email}</p>
      </div>

      {!confirmSignOut ? (
        <div className="mt-1 space-y-1">
          <Link
            to="/dashboard/profile"
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-900"
          >
            <UserIcon className="h-4 w-4 text-zinc-400" />
            <span>View Profile</span>
          </Link>

          <button
            type="button"
            onClick={() => setConfirmSignOut(true)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      ) : (
        <div className="p-2.5">
          <p className="text-[12.5px] font-medium text-zinc-800">
            Do you want to sign out?
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmSignOut(false)}
              disabled={signingOut}
              className="flex-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-[12px] font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              className="flex-1 rounded-lg bg-rose-600 px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Sidebar content (bottom profile card removed)
  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[17px] font-bold text-[#122925] shadow-sm">
              U
            </div>
            <div className="leading-tight">
              <p className="text-[15px] font-semibold tracking-wide text-white">
                UCAL
              </p>
              <p className="text-[11.5px] text-emerald-100/65">HR Workspace</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-emerald-100/70 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="mt-7 space-y-1" aria-label="Workspace sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition ${isActive
                    ? "bg-[#156258] text-white shadow-sm"
                    : "text-emerald-50/75 hover:bg-white/[0.08] hover:text-white"
                  }`
                }
              >
                <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={1.8} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Privacy Footer only */}
      <div className="mt-6 border-t border-white/10 px-2 pt-4 text-[11px] leading-relaxed text-emerald-100/55">
        <p className="font-medium text-emerald-100/75">
          FY 2025-26 &middot; Apr&apos;25 &ndash; Mar&apos;26
        </p>
        <p className="mt-1">
          Aggregated data only. No employee names, DOB or salary shown.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F5F7]">
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200/80 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#122925] text-sm font-bold text-white">
            U
          </div>
          <span className="text-sm font-semibold text-zinc-900">
            UCAL HR Workspace
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <div ref={mobileMenuRef} className="relative">
            <button
              type="button"
              onClick={toggleProfileMenu}
              title="Account menu"
              aria-label="Account menu"
              aria-expanded={menuOpen}
              className="rounded-full ring-2 ring-transparent transition hover:ring-brand-700/30"
            >
              {avatarNode("h-8 w-8", "text-[11px]")}
            </button>
            {profileDropdown}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-zinc-200 p-2 text-zinc-700 hover:bg-zinc-50"
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-zinc-950/45 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="brand-panel-grid relative z-50 flex h-full w-[264px] flex-col p-4 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Layout */}
      <div className="flex min-h-screen">
        <aside className="hidden lg:fixed lg:inset-y-3 lg:left-3 lg:z-20 lg:flex lg:w-[244px] lg:flex-col">
          <div className="brand-panel-grid flex h-full flex-col rounded-[22px] p-4 shadow-panel">
            {sidebarContent}
          </div>
        </aside>

        <div className="flex w-full flex-1 flex-col lg:ml-[268px]">
          {/* Desktop Top-Right User Account Button */}
          <div className="hidden lg:flex lg:items-center lg:justify-end lg:px-8 lg:pt-5">
            <div ref={desktopMenuRef} className="relative">
              <button
                type="button"
                onClick={toggleProfileMenu}
                title="Account menu"
                aria-label="Account menu"
                aria-expanded={menuOpen}
                className="group flex items-center gap-2.5 rounded-full border border-zinc-200/80 bg-white p-1 pr-3 shadow-sm transition hover:border-brand-700/35 hover:shadow"
              >
                {avatarNode("h-8 w-8", "text-[11px]")}
                <span className="max-w-[140px] truncate text-[12.5px] font-medium text-zinc-700 group-hover:text-zinc-900">
                  {user?.name?.split(" ")[0] ?? "Profile"}
                </span>
              </button>
              {profileDropdown}
            </div>
          </div>

          <main className="w-full flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:pb-8 lg:pt-3">
            <div className="mx-auto max-w-[1280px]">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}