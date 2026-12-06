
"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { repositoryService } from "@/services/repository.service";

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

function formatDate(value) {
  if (!value) return "Not indexed yet";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown date";

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status) {
  switch (status) {
    case "INDEXED":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
    case "INDEXING":
      return "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";
    case "FAILED":
      return "border-red-400/20 bg-red-400/10 text-red-300";
    default:
      return "border-white/10 bg-white/5 text-slate-400";
  }
}

export default function DashboardPage() {
  const [repositories, setRepositories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [githubUrl, setGithubUrl] = useState("");
  const [branch, setBranch] = useState("");

  const [creating, setCreating] = useState(false);
  const [indexingRepositoryId, setIndexingRepositoryId] = useState(null);

  const fetchRepositories = useCallback(async (showLoader = true) => {
    if (showLoader) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    setPageError("");

    try {
      const response = await repositoryService.getRepositories();

      if (!Array.isArray(response?.repositories)) {
        throw new Error(
          "The server returned an unexpected repository response."
        );
      }

      setRepositories(response.repositories);
    } catch (error) {
      setPageError(
        error.message || "Unable to load your repositories."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRepositories();
  }, [fetchRepositories]);

  const totalFiles = useMemo(() => {
    return repositories.reduce((total, repository) => {
      return total + (repository._count?.files || 0);
    }, 0);
  }, [repositories]);

  const indexedRepositories = useMemo(() => {
    return repositories.filter(
      (repository) => repository.status === "INDEXED"
    ).length;
  }, [repositories]);

  async function handleCreateRepository(event) {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const trimmedUrl = githubUrl.trim();
    const trimmedBranch = branch.trim();

    if (!trimmedUrl) {
      setFormError("Please enter a GitHub repository URL.");
      return;
    }

    setCreating(true);

    try {
      const repositoryData = {
        githubUrl: trimmedUrl,
        ...(trimmedBranch ? { branch: trimmedBranch } : {}),
      };

      await repositoryService.createRepository(repositoryData);

      setGithubUrl("");
      setBranch("");
      setSuccessMessage("Repository added successfully.");

      await fetchRepositories(false);
    } catch (error) {
      setFormError(
        error.message || "Unable to add this repository."
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleIndexRepository(repositoryId) {
    setPageError("");
    setSuccessMessage("");
    setIndexingRepositoryId(repositoryId);

    try {
      const response =
        await repositoryService.indexRepository(repositoryId);

      setSuccessMessage(
        response?.message || "Repository indexing request completed."
      );

      await fetchRepositories(false);
    } catch (error) {
      setPageError(
        error.message || "Unable to index this repository."
      );

      await fetchRepositories(false);
    } finally {
      setIndexingRepositoryId(null);
    }
  }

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
              Live statistics from your connected repositories.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchRepositories(false)}
            disabled={refreshing || loading}
            className="rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 py-2 font-mono text-[10px] tracking-wider text-slate-400 transition hover:border-emerald-400/20 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {refreshing ? "REFRESHING..." : "↻ REFRESH DATA"}
          </button>
        </div>

        {pageError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-300"
          >
            {pageError}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3 text-sm text-emerald-300"
          >
            {successMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-wider text-slate-500">
                REPOSITORIES
              </span>
              <span className="text-lg text-emerald-400">⌘</span>
            </div>

            <p className="mt-5 text-3xl font-semibold text-white">
              {loading ? "..." : repositories.length}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Repositories connected to your account.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-wider text-slate-500">
                STORED FILES
              </span>
              <span className="text-lg text-cyan-400">▤</span>
            </div>

            <p className="mt-5 text-3xl font-semibold text-white">
              {loading ? "..." : totalFiles}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Repository files currently stored in the database.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-5 sm:col-span-2 xl:col-span-1">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-wider text-slate-500">
                INDEXED REPOSITORIES
              </span>
              <span className="text-lg text-violet-400">✳</span>
            </div>

            <p className="mt-5 text-3xl font-semibold text-white">
              {loading ? "..." : indexedRepositories}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Repositories with successful ingestion.
            </p>
          </div>
        </div>
      </section>

      {/* Add repository */}
      <section className="mt-10 rounded-xl border border-white/[0.08] bg-[#0c131c] p-5 sm:p-6">
        <div className="mb-5">
          <p className="font-mono text-[10px] tracking-[0.18em] text-emerald-400">
            CONNECT SOURCE
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            Add a GitHub repository
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Connect a public GitHub repository to begin exploring its source code.
          </p>
        </div>

        <form onSubmit={handleCreateRepository} className="space-y-4">
          <div>
            <label
              htmlFor="githubUrl"
              className="mb-2 block text-xs font-medium text-slate-300"
            >
              GitHub repository URL
            </label>

            <input
              id="githubUrl"
              type="url"
              value={githubUrl}
              onChange={(event) => setGithubUrl(event.target.value)}
              placeholder="https://github.com/owner/repository"
              required
              disabled={creating}
              className="w-full rounded-lg border border-white/10 bg-[#080d13] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10 disabled:opacity-50"
            />
          </div>

          <div>
            <label
              htmlFor="branch"
              className="mb-2 block text-xs font-medium text-slate-300"
            >
              Branch name
              <span className="ml-2 text-slate-600">(optional)</span>
            </label>

            <input
              id="branch"
              type="text"
              value={branch}
              onChange={(event) => setBranch(event.target.value)}
              placeholder="main"
              disabled={creating}
              className="w-full rounded-lg border border-white/10 bg-[#080d13] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10 disabled:opacity-50"
            />
          </div>

          {formError && (
            <p role="alert" className="text-sm text-red-300">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={creating || !githubUrl.trim()}
            className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-5 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-400/15 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {creating ? "Connecting repository..." : "+ Connect repository"}
          </button>
        </form>
      </section>

      {/* Connected repositories */}
      <section className="mt-10">
        <div className="mb-5">
          <p className="font-mono text-[10px] tracking-[0.18em] text-emerald-400">
            YOUR SOURCES
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            Connected repositories
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage repository ingestion and indexing.
          </p>
        </div>

        {loading ? (
          <div className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-8 text-center">
            <p className="text-sm text-slate-400">
              Loading your repositories...
            </p>
          </div>
        ) : repositories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/[0.12] bg-[#0c131c] px-5 py-12 text-center">
            <div className="text-3xl text-slate-600">⌘</div>

            <h3 className="mt-4 text-base font-semibold text-white">
              No repositories connected
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Add your first public GitHub repository above. Its source files
              will become available after indexing.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {repositories.map((repository) => {
              const isIndexing =
                indexingRepositoryId === repository.id ||
                repository.status === "INDEXING";

              return (
                <article
                  key={repository.id}
                  className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-5 transition hover:border-emerald-400/20"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words text-base font-semibold text-white">
                        {repository.owner}/{repository.name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Branch: {repository.branch || "Not specified"}
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-2.5 py-1 font-mono text-[9px] tracking-wider ${getStatusStyle(
                        repository.status
                      )}`}
                    >
                      {repository.status || "PENDING"}
                    </span>
                  </div>

                  <a
                    href={repository.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 block truncate text-xs text-cyan-400 transition hover:text-cyan-300"
                  >
                    {repository.githubUrl}
                  </a>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-4">
                    <div>
                      <p className="font-mono text-[9px] tracking-wider text-slate-600">
                        STORED FILES
                      </p>

                      <p className="mt-1 text-lg font-semibold text-slate-200">
                        {repository._count?.files ?? 0}
                      </p>
                    </div>

                    <div>
                      <p className="font-mono text-[9px] tracking-wider text-slate-600">
                        LAST INDEXED
                      </p>

                      <p className="mt-1 text-sm font-medium text-slate-300">
                        {formatDate(repository.indexedAt)}
                      </p>
                    </div>
                  </div>

                  {repository.status === "FAILED" && (
                    <p className="mt-3 text-xs leading-5 text-red-300">
                      The previous indexing attempt failed. You can try again.
                    </p>
                  )}
                  <Link
                    href={`/repositories/${encodeURIComponent(repository.id)}`}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-cyan-400/20 bg-cyan-400/[0.07] px-4 py-2.5 text-xs font-semibold text-cyan-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/[0.13]"
                  >
                    <span>Open Workspace</span>
                    <span aria-hidden="true">→</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleIndexRepository(repository.id)}
                    disabled={isIndexing || indexingRepositoryId !== null}
                    className="mt-5 w-full rounded-lg border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-400/[0.13] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isIndexing
                      ? "Indexing repository..."
                      : repository.status === "INDEXED"
                        ? "Re-index repository"
                        : "Start indexing"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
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
