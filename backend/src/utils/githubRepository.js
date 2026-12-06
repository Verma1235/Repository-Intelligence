
const GITHUB_HOST = "github.com";

const OWNER_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const REPOSITORY_REGEX = /^[a-zA-Z0-9._-]+$/;

/**
 * Parse and validate a public GitHub repository URL.
 *
 * @param {string} githubUrl
 * @returns {{ owner: string, name: string, githubUrl: string }}
 */
export const parseGitHubRepositoryUrl = (githubUrl) => {
  if (typeof githubUrl !== "string" || !githubUrl.trim()) {
    throw new Error("GitHub repository URL is required.");
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(githubUrl.trim());
  } catch {
    throw new Error("Invalid GitHub repository URL.");
  }

  if (parsedUrl.protocol !== "https:") {
    throw new Error("Only HTTPS GitHub URLs are allowed.");
  }

  if (parsedUrl.hostname.toLowerCase() !== GITHUB_HOST) {
    throw new Error("Only github.com repository URLs are allowed.");
  }

  if (parsedUrl.port || parsedUrl.username || parsedUrl.password) {
    throw new Error("Invalid GitHub repository URL.");
  }

  const segments = parsedUrl.pathname
    .split("/")
    .filter(Boolean);

  if (segments.length !== 2) {
    throw new Error(
      "URL must point directly to a repository: github.com/owner/repository"
    );
  }

  const owner = segments[0];
  let name = segments[1];

  if (name.toLowerCase().endsWith(".git")) {
    name = name.slice(0, -4);
  }

  if (!OWNER_REGEX.test(owner)) {
    throw new Error("Invalid GitHub repository owner.");
  }

  if (
    !name ||
    name === "." ||
    name === ".." ||
    !REPOSITORY_REGEX.test(name)
  ) {
    throw new Error("Invalid GitHub repository name.");
  }

  return {
    owner,
    name,
    githubUrl: `https://github.com/${owner}/${name}`,
  };
};
