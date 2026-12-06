
import { getGitHubRepositoryTree } from "./src/services/githubService.js";

try {
  const result = await getGitHubRepositoryTree(
    "facebook",
    "react",
    "main"
  );

  console.log("Repository tree fetched successfully!");

  console.log("Commit SHA:", result.commitSha);
  console.log("Total entries:", result.totalEntries);
  console.log("Total files:", result.totalFiles);
  console.log("Total directories:", result.totalDirectories);

  console.log("\nFirst 10 files:");

  console.log(result.files.slice(0, 10));

  console.log("\nFirst 10 directories:");

  console.log(result.directories.slice(0, 10));
} catch (error) {
  console.error("GitHub tree error:", error.message);
}
