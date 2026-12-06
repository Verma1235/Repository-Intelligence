
import { apiGet, apiPost } from "@/lib/api";

/**
 * Repository API service
 *
 * Authentication is handled by the existing API client
 * using credentials: "include".
 */
export const repositoryService = {
  /**
   * Fetch all repositories belonging to the authenticated user.
   */
  async getRepositories() {
    return apiGet("/repositories");
  },

  /**
   * Add a GitHub repository.
   */
  async createRepository(repositoryData) {
    return apiPost("/repositories", repositoryData);
  },

  /**
   * Fetch a repository by its ID.
   */
  async getRepositoryById(repositoryId) {
    if (!repositoryId) {
      throw new Error("Repository ID is required.");
    }

    return apiGet(
      `/repositories/${encodeURIComponent(repositoryId)}`
    );
  },

  /**
   * Fetch indexing jobs for a repository.
   */
  async getRepositoryJobs(repositoryId) {
    if (!repositoryId) {
      throw new Error("Repository ID is required.");
    }

    return apiGet(
      `/repositories/${encodeURIComponent(repositoryId)}/jobs`
    );
  },

  /**
   * Start repository indexing.
   */
  async indexRepository(repositoryId) {
    if (!repositoryId) {
      throw new Error("Repository ID is required.");
    }

    return apiPost(
      `/repositories/${encodeURIComponent(repositoryId)}/index`
    );
  },

  /**
   * Fetch paginated indexed files for a repository.
   *
   * @param {string} repositoryId
   * @param {{ page?: number, limit?: number, q?: string }} options
   */
  async getRepositoryFiles(repositoryId, options = {}) {
    if (!repositoryId) {
      throw new Error("Repository ID is required.");
    }

    const {
      page = 1,
      limit = 30,
      q = "",
    } = options;

    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (q.trim()) {
      params.set("q", q.trim());
    }

    return apiGet(
      `/repositories/${encodeURIComponent(repositoryId)}/files?${params.toString()}`
    );
  },
};
