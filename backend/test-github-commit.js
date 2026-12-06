
import {
  getGitHubRepository,
  getGitHubBranchCommit,
} from "./src/services/githubService.js";

const runTest = async () => {
  try {
    console.log("================================");
    console.log(" GITHUB SERVICE TEST");
    console.log("================================");

    const owner = "octocat";
    const repository = "Hello-World";
    const branch = "master";

    if (!process.env.GITHUB_TOKEN?.trim()) {
      throw new Error("GITHUB_TOKEN is missing from backend/.env");
    }

    console.log("\nFetching repository metadata...");

    const metadata = await getGitHubRepository(
      owner,
      repository
    );

    console.log({
      fullName: metadata.fullName,
      defaultBranch: metadata.defaultBranch,
      stars: metadata.stars,
    });

    console.log("\nFetching latest branch commit...");

    const commit = await getGitHubBranchCommit(
      owner,
      repository,
      branch
    );

    console.log({
      commitSha: commit.commitSha,
      message: commit.message,
      committedAt: commit.committedAt,
    });

    console.log("\nSUCCESS: GitHub metadata and commit retrieval work.");
  } catch (error) {
    console.error("\nGITHUB TEST FAILED:");
    console.error(error.message);

    process.exitCode = 1;
  }
};

runTest();
