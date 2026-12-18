import { useState } from "react";
import {
  Activity,
  BarChart3,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Plus,
  Settings,
  X,
} from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext.js";
import ThemeToggle from "./ThemeToggle.jsx";

const navigation = [
  { label: "Home", to: "/", icon: Home, end: true },
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Add Reading", to: "/readings/add", icon: Plus },
  { label: "View Readings", to: "/readings", icon: ListChecks, end: true },
  { label: "Reports", to: "/reports", icon: BarChart3 },
  { label: "Settings", to: "/settings", icon: Settings },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/signin", { replace: true });
    } catch {
      setLogoutError("Unable to sign out. Please try again.");
    }
  }

  const sidebar = (
    <aside className="flex h-full w-[268px] shrink-0 flex-col border-r border-sweety-border bg-white px-4 py-5">
      <Link className="mb-8 flex items-center gap-3 px-2 font-display text-lg font-extrabold tracking-tight text-sweety-forest" to="/">
        <span className="relative grid size-10 place-items-center rounded-2xl bg-sweety-primary text-white shadow-sm shadow-[#0f5c45]/20">
          <Activity size={20} strokeWidth={2.4} />
          <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-sweety-accent ring-2 ring-white" />
        </span>
        <span>Sweety<span className="font-semibold text-sweety-primary">Care</span></span>
      </Link>

      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-sweety-subtle">
        Workspace
      </p>
      <nav aria-label="Main navigation" className="space-y-1">
        {navigation.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
                isActive
                  ? "bg-sweety-primary text-white shadow-sm shadow-[#0f5c45]/15"
                  : "text-sweety-muted hover:bg-sweety-soft hover:text-sweety-primary"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} strokeWidth={1.9} />
                <span>{label}</span>
                {isActive && (
                  <span className="ml-auto size-2 rounded-full bg-sweety-accent" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-sweety-border pt-4">
        {logoutError && (
          <p className="mb-3 rounded-xl border border-sweety-accent-border bg-sweety-accent-soft px-3 py-2 text-xs text-[#9a4408]" role="alert">
            {logoutError}
          </p>
        )}
        <div className="mb-3 flex items-center gap-3 rounded-xl border border-sweety-border bg-sweety-surface p-3">
          <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-sweety-primary font-bold text-white">
            {user?.name?.slice(0, 1).toUpperCase()}
            <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-sweety-accent ring-2 ring-white" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-bold text-sweety-forest">{user?.name}</span>
            <span className="block truncate text-[10px] text-sweety-muted">{user?.email}</span>
          </span>
        </div>
        <button
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-sweety-muted transition hover:bg-sweety-accent-soft hover:text-[#b8580e]"
          onClick={handleLogout}
          type="button"
        >
          <LogOut size={18} className="text-sweety-accent" />
          Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-sweety-surface lg:flex">
      <div className="fixed inset-y-0 left-0 z-30 hidden lg:block">{sidebar}</div>

      {sidebarOpen && (
        <button
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-sweety-overlay backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          type="button"
        />
      )}
      <div
        className={`fixed inset-y-0 left-0 z-50 transition-transform duration-200 lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="relative h-full">
          {sidebar}
          <button
            aria-label="Close navigation menu"
            className="absolute right-3 top-5 grid size-9 place-items-center rounded-xl bg-sweety-soft text-sweety-primary"
            onClick={() => setSidebarOpen(false)}
            type="button"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="min-w-0 flex-1 lg:ml-[268px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-sweety-border bg-white/95 px-4 backdrop-blur-md sm:px-7 lg:h-[72px] lg:px-9">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation menu"
              className="grid size-10 place-items-center rounded-xl border border-sweety-border text-sweety-primary transition hover:bg-sweety-soft lg:hidden"
              onClick={() => setSidebarOpen(true)}
              type="button"
            >
              <Menu size={19} />
            </button>
            <div className="lg:hidden">
              <p className="m-0 font-display text-sm font-extrabold text-sweety-forest">SweetyCare</p>
              <p className="m-0 text-[10px] text-sweety-muted">Glucose tracker</p>
            </div>
            <p className="hidden items-center gap-2 text-sm font-semibold text-sweety-muted lg:flex">
              <span className="size-2 rounded-full bg-sweety-accent" />
              Your health, made easier
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span className="hidden text-right sm:block">
              <span className="block text-xs font-bold text-sweety-forest">{user?.name}</span>
              <span className="block text-[10px] text-sweety-subtle">Personal health space</span>
            </span>
            <span className="relative grid size-9 place-items-center rounded-full bg-sweety-primary text-sm font-bold text-white shadow-sm">
              {user?.name?.slice(0, 1).toUpperCase()}
              <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-sweety-accent ring-2 ring-white" />
            </span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
