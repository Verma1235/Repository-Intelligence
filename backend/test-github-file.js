
import { getGitHubFileContent } from "./src/services/githubService.js";

try {
  const file = await getGitHubFileContent(
    "facebook",
    "react",
    "README.md",
    "main"
  );

  console.log("File downloaded successfully!");

  console.log("Path:", file.path);
  console.log("SHA:", file.sha);
  console.log("Size:", file.size);

  console.log("\nContent preview:\n");

  console.log(file.content.slice(0, 1000));
} catch (error) {
  console.error("File download error:", error.message);
}
