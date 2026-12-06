
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import useAuth from "@/hooks/useAuth";

export default function ProtectedRoute({
  children,
  redirectTo = "/login",
}) {
  const router = useRouter();

  const {
    isAuthenticated,
    isLoading,
  } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isLoading, isAuthenticated, redirectTo, router]);

  // Wait until the authentication cookie has been checked.
  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#080c12] flex items-center justify-center px-6">
        <div className="w-full max-w-sm rounded-2xl border border-emerald-500/20 bg-[#0d141d] p-8 text-center shadow-2xl shadow-emerald-950/20">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-400/30 border-t-emerald-400" />
          </div>

          <p className="font-mono text-sm font-semibold tracking-wider text-emerald-400">
            VERIFYING_SESSION
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Checking your authentication credentials...
          </p>
        </div>
      </main>
    );
  }

  // Do not render protected content while redirecting.
  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#080c12] flex items-center justify-center px-6">
        <div className="text-center">
          <p className="font-mono text-sm text-amber-400">
            ACCESS_RESTRICTED
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Redirecting to authentication...
          </p>
        </div>
      </main>
    );
  }

  return children;
}
