
"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import DashboardLayout from "@/components/DashboardLayout";
import { repositoryService } from "@/services/repository.service";

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown";

  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatBytes(bytes) {
  if (bytes === null || bytes === undefined) return "Unknown";

  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getStatusStyle(status) {
  switch (status) {
    case "INDEXED":
    case "COMPLETED":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";

    case "INDEXING":
    case "PROCESSING":
      return "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";

    case "FAILED":
      return "border-red-400/20 bg-red-400/10 text-red-300";

    default:
      return "border-white/10 bg-white/5 text-slate-400";
  }
}
function RepositoryWorkspaceContent() {
  const params = useParams();
  const repositoryId = params?.repositoryId;

  const [repository, setRepository] = useState(null);
  const [files, setFiles] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 30,
    totalFiles: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const fetchWorkspace = useCallback(async () => {
    if (!repositoryId) return;

    setLoading(true);
    setPageError("");

    try {
      const [repositoryResponse, filesResponse] = await Promise.all([
        repositoryService.getRepositoryById(repositoryId),

        repositoryService.getRepositoryFiles(repositoryId, {
          page: pagination.page,
          limit: pagination.limit,
          q: activeSearch,
        }),
      ]);

      if (!repositoryResponse?.repository) {
        throw new Error("Invalid repository response from server.");
      }

      if (!Array.isArray(filesResponse?.files)) {
        throw new Error("Invalid repository files response from server.");
      }

      setRepository(repositoryResponse.repository);
      setFiles(filesResponse.files);

      if (filesResponse.pagination) {
        setPagination((previous) => ({
          ...previous,
          ...filesResponse.pagination,
        }));
      }
    } catch (error) {
      setPageError(
        error.message || "Unable to load repository workspace."
      );
    } finally {
      setLoading(false);
    }
  }, [
    repositoryId,
    pagination.page,
    pagination.limit,
    activeSearch,
  ]);

  useEffect(() => {
    fetchWorkspace();
  }, [fetchWorkspace]);

  function handleSearch(event) {
    event.preventDefault();

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));

    setActiveSearch(searchInput.trim());
  }

  function handleClearSearch() {
    setSearchInput("");
    setActiveSearch("");

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  }

  function handlePageChange(nextPage) {
    setPagination((previous) => ({
      ...previous,
      page: nextPage,
    }));
  }

  if (loading && !repository) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-emerald-400/20 border-t-emerald-400" />

            <p className="mt-4 text-sm text-slate-400">
              Loading repository workspace...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (pageError && !repository) {
    return (
      <DashboardLayout>
        <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-6">
          <h2 className="text-lg font-semibold text-red-300">
            Unable to open workspace
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {pageError}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchWorkspace}
              className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-300 hover:bg-emerald-400/15"
            >
              Try again
            </button>

            <Link
              href="/dashboard"
              className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const latestJob = repository?.indexingJobs?.[0];

  return (
    <DashboardLayout>
      {/* Breadcrumb */}
      <div className="mb-7 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link
          href="/dashboard"
          className="transition hover:text-emerald-300"
        >
          Dashboard
        </Link>

        <span>/</span>

        <span className="text-slate-300">
          Repository Workspace
        </span>
      </div>

      {/* Repository Header */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-400/15 bg-gradient-to-br from-[#10251f] via-[#0c1719] to-[#0b1119] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-emerald-400/[0.08] blur-[90px]" />

        <div className="relative z-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-[0.18em] text-emerald-400">
                REPOSITORY WORKSPACE
              </p>

              <h1 className="mt-3 break-words text-2xl font-bold text-white sm:text-3xl">
                {repository.owner}/{repository.name}
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Branch: {repository.branch || "Unknown"}
              </p>
            </div>

            <span
              className={`rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-wider ${getStatusStyle(
                repository.status
              )}`}
            >
              {repository.status || "PENDING"}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={repository.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-white/10 bg-black/20 px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:text-white"
            >
              View on GitHub ↗
            </a>

            <button
              type="button"
              onClick={fetchWorkspace}
              disabled={loading}
              className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-4 py-2.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-400/15 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "↻ Refresh Workspace"}
            </button>
          </div>
        </div>
      </section>

      {/* Error while refreshing */}
      {pageError && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-300"
        >
          {pageError}
        </div>
      )}

      {/* Repository Statistics */}
      <section className="mt-8">
        <div className="mb-4">
          <p className="font-mono text-[10px] tracking-[0.18em] text-emerald-400">
            REPOSITORY OVERVIEW
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            Project statistics
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-5">
            <p className="font-mono text-[10px] tracking-wider text-slate-500">
              TOTAL FILES
            </p>

            <p className="mt-4 text-3xl font-semibold text-white">
              {repository._count?.files ?? 0}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Files stored in the database.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-5">
            <p className="font-mono text-[10px] tracking-wider text-slate-500">
              INDEXING JOBS
            </p>

            <p className="mt-4 text-3xl font-semibold text-white">
              {repository._count?.indexingJobs ?? 0}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Total indexing jobs.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-5">
            <p className="font-mono text-[10px] tracking-wider text-slate-500">
              CURRENT BRANCH
            </p>

            <p className="mt-4 break-all text-xl font-semibold text-cyan-300">
              {repository.branch || "Unknown"}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Indexed source branch.
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0c131c] p-5">
            <p className="font-mono text-[10px] tracking-wider text-slate-500">
              REPOSITORY STATUS
            </p>

            <p className="mt-4 text-xl font-semibold text-emerald-300">
              {repository.status || "PENDING"}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Current ingestion state.
            </p>
          </div>
        </div>
      </section>

      {/* Repository Information */}
      <section className="mt-8 rounded-xl border border-white/[0.08] bg-[#0c131c] p-5 sm:p-6">
        <div className="mb-5">
          <p className="font-mono text-[10px] tracking-[0.18em] text-cyan-400">
            SOURCE INFORMATION
          </p>

          <h2 className="mt-2 text-lg font-semibold text-white">
            Repository details
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">GitHub URL</p>

            <a
              href={repository.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block break-all text-sm text-cyan-400 hover:text-cyan-300"
            >
              {repository.githubUrl}
            </a>
          </div>

          <div>
            <p className="text-xs text-slate-500">Default branch</p>

            <p className="mt-1 break-all text-sm text-slate-200">
              {repository.branch || "Unknown"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Created at</p>

            <p className="mt-1 text-sm text-slate-200">
              {formatDate(repository.createdAt)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Last updated</p>

            <p className="mt-1 text-sm text-slate-200">
              {formatDate(repository.updatedAt)}
            </p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-xs text-slate-500">
              Latest indexing job
            </p>

            {latestJob ? (
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-full border px-2.5 py-1 font-mono text-[9px] ${getStatusStyle(
                    latestJob.status
                  )}`}
                >
                  {latestJob.status}
                </span>

                <span className="text-xs text-slate-400">
                  {formatDate(latestJob.createdAt)}
                </span>
              </div>
            ) : (
              <p className="mt-1 text-sm text-slate-500">
                No indexing jobs found.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Indexed Files */}
      <section className="mt-10">
        <div className="mb-5">
          <p className="font-mono text-[10px] tracking-[0.18em] text-emerald-400">
            SOURCE EXPLORER
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            Indexed files
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Explore the source files stored from this repository.
          </p>
        </div>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="mb-5 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by file name, path or language..."
            className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0c131c] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/40"
          />

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-5 py-3 text-sm font-medium text-emerald-300 transition hover:bg-emerald-400/15 disabled:opacity-50"
          >
            Search files
          </button>

          {activeSearch && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="rounded-lg border border-white/10 px-4 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              Clear
            </button>
          )}
        </form>

        {/* File list */}
        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0c131c]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-white">
                Repository source files
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {pagination.totalFiles} matching files
              </p>
            </div>

            <span className="font-mono text-[10px] text-slate-500">
              PAGE {pagination.page} / {Math.max(pagination.totalPages, 1)}
            </span>
          </div>

          {loading ? (
            <div className="p-10 text-center">
              <p className="text-sm text-slate-400">
                Loading indexed files...
              </p>
            </div>
          ) : files.length === 0 ? (
            <div className="p-10 text-center">
              <div className="text-3xl text-slate-600">
                {"</>"}
              </div>

              <h3 className="mt-3 text-base font-semibold text-white">
                No files found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {activeSearch
                  ? "Try another search term."
                  : "This repository does not have any indexed text files yet."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="flex flex-col gap-3 px-5 py-4 transition hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-400/15 bg-cyan-400/[0.06] font-mono text-xs text-cyan-300">
                      {file.extension
                        ? file.extension.replace(".", "").slice(0, 4)
                        : "FILE"}
                    </div>

                    <div className="min-w-0">
                      <p className="break-all text-sm font-medium text-slate-200">
                        {file.fileName}
                      </p>

                      <p className="mt-1 break-all text-xs text-slate-500">
                        {file.path}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pl-12 sm:pl-0">
                    <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[10px] text-slate-400">
                      {file.language || "Unknown"}
                    </span>

                    <span className="text-xs text-slate-500">
                      {formatBytes(file.size)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] px-5 py-4">
              <p className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handlePageChange(pagination.page - 1)
                  }
                  disabled={
                    !pagination.hasPreviousPage || loading
                  }
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  ← Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handlePageChange(pagination.page + 1)
                  }
                  disabled={
                    !pagination.hasNextPage || loading
                  }
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Development notice */}
      <section className="mt-8 rounded-xl border border-cyan-400/10 bg-cyan-400/[0.025] p-5">
        <p className="font-mono text-[10px] tracking-[0.16em] text-cyan-400">
          NEXT INTELLIGENCE MODULE
        </p>

        <h2 className="mt-2 text-base font-semibold text-white">
          Source code exploration
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          The current workspace displays indexed file metadata.
          The next development step will retrieve individual file
          contents and provide a source viewer with line numbers.
          Architecture analysis and evidence-based AI will follow.
        </p>
      </section>
    </DashboardLayout>
  );
}


export default function RepositoryWorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#080d13]">
          <p className="text-sm text-slate-400">
            Loading repository workspace...
          </p>
        </div>
      }
    >
      <RepositoryWorkspaceContent />
    </Suspense>
  );
}