
import DashboardLayout from "@/components/DashboardLayout";

const capabilities = [
  {
    number: "01",
    title: "Repository Ingestion",
    description:
      "Connect a public GitHub repository and prepare its source files for analysis.",
    status: "BACKEND IMPLEMENTED",
    color: "text-emerald-400",
    dot: "bg-emerald-400",
  },
  {
    number: "02",
    title: "Code Intelligence",
    description:
      "Explore project structure, programming languages and code relationships.",
    status: "NEXT DEVELOPMENT PHASE",
    color: "text-cyan-400",
    dot: "bg-cyan-400",
  },
  {
    number: "03",
    title: "Evidence-Based AI",
    description:
      "Investigate codebases and eventually receive answers supported by file and line references.",
    status: "PLANNED",
    color: "text-violet-400",
    dot: "bg-violet-400",
  },
];

export default function DashboardPage() {
  return (
    <DashboardLayout>
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-400/15 bg-gradient-to-br from-[#10251f] via-[#0c1719] to-[#0b1119] p-6 sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-emerald-400/[0.08] blur-[90px]" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-1.5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            <span className="font-mono text-[10px] tracking-[0.16em] text-emerald-300">
              DEVELOPER WORKSPACE
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Understand your codebase.
            <span className="block text-emerald-400">
              Think beyond the code.
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
            Repository Intelligence is an engineering assistant designed
            to map codebases, explain architecture, trace dependencies
            and investigate bugs using verifiable source references.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <div className="rounded-lg border border-white/10 bg-black/20 px-3 py-2 font-mono text-xs text-slate-300">
              <span className="text-emerald-400">$</span> inspect repository
            </div>

            <div className="rounded-lg border border-white/10 bg-black/20 px-3 py-2 font-mono text-xs text-slate-300">
              <span className="text-emerald-400">$</span> understand architecture
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-5 right-7 hidden font-mono text-[110px] font-bold leading-none text-emerald-400/[0.035] xl:block">
          {"</>"}
        </div>
      </section>

      {/* Workspace overview */}
      <section className="mt-9">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.18em] text-emerald-400">
              WORKSPACE OVERVIEW
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">
              Your engineering environment
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your repository workspace will appear here.
            </p>
          </div>

          <span className="rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2 font-mono text-[10px] tracking-wider text-slate-500">
            LIVE DATA NOT CONNECTED
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-wider text-slate-500">
                REPOSITORIES
              </span>
              <span className="text-lg text-emerald-400">⌘</span>
            </div>
            <p className="mt-5 text-3xl font-semibold text-white">—</p>
            <p className="mt-2 text-xs text-slate-500">
              Repository statistics will appear after API integration.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-wider text-slate-500">
                INDEXED FILES
              </span>
              <span className="text-lg text-cyan-400">▤</span>
            </div>
            <p className="mt-5 text-3xl font-semibold text-white">—</p>
            <p className="mt-2 text-xs text-slate-500">
              Indexed file statistics will appear here.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-5 sm:col-span-2 xl:col-span-1">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-wider text-slate-500">
                INTELLIGENCE STATUS
              </span>
              <span className="text-lg text-violet-400">✳</span>
            </div>
            <p className="mt-5 text-3xl font-semibold text-white">
              Building
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Code intelligence and AI analysis are upcoming phases.
            </p>
          </div>
        </div>
      </section>

      {/* Product capabilities */}
      <section className="mt-10">
        <div className="mb-5">
          <p className="font-mono text-[10px] tracking-[0.18em] text-emerald-400">
            SYSTEM MODULES
          </p>
          <h2 className="mt-2 text-xl font-semibold text-white">
            Intelligence pipeline
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            The core capabilities being developed for this platform.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {capabilities.map((item) => (
            <article
              key={item.number}
              className="group rounded-xl border border-white/[0.08] bg-[#0c131c] p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/20 hover:bg-[#101a24]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-slate-600">
                  MODULE_{item.number}
                </span>

                <span className={`h-2 w-2 rounded-full ${item.dot}`} />
              </div>

              <h3 className="mt-6 text-base font-semibold text-slate-100">
                {item.title}
              </h3>

              <p className="mt-2 min-h-[72px] text-sm leading-6 text-slate-400">
                {item.description}
              </p>

              <div className="mt-5 border-t border-white/[0.07] pt-4">
                <span className={`font-mono text-[9px] tracking-wider ${item.color}`}>
                  {item.status}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Engineering principle */}
      <section className="mt-9 rounded-xl border border-white/[0.08] bg-[#0c131c] p-5 sm:p-6">
        <p className="font-mono text-[10px] tracking-[0.18em] text-cyan-400">
          CORE PRINCIPLE
        </p>

        <h2 className="mt-3 text-lg font-semibold text-white">
          Every answer should have evidence.
        </h2>

        <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-400">
          Repository Intelligence is being designed around source-grounded
          analysis. The goal is not simply to generate explanations, but to
          connect engineering answers to the actual files and lines that
          support them.
        </p>
      </section>
    </DashboardLayout>
  );
}
