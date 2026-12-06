
import express from "express";

import { authenticateUser } from "../middleware/auth.middleware.js";
import {
  getRepositoryFileContent,
} from "../controllers/repositoryFileContent.controller.js";
import {
  getUserRepositories,
  createRepository,
  getRepositoryById,
  getRepositoryJobs,
  indexRepository,
} from "../controllers/repository.controller.js";

import {
  getRepositoryFiles,
} from "../controllers/repositoryFile.controller.js";

const router = express.Router();

// All repository endpoints require authentication.
router.use(authenticateUser);

// List and register repositories.
router.get("/", getUserRepositories);
router.post("/", createRepository);

// Repository-specific endpoints.
router.get("/:repositoryId/jobs", getRepositoryJobs);
router.post("/:repositoryId/index", indexRepository);

// Retrieve paginated indexed-file metadata.
router.get("/:repositoryId/files", getRepositoryFiles);

// Retrieve repository details.
router.get("/:repositoryId", getRepositoryById);

router.get(
  "/:repositoryId/files/:fileId",
  getRepositoryFileContent
);

export default router;
