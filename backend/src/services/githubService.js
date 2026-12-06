
import "dotenv/config";

const GITHUB_API_BASE_URL = "https://api.github.com";

const githubHeaders = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "Repository-Intelligence",

  ...(process.env.GITHUB_TOKEN?.trim()
    ? {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN.trim()}`,
      }
    : {}),
};

/**
 * Common GitHub API request handler.
 */
const githubApiRequest = async (endpoint) => {
  let response;

  try {
    response = await fetch(`${GITHUB_API_BASE_URL}${endpoint}`, {
      method: "GET",
      headers: githubHeaders,
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (
      error.name === "TimeoutError" ||
      error.name === "AbortError"
    ) {
      throw new Error("GitHub API request timed out. Try again.");
    }

    throw new Error(
      "Unable to connect to GitHub. Check your internet connection."
    );
  }

  if (response.status === 401) {
    throw new Error(
      "GitHub authentication failed. Check your GITHUB_TOKEN."
    );
  }

  if (response.status === 404) {
    throw new Error(
      "Repository, branch or commit not found, or the repository is private."
    );
  }

  if (response.status === 403 || response.status === 429) {
    const remaining = response.headers.get("x-ratelimit-remaining");
    const retryAfter = response.headers.get("retry-after");

    if (remaining === "0" || response.status === 429) {
      const reset = response.headers.get("x-ratelimit-reset");

      const resetMessage = reset
        ? ` Rate limit resets at ${new Date(
            Number(reset) * 1000
          ).toLocaleTimeString()}.`
        : "";

      throw new Error(
        `GitHub API rate limit reached.${retryAfter ? ` Retry after ${retryAfter} seconds.` : ""}${resetMessage}`
      );
    }

    throw new Error(
      "GitHub denied this API request. Check token permissions."
    );
  }

  if (!response.ok) {
    throw new Error(
      `GitHub API request failed (${response.status}).`
    );
  }

  return response.json();
};

/**
 * Fetch public repository metadata from GitHub.
 */
export const getGitHubRepository = async (owner, repository) => {
  if (!owner || !repository) {
    throw new Error("Repository owner and name are required.");
  }

  const endpoint =
    `/repos/${encodeURIComponent(owner)}` +
    `/${encodeURIComponent(repository)}`;

  const data = await githubApiRequest(endpoint);

  if (data.private) {
    throw new Error("Private repositories are not supported.");
  }

  return {
    githubId: data.id,
    owner: data.owner.login,
    name: data.name,
    fullName: data.full_name,
    description: data.description,
    githubUrl: data.html_url,
    defaultBranch: data.default_branch,
    stars: data.stargazers_count,
    forks: data.forks_count,
    language: data.language,
    size: data.size,
    updatedAt: data.updated_at,
  };
};

/**
 * Fetch the latest commit associated with a branch.
 *
 * @param {string} owner
 * @param {string} repository
 * @param {string} branch
 */
export const getGitHubBranchCommit = async (
  owner,
  repository,
  branch
) => {
  if (!owner || !repository || !branch) {
    throw new Error(
      "Owner, repository and branch are required."
    );
  }

  const endpoint =
    `/repos/${encodeURIComponent(owner)}` +
    `/${encodeURIComponent(repository)}` +
    `/commits/${encodeURIComponent(branch)}`;

  const data = await githubApiRequest(endpoint);

  if (!data.sha || !data.commit) {
    throw new Error("Invalid commit information returned by GitHub.");
  }

  return {
    commitSha: data.sha,
    message: data.commit.message,
    committedAt: data.commit.committer?.date || null,
    author: data.commit.author?.login || null,
  };
};

/**
 * Fetch the complete recursive file tree of a repository branch.
 */
export const getGitHubRepositoryTree = async (
  owner,
  repository,
  branch
) => {
  if (!owner || !repository || !branch) {
    throw new Error("Owner, repository and branch are required.");
  }

  const endpoint =
    `/repos/${encodeURIComponent(owner)}` +
    `/${encodeURIComponent(repository)}` +
    `/git/trees/${encodeURIComponent(branch)}?recursive=1`;

  const data = await githubApiRequest(endpoint);

  if (!Array.isArray(data.tree)) {
    throw new Error("Invalid repository tree response from GitHub.");
  }

  if (data.truncated) {
    throw new Error(
      "GitHub returned a truncated file tree. This repository needs non-recursive tree processing."
    );
  }

  const files = data.tree
    .filter((entry) => entry.type === "blob")
    .map((entry) => ({
      path: entry.path,
      sha: entry.sha,
      size: entry.size ?? 0,
      type: entry.type,
    }));

  const directories = data.tree
    .filter((entry) => entry.type === "tree")
    .map((entry) => entry.path);

  return {
    treeSha: data.sha,
    totalEntries: data.tree.length,
    totalFiles: files.length,
    totalDirectories: directories.length,
    files,
    directories,
  };
};

/**
 * Download the content of a single repository file.
 */
export const getGitHubFileContent = async (
  owner,
  repository,
  filePath,
  branch
) => {
  if (!owner || !repository || !filePath || !branch) {
    throw new Error(
      "Owner, repository, file path and branch are required."
    );
  }

  const encodedPath = filePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  const endpoint =
    `/repos/${encodeURIComponent(owner)}` +
    `/${encodeURIComponent(repository)}` +
    `/contents/${encodedPath}` +
    `?ref=${encodeURIComponent(branch)}`;

  const data = await githubApiRequest(endpoint);

  if (Array.isArray(data) || data.type !== "file") {
    throw new Error("The requested path is not a single file.");
  }

  if (data.encoding !== "base64" || !data.content) {
    throw new Error(
      "GitHub did not return valid Base64 file content."
    );
  }

  const content = Buffer.from(
    data.content,
    "base64"
  ).toString("utf8");

  return {
    path: data.path,
    sha: data.sha,
    size: data.size,
    content,
    encoding: data.encoding,
  };
};
