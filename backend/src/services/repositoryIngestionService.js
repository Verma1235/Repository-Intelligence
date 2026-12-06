
import {
  getGitHubRepositoryTree,
  getGitHubFileContent,
} from "./githubService.js";

import {
  filterRepositoryFiles,
} from "./fileFilterService.js";

const DOWNLOAD_CONCURRENCY = 5;

/**
 * Download accepted files with limited concurrency.
 *
 * This avoids sending too many simultaneous requests to GitHub.
 */
const downloadFiles = async (owner, repository, branch, files) => {
  const downloadedFiles = [];
  const failedFiles = [];

  let currentIndex = 0;

  const worker = async () => {
    while (true) {
      const index = currentIndex++;

      if (index >= files.length) {
        return;
      }

      const file = files[index];

      try {
        const downloadedFile = await getGitHubFileContent(
          owner,
          repository,
          file.path,
          branch
        );

        downloadedFiles.push({
          ...file,
          content: downloadedFile.content,
          sha: downloadedFile.sha,
          size: downloadedFile.size,
        });
      } catch (error) {
        failedFiles.push({
          path: file.path,
          reason: error.message,
        });
      }
    }
  };

  const workerCount = Math.min(
    DOWNLOAD_CONCURRENCY,
    files.length
  );

  await Promise.all(
    Array.from({ length: workerCount }, () => worker())
  );

  return {
    downloadedFiles,
    failedFiles,
  };
};

/**
 * Complete repository ingestion workflow.
 *
 * @param {object} options
 * @param {string} options.owner
 * @param {string} options.repository
 * @param {string} options.branch
 */
export const ingestGitHubRepository = async ({
  owner,
  repository,
  branch,
}) => {
  if (!owner || !repository || !branch) {
    throw new Error(
      "Repository owner, repository name and branch are required."
    );
  }

  // STEP 1: Fetch repository tree.
  const treeResult = await getGitHubRepositoryTree(
    owner,
    repository,
    branch
  );

  // STEP 2: Filter files and detect languages.
  const filterResult = filterRepositoryFiles(
    treeResult.files
  );

  // STEP 3: Download accepted file contents.
  const downloadResult = await downloadFiles(
    owner,
    repository,
    branch,
    filterResult.acceptedFiles
  );

  // STEP 4: Return complete ingestion result.
  return {
    repository: {
      owner,
      name: repository,
      branch,
      treeSha: treeResult.treeSha,
    },

    summary: {
      totalEntries: treeResult.totalEntries,
      totalFiles: treeResult.totalFiles,
      totalDirectories: treeResult.totalDirectories,
      acceptedFiles: filterResult.totalAccepted,
      ignoredFiles: filterResult.totalIgnored,
      downloadedFiles: downloadResult.downloadedFiles.length,
      failedFiles: downloadResult.failedFiles.length,
    },

    files: downloadResult.downloadedFiles,

    ignoredFiles: filterResult.ignoredFiles,

    failedFiles: downloadResult.failedFiles,
  };
};
