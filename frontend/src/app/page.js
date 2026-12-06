
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import useAuth from "@/hooks/useAuth";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (isAuthenticated) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080d13]">
      <div className="text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 font-mono font-bold text-emerald-400">
          RI
        </div>

        <p className="font-mono text-sm tracking-widest text-emerald-400">
          INITIALIZING WORKSPACE
        </p>

        <p className="mt-2 text-xs text-slate-500">
          Verifying your authentication session...
        </p>
      </div>
    </main>
  );
}
