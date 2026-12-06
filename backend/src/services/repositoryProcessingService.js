
import prisma from "../config/prisma.js";

import {
  getGitHubBranchCommit,
} from "./githubService.js";

import {
  ingestGitHubRepository,
} from "./repositoryIngestionService.js";

import {
  persistRepositoryIngestion,
} from "./repositoryPersistenceService.js";

/**
 * Complete repository processing workflow.
 */
export const processRepository = async ({ repositoryId }) => {
  if (!repositoryId || typeof repositoryId !== "string") {
    throw new Error("A valid repository ID is required.");
  }

  const repository = await prisma.repository.findUnique({
    where: {
      id: repositoryId,
    },
  });

  if (!repository) {
    throw new Error("Repository not found.");
  }

  try {
    await prisma.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        status: "INDEXING",
      },
    });

    // 1. Fetch actual branch commit information.
    const commitResult = await getGitHubBranchCommit(
      repository.owner,
      repository.name,
      repository.branch
    );

    // 2. Download repository files.
    const ingestionResult = await ingestGitHubRepository({
      owner: repository.owner,
      repository: repository.name,
      branch: repository.branch,
    });

    // 3. Persist downloaded files and indexing job.
    const persistenceResult = await persistRepositoryIngestion({
      repositoryId,
      ingestionResult,
    });

    // 4. Save actual commit SHA separately from tree SHA.
    await prisma.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        commitSha: commitResult.commitSha,
        status:
          persistenceResult.status === "COMPLETED"
            ? "INDEXED"
            : "FAILED",
        indexedAt:
          persistenceResult.status === "COMPLETED"
            ? new Date()
            : null,
      },
    });

    // 5. Return complete processing information.
    return {
      repository: {
        id: repository.id,
        owner: repository.owner,
        name: repository.name,
        branch: repository.branch,
        githubUrl: repository.githubUrl,
        commitSha: commitResult.commitSha,
        commitMessage: commitResult.message,
        committedAt: commitResult.committedAt,
      },

      ingestion: {
        ...ingestionResult.summary,
        treeSha: ingestionResult.repository.treeSha,
      },

      persistence: persistenceResult.summary,

      indexing: {
        jobId: persistenceResult.indexingJobId,
        status: persistenceResult.status,
      },
    };
  } catch (error) {
    await prisma.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        status: "FAILED",
      },
    }).catch((updateError) => {
      console.error(
        "Could not update repository failure status:",
        updateError.message
      );
    });

    throw error;
  }
};
