
import Link from "next/link";

export default function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  footer,
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070b10] px-4 py-12 text-slate-100">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.035)_1px,transparent_1px)] bg-[size:42px_42px]" />
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Brand */}
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 font-mono text-xl font-bold text-emerald-400 shadow-lg shadow-emerald-950/30">
            RI
          </div>

          <div>
            <p className="text-lg font-bold tracking-tight text-white">
              Repository<span className="text-emerald-400">Intelligence</span>
            </p>
            <p className="font-mono text-[10px] tracking-[0.22em] text-slate-500">
              CODEBASE INTELLIGENCE SYSTEM
            </p>
          </div>
        </Link>

        {/* Authentication panel */}
        <section className="rounded-2xl border border-white/10 bg-[#0c131c]/95 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
          <div className="mb-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              <span className="font-mono text-[10px] tracking-[0.16em] text-emerald-400">
                {eyebrow}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {title}
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              {description}
            </p>
          </div>

          {children}
        </section>

        <div className="mt-6 text-center">
          {footer}
        </div>

        <p className="mt-8 text-center font-mono text-[10px] tracking-wider text-slate-600">
          SECURE ACCESS // REPOSITORY INTELLIGENCE
        </p>
      </div>
    </main>
  );
}
