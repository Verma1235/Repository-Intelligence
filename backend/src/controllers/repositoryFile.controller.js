
import prisma from "../config/prisma.js";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 30;
const MAX_LIMIT = 100;

const parsePositiveInteger = (value, fallback) => {
  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return fallback;
  }

  return parsed;
};

/**
 * Get paginated indexed files for a repository.
 *
 * GET /api/repositories/:repositoryId/files
 *
 * Requires authentication.
 */
export const getRepositoryFiles = async (req, res, next) => {
  try {
    const { repositoryId } = req.params;
    const userId = req.user?.id;

    if (!repositoryId) {
      return res.status(400).json({
        success: false,
        message: "Repository ID is required.",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication is required.",
      });
    }

    const page = parsePositiveInteger(
      req.query.page,
      DEFAULT_PAGE
    );

    const requestedLimit = parsePositiveInteger(
      req.query.limit,
      DEFAULT_LIMIT
    );

    const limit = Math.min(requestedLimit, MAX_LIMIT);
    const skip = (page - 1) * limit;

    if (!Number.isSafeInteger(skip)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters.",
      });
    }

    const searchQuery =
      typeof req.query.q === "string"
        ? req.query.q.trim().slice(0, 150)
        : "";

    // Verify repository ownership before accessing its files.
    const repository = await prisma.repository.findFirst({
      where: {
        id: repositoryId,
        userId,
      },
      select: {
        id: true,
        owner: true,
        name: true,
        branch: true,
        status: true,
      },
    });

    if (!repository) {
      return res.status(404).json({
        success: false,
        message: "Repository not found.",
      });
    }

    const fileWhere = {
      repositoryId,
      isBinary: false,

      ...(searchQuery
        ? {
            OR: [
              {
                path: {
                  contains: searchQuery,
                },
              },
              {
                fileName: {
                  contains: searchQuery,
                },
              },
              {
                language: {
                  contains: searchQuery,
                },
              },
            ],
          }
        : {}),
    };

    const [files, totalFiles] = await Promise.all([
      prisma.repositoryFile.findMany({
        where: fileWhere,

        select: {
          id: true,
          path: true,
          fileName: true,
          extension: true,
          language: true,
          size: true,
          fileSha: true,
          createdAt: true,
          updatedAt: true,
        },

        orderBy: {
          path: "asc",
        },

        skip,
        take: limit,
      }),

      prisma.repositoryFile.count({
        where: fileWhere,
      }),
    ]);

    const totalPages = Math.ceil(totalFiles / limit);

    return res.status(200).json({
      success: true,
      message: "Repository files retrieved successfully.",

      repository,

      files,

      pagination: {
        page,
        limit,
        totalFiles,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};
