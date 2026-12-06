
import { getGitHubRepository } from "./src/services/githubService.js";

try {
  const repository = await getGitHubRepository(
    "facebook",
    "react"
  );

  console.log("Repository verified successfully!");
  console.log(repository);
} catch (error) {
  console.error("GitHub service error:", error.message);
}
