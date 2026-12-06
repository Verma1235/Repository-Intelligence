
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import useAuth from "@/hooks/useAuth";

const navigation = [
  {
    label: "WORKSPACE",
    items: [
      {
        name: "Overview",
        href: "/dashboard",
        icon: "◈",
      },
      {
        name: "Repositories",
        href: null,
        icon: "⌘",
        comingSoon: true,
      },
      {
        name: "Code Intelligence",
        href: null,
        icon: "⌬",
        comingSoon: true,
      },
      {
        name: "AI Assistant",
        href: null,
        icon: "✳",
        comingSoon: true,
      },
    ],
  },
];

function getInitials(name) {
  if (!name) return "U";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const { user, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      setLogoutError(
        error.message || "Unable to log out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  }

  const userName = user?.name || "Developer";
  const userEmail = user?.email || "";

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#080d13] text-slate-100">
        {/* Mobile backdrop */}
        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/[0.07] bg-[#0b1119] transition-transform duration-300 lg:translate-x-0 ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Brand */}
          <div className="flex h-[76px] items-center gap-3 border-b border-white/[0.07] px-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 font-mono text-lg font-bold text-emerald-400">
              RI
            </div>

            <div>
              <p className="text-sm font-bold tracking-tight text-white">
                Repository<span className="text-emerald-400">Intelligence</span>
              </p>
              <p className="mt-0.5 font-mono text-[9px] tracking-[0.2em] text-slate-500">
                ENGINEERING WORKSPACE
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close sidebar"
              className="ml-auto text-xl text-slate-500 hover:text-white lg:hidden"
            >
              ×
            </button>
          </div>

          {/* Workspace identity */}
          <div className="mx-4 mt-6 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-400/10 font-mono text-sm text-cyan-300">
                {"</>"}
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-200">
                  Personal Workspace
                </p>
                <p className="mt-1 font-mono text-[10px] text-slate-500">
                  PRIVATE ENVIRONMENT
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-4 py-7">
            {navigation.map((group) => (
              <div key={group.label} className="mb-7">
                <p className="mb-3 px-3 font-mono text-[10px] font-semibold tracking-[0.18em] text-slate-600">
                  {group.label}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const active = pathname === item.href;

                    if (item.comingSoon) {
                      return (
                        <div
                          key={item.name}
                          title="This feature will be implemented in a later development phase."
                          className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-3 text-slate-600"
                        >
                          <span className="w-5 text-center font-mono text-base">
                            {item.icon}
                          </span>

                          <span className="flex-1 text-sm">
                            {item.name}
                          </span>

                          <span className="rounded border border-white/[0.06] px-1.5 py-0.5 font-mono text-[8px] tracking-wider text-slate-600">
                            SOON
                          </span>
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`group flex items-center gap-3 rounded-lg px-3 py-3 transition ${
                          active
                            ? "border border-emerald-400/15 bg-emerald-400/[0.08] text-emerald-300"
                            : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                        }`}
                      >
                        <span className="w-5 text-center font-mono text-base">
                          {item.icon}
                        </span>

                        <span className="text-sm font-medium">
                          {item.name}
                        </span>

                        {active && (
                          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Sidebar footer */}
          <div className="border-t border-white/[0.07] p-4">
            <div className="mb-4 flex items-center gap-2 px-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="font-mono text-[10px] tracking-wider text-slate-500">
                AUTHENTICATED SESSION
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 text-xs font-bold text-emerald-300">
                {getInitials(userName)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-200">
                  {userName}
                </p>
                <p className="truncate text-[10px] text-slate-500">
                  {userEmail}
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main workspace */}
        <div className="min-h-screen lg:pl-[270px]">
          {/* Topbar */}
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#080d13]/90 px-4 backdrop-blur-xl sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-white/10 px-3 py-2 text-slate-300 hover:bg-white/5 lg:hidden"
              >
                ☰
              </button>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {pathname === "/dashboard" ? "Overview" : "Workspace"}
                </p>
                <p className="mt-1 hidden font-mono text-[10px] tracking-wider text-slate-500 sm:block">
                  REPOSITORY INTELLIGENCE / WORKSPACE
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.05] px-3 py-1.5 sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="font-mono text-[10px] tracking-wider text-emerald-300">
                  SYSTEM READY
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-red-400/30 hover:bg-red-400/5 hover:text-red-300 disabled:opacity-50"
              >
                {loggingOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          </header>

          {logoutError && (
            <div
              role="alert"
              className="mx-4 mt-4 rounded-lg border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-300 sm:mx-7"
            >
              {logoutError}
            </div>
          )}

          <main className="mx-auto w-full max-w-[1500px] p-4 sm:p-7">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
