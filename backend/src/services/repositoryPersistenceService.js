
import { createHash } from "node:crypto";

import prisma from "../config/prisma.js";

const SAVE_CONCURRENCY = 5;

/**
 * Generate a consistent SHA-256 hash for a repository file path.
 */
const generatePathHash = (filePath) => {
  return createHash("sha256")
    .update(filePath)
    .digest("hex");
};

/**
 * Save one downloaded repository file.
 */
const saveRepositoryFile = async (repositoryId, file) => {
  if (!file || typeof file.path !== "string" || !file.path.trim()) {
    throw new Error("Invalid repository file path.");
  }

  if (typeof file.content !== "string") {
    throw new Error("File content must be a string.");
  }

  const pathHash = generatePathHash(file.path);

  const fileData = {
    fileName:
      file.fileName || file.path.split("/").pop(),

    extension: file.extension || null,
    language: file.language || "Unknown",
    size: Math.max(0, Math.trunc(Number(file.size) || 0)),
    fileSha: file.sha || null,
    content: file.content,
    isBinary: false,
  };

  return prisma.repositoryFile.upsert({
    where: {
      repositoryId_pathHash: {
        repositoryId,
        pathHash,
      },
    },

    create: {
      repositoryId,
      path: file.path,
      pathHash,
      ...fileData,
    },

    update: {
      path: file.path,
      ...fileData,
    },
  });
};

/**
 * Save downloaded files with limited concurrency.
 */
const persistFiles = async (repositoryId, files) => {
  const successfulFiles = [];
  const failedFiles = [];

  for (let i = 0; i < files.length; i += SAVE_CONCURRENCY) {
    const batch = files.slice(i, i + SAVE_CONCURRENCY);

    const results = await Promise.all(
      batch.map(async (file) => {
        try {
          await saveRepositoryFile(repositoryId, file);

          return {
            success: true,
            path: file.path,
          };
        } catch (error) {
          return {
            success: false,
            path: file.path || "Unknown",
            reason: error.message,
          };
        }
      })
    );

    for (const result of results) {
      if (result.success) {
        successfulFiles.push(result);
      } else {
        failedFiles.push(result);
      }
    }
  }

  return {
    successfulFiles,
    failedFiles,
  };
};

/**
 * Persist a complete repository ingestion result.
 *
 * @param {object} params
 * @param {string} params.repositoryId
 * @param {object} params.ingestionResult
 */
export const persistRepositoryIngestion = async ({
  repositoryId,
  ingestionResult,
}) => {
  if (!repositoryId) {
    throw new Error("Repository ID is required.");
  }

  if (!ingestionResult || !Array.isArray(ingestionResult.files)) {
    throw new Error("A valid repository ingestion result is required.");
  }

  const files = ingestionResult.files;
  const downloadFailures = Array.isArray(ingestionResult.failedFiles)
    ? ingestionResult.failedFiles
    : [];

  const totalFiles = files.length + downloadFailures.length;

  // Confirm that the repository exists.
  const repository = await prisma.repository.findUnique({
    where: {
      id: repositoryId,
    },
  });

  if (!repository) {
    throw new Error("Repository not found in the database.");
  }

  // Create an indexing job.
  const indexingJob = await prisma.indexingJob.create({
    data: {
      repositoryId,
      status: "PROCESSING",
      totalFiles,
      processedFiles: 0,
      failedFiles: downloadFailures.length,
      startedAt: new Date(),
    },
  });

  try {
    // Mark the repository as currently indexing.
    await prisma.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        status: "INDEXING",
      },
    });

    // Save downloaded source files.
    const persistenceResult = await persistFiles(
      repositoryId,
      files
    );

    const allFailures = [
      ...downloadFailures,
      ...persistenceResult.failedFiles,
    ];

    const processedFiles =
      persistenceResult.successfulFiles.length;

    const failedFiles = allFailures.length;

    const isSuccessful =
      failedFiles === 0 && processedFiles > 0;

    const finalStatus = isSuccessful
      ? "COMPLETED"
      : "FAILED";

    const errorMessage = failedFiles > 0
      ? allFailures
          .slice(0, 5)
          .map((failure) => {
            return `${failure.path}: ${failure.reason}`;
          })
          .join("\n")
          .slice(0, 5000)
      : processedFiles === 0
        ? "No repository files were successfully persisted."
        : null;

    // Update job and repository together.
    await prisma.$transaction([
      prisma.indexingJob.update({
        where: {
          id: indexingJob.id,
        },
        data: {
          status: finalStatus,
          processedFiles,
          failedFiles,
          errorMessage,
          completedAt: new Date(),
        },
      }),

      prisma.repository.update({
        where: {
          id: repositoryId,
        },
        data: {
          status: isSuccessful ? "INDEXED" : "FAILED",
          indexedAt: isSuccessful ? new Date() : null,
        },
      }),
    ]);

    return {
      repositoryId,
      indexingJobId: indexingJob.id,

      status: finalStatus,

      summary: {
        totalFiles,
        processedFiles,
        failedFiles,
      },

      failedFileDetails: allFailures,
    };
  } catch (error) {
    // Mark the job and repository as failed if a fatal error occurs.
    await Promise.allSettled([
      prisma.indexingJob.update({
        where: {
          id: indexingJob.id,
        },
        data: {
          status: "FAILED",
          errorMessage: error.message.slice(0, 5000),
          completedAt: new Date(),
        },
      }),

      prisma.repository.update({
        where: {
          id: repositoryId,
        },
        data: {
          status: "FAILED",
        },
      }),
    ]);

    throw error;
  }
};
