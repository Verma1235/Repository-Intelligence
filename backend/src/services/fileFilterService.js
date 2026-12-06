
import path from "node:path";

const IGNORED_DIRECTORIES = new Set([
  ".git",
  ".github",
  ".next",
  ".nuxt",
  ".turbo",
  "node_modules",
  "vendor",
  "dist",
  "build",
  "coverage",
  "__pycache__",
  ".venv",
  "venv",
  "target",
  "out",
  "bin",
  "obj",
]);

const IGNORED_FILES = new Set([
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "bun.lockb",
  "composer.lock",
  "cargo.lock",
  "poetry.lock",
  "pipfile.lock",
  "gemfile.lock",
  "go.sum",
  "pnpm-workspace.yaml",
]);

const IGNORED_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".bmp",
  ".svg",
  ".mp3",
  ".mp4",
  ".wav",
  ".avi",
  ".mov",
  ".pdf",
  ".zip",
  ".rar",
  ".7z",
  ".tar",
  ".gz",
  ".exe",
  ".dll",
  ".so",
  ".dylib",
  ".class",
  ".jar",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  ".pyc",
  ".pyo",
  ".db",
  ".sqlite",
]);

const LANGUAGE_MAP = {
  ".js": "JavaScript",
  ".jsx": "JavaScript",
  ".mjs": "JavaScript",
  ".cjs": "JavaScript",

  ".ts": "TypeScript",
  ".tsx": "TypeScript",
  ".mts": "TypeScript",
  ".cts": "TypeScript",

  ".py": "Python",
  ".java": "Java",
  ".c": "C",
  ".h": "C",
  ".cpp": "C++",
  ".cc": "C++",
  ".hpp": "C++",
  ".cs": "C#",
  ".go": "Go",
  ".rs": "Rust",
  ".php": "PHP",
  ".rb": "Ruby",
  ".swift": "Swift",
  ".kt": "Kotlin",
  ".kts": "Kotlin",
  ".dart": "Dart",
  ".scala": "Scala",
  ".r": "R",
  ".sql": "SQL",
  ".sh": "Shell",
  ".bash": "Shell",
  ".ps1": "PowerShell",

  ".html": "HTML",
  ".htm": "HTML",
  ".css": "CSS",
  ".scss": "SCSS",
  ".sass": "Sass",
  ".less": "Less",

  ".json": "JSON",
  ".yaml": "YAML",
  ".yml": "YAML",
  ".toml": "TOML",
  ".xml": "XML",
  ".md": "Markdown",
  ".mdx": "MDX",
  ".txt": "Text",
  ".env.example": "Environment Configuration",
  ".gitignore": "Git Configuration",
  ".dockerignore": "Docker Configuration",
  ".dockerfile": "Dockerfile",
  ".prisma": "Prisma",
};

const MAX_FILE_SIZE = 1024 * 1024; // 1 MB

/**
 * Check whether a file should be ignored.
 */
export const shouldIgnoreFile = (filePath) => {
  if (typeof filePath !== "string" || !filePath.trim()) {
    return true;
  }

  const normalizedPath = filePath.replace(/\\/g, "/");
  const segments = normalizedPath.split("/");
  const fileName = segments[segments.length - 1];
  const lowerFileName = fileName.toLowerCase();

  if (
    segments.some((segment) =>
      IGNORED_DIRECTORIES.has(segment.toLowerCase())
    )
  ) {
    return true;
  }

  if (IGNORED_FILES.has(lowerFileName)) {
    return true;
  }

  // Avoid common secret and environment files.
  if (
    lowerFileName === ".env" ||
    lowerFileName.startsWith(".env.")
  ) {
    return true;
  }

  if (
    lowerFileName.endsWith(".pem") ||
    lowerFileName.endsWith(".key") ||
    lowerFileName.endsWith(".p12") ||
    lowerFileName.endsWith(".pfx")
  ) {
    return true;
  }

  const extension = path.posix.extname(normalizedPath).toLowerCase();

  if (IGNORED_EXTENSIONS.has(extension)) {
    return true;
  }

  return false;
};

/**
 * Detect the language of a file using its name and extension.
 */
export const detectLanguage = (filePath) => {
  const fileName = path.posix.basename(
    filePath.replace(/\\/g, "/")
  );

  const lowerFileName = fileName.toLowerCase();

  if (lowerFileName === "dockerfile") {
    return "Dockerfile";
  }

  if (lowerFileName === "makefile") {
    return "Makefile";
  }

  if (lowerFileName === ".gitignore") {
    return "Git Configuration";
  }

  if (lowerFileName === ".dockerignore") {
    return "Docker Configuration";
  }

  if (lowerFileName === ".env.example") {
    return "Environment Configuration";
  }

  const extension = path.posix.extname(lowerFileName);

  return LANGUAGE_MAP[extension] || "Unknown";
};

/**
 * Filter repository tree entries and prepare metadata.
 */
export const filterRepositoryFiles = (files) => {
  if (!Array.isArray(files)) {
    throw new Error("Repository files must be an array.");
  }

  const acceptedFiles = [];
  const ignoredFiles = [];

  for (const file of files) {
    if (!file || typeof file.path !== "string") {
      ignoredFiles.push({
        path: file?.path || "Unknown",
        reason: "Invalid file entry",
      });

      continue;
    }

    if (shouldIgnoreFile(file.path)) {
      ignoredFiles.push({
        path: file.path,
        reason: "Ignored file or directory",
      });

      continue;
    }

    if (file.size > MAX_FILE_SIZE) {
      ignoredFiles.push({
        path: file.path,
        reason: "File exceeds 1 MB limit",
      });

      continue;
    }

    acceptedFiles.push({
      path: file.path,
      fileName: path.posix.basename(file.path),
      extension: path.posix.extname(file.path).toLowerCase() || null,
      language: detectLanguage(file.path),
      size: file.size || 0,
      sha: file.sha || null,
    });
  }

  return {
    acceptedFiles,
    ignoredFiles,
    totalReceived: files.length,
    totalAccepted: acceptedFiles.length,
    totalIgnored: ignoredFiles.length,
  };
};
