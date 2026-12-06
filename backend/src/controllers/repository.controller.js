
import prisma from "../config/prisma.js";

import { getGitHubRepository, getGitHubBranchCommit } from "../services/githubService.js";
import { processRepository } from "../services/repositoryProcessingService.js";
import { parseGitHubRepositoryUrl } from "../utils/githubRepository.js";

/**
 * Convert GitHub API failures into useful HTTP errors.
 */
const createGitHubError = (error) => {
  const message = error.message || "Unable to validate the GitHub repository.";

  const statusCode = message.toLowerCase().includes("rate limit")
    ? 503
    : message.toLowerCase().includes("timed out")
      ? 504
      : message.toLowerCase().includes("not found") ||
          message.toLowerCase().includes("private repositories")
        ? 422
        : 502;

  error.statusCode = statusCode;
  return error;
};

/**
 * GET /api/repositories
 * List repositories belonging to the authenticated user.
 */
export const getUserRepositories = async (req, res, next) => {
  try {
    const repositories = await prisma.repository.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        _count: {
          select: {
            files: true,
            indexingJobs: true,
          },
        },
        indexingJobs: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
    });

    return res.status(200).json({
      success: true,
      count: repositories.length,
      repositories,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/repositories
 * Register a public GitHub repository for the authenticated user.
 *
 * Body:
 * {
 *   "githubUrl": "https://github.com/owner/repository",
 *   "branch": "main" // optional
 * }
 */
export const createRepository = async (req, res, next) => {
  try {
    const { githubUrl, branch: requestedBranch } = req.body || {};

    let parsedRepository;

    try {
      parsedRepository = parseGitHubRepositoryUrl(githubUrl);
    } catch (error) {
      error.statusCode = 400;
      throw error;
    }

    if (
      requestedBranch !== undefined &&
      typeof requestedBranch !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Branch must be a string.",
      });
    }

    const branchInput = requestedBranch?.trim();

    if (branchInput && branchInput.length > 191) {
      return res.status(400).json({
        success: false,
        message: "Branch name is too long.",
      });
    }

    // Fetch repository metadata from GitHub.
    let githubRepository;

    try {
      githubRepository = await getGitHubRepository(
        parsedRepository.owner,
        parsedRepository.name
      );
    } catch (error) {
      throw createGitHubError(error);
    }

    const branch = branchInput || githubRepository.defaultBranch;

    if (!branch) {
      return res.status(422).json({
        success: false,
        message: "GitHub did not provide a default branch.",
      });
    }

    // Validate that the requested branch actually exists.
    let commit;

    try {
      commit = await getGitHubBranchCommit(
        githubRepository.owner,
        githubRepository.name,
        branch
      );
    } catch (error) {
      throw createGitHubError(error);
    }

    const canonicalGithubUrl =
      `https://github.com/${githubRepository.owner}/${githubRepository.name}`;

    // Check whether this user already added the repository.
    const existingRepository = await prisma.repository.findUnique({
      where: {
        userId_githubUrl: {
          userId: req.user.id,
          githubUrl: canonicalGithubUrl,
        },
      },
    });

    if (existingRepository) {
      return res.status(409).json({
        success: false,
        message: "You have already added this repository.",
        repository: existingRepository,
      });
    }

    const repository = await prisma.repository.create({
      data: {
        userId: req.user.id,
        githubUrl: canonicalGithubUrl,
        owner: githubRepository.owner,
        name: githubRepository.name,
        branch,
        commitSha: commit.commitSha,
        status: "PENDING",
      },
    });

    return res.status(201).json({
      success: true,
      message: "GitHub repository added successfully.",
      repository,
    });
  } catch (error) {
    // Handle a duplicate created by a concurrent request.
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "You have already added this repository.",
      });
    }

    next(error);
  }
};

/**
 * GET /api/repositories/:repositoryId
 * Get one repository owned by the authenticated user.
 */
export const getRepositoryById = async (req, res, next) => {
  try {
    const repository = await prisma.repository.findFirst({
      where: {
        id: req.params.repositoryId,
        userId: req.user.id,
      },
      include: {
        _count: {
          select: {
            files: true,
            indexingJobs: true,
          },
        },
        indexingJobs: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
    });

    if (!repository) {
      return res.status(404).json({
        success: false,
        message: "Repository not found.",
      });
    }

    return res.status(200).json({
      success: true,
      repository,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/repositories/:repositoryId/jobs
 * Get recent indexing jobs for an owned repository.
 */
export const getRepositoryJobs = async (req, res, next) => {
  try {
    const repository = await prisma.repository.findFirst({
      where: {
        id: req.params.repositoryId,
        userId: req.user.id,
      },
      select: {
        id: true,
      },
    });

    if (!repository) {
      return res.status(404).json({
        success: false,
        message: "Repository not found.",
      });
    }

    const jobs = await prisma.indexingJob.findMany({
      where: {
        repositoryId: repository.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/repositories/:repositoryId/index
 * Start repository indexing.
 *
 * This MVP endpoint waits for the existing processing service to finish.
 */
export const indexRepository = async (req, res, next) => {
  try {
    const repository = await prisma.repository.findFirst({
      where: {
        id: req.params.repositoryId,
        userId: req.user.id,
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!repository) {
      return res.status(404).json({
        success: false,
        message: "Repository not found.",
      });
    }

    if (repository.status === "INDEXING") {
      return res.status(409).json({
        success: false,
        message: "This repository is already being indexed.",
      });
    }

    // Atomically acquire the indexing state to reduce duplicate requests.
    const lockResult = await prisma.repository.updateMany({
      where: {
        id: repository.id,
        userId: req.user.id,
        status: {
          not: "INDEXING",
        },
      },
      data: {
        status: "INDEXING",
      },
    });

    if (lockResult.count === 0) {
      return res.status(409).json({
        success: false,
        message: "This repository is already being indexed.",
      });
    }

    const result = await processRepository({
      repositoryId: repository.id,
    });

    return res.status(200).json({
      success: true,
      message:
        result.indexing.status === "COMPLETED"
          ? "Repository indexing completed."
          : "Repository processing finished with errors.",
      result,
    });
  } catch (error) {
    next(error);
  }
};
