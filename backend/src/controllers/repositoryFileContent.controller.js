import prisma from "../config/prisma.js";

/**
 * Get the source content of one indexed repository file.
 *
 * Security:
 * 1. Verify that the repository belongs to the authenticated user.
 * 2. Verify that the requested file belongs to that repository.
 * 3. Never return binary file content.
 */
export const getRepositoryFileContent = async (req, res) => {
  try {
    const { repositoryId, fileId } = req.params;
    const userId = req.user?.id;

    // Validate request parameters.
    if (!repositoryId || !fileId) {
      return res.status(400).json({
        success: false,
        message: "Repository ID and file ID are required.",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Step 1: Verify repository ownership.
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
      },
    });

    if (!repository) {
      return res.status(404).json({
        success: false,
        message: "Repository not found.",
      });
    }

    // Step 2: Find the requested non-binary file
    // inside the verified repository.
    const file = await prisma.repositoryFile.findFirst({
      where: {
        id: fileId,
        repositoryId: repository.id,
        isBinary: false,
      },
      select: {
        id: true,
        path: true,
        fileName: true,
        extension: true,
        language: true,
        size: true,
        content: true,
        fileSha: true,
      },
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "Indexed source file not found.",
      });
    }

    // Step 3: Return the file content and metadata.
    return res.status(200).json({
      success: true,
      message: "File content retrieved successfully.",
      repository,
      file: {
        id: file.id,
        path: file.path,
        fileName: file.fileName,
        extension: file.extension,
        language: file.language,
        size: file.size,
        fileSha: file.fileSha,
        content: file.content,
      },
    });
  } catch (error) {
    console.error("Get repository file content error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve repository file content.",
    });
  }
};