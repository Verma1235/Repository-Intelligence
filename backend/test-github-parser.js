
import { parseGitHubRepositoryUrl } from "./src/utils/githubRepository.js";

try {
  console.log(
    parseGitHubRepositoryUrl("https://github.com/facebook/react")
  );

  console.log(
    parseGitHubRepositoryUrl("https://github.com/vercel/next.js.git")
  );
} catch (error) {
  console.error("Test failed:", error.message);
}
