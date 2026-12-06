
import {
  ingestGitHubRepository,
} from "./src/services/repositoryIngestionService.js";

const runTest = async () => {
  try {
    console.log("========================================");
    console.log(" REPOSITORY INTELLIGENCE");
    console.log(" GitHub Repository Ingestion Test");
    console.log("========================================\n");

    const repositoryConfig = {
      owner: "vercel",
      repository: "next.js",
      branch: "canary",
    };

    console.log("Repository Configuration:");
    console.log(repositoryConfig);

    console.log("\nStarting repository ingestion...\n");

    const result = await ingestGitHubRepository(repositoryConfig);

    // Repository information
    console.log("\n========================================");
    console.log(" REPOSITORY INFORMATION");
    console.log("========================================");

    console.log({
      owner: result.repository.owner,
      name: result.repository.name,
      branch: result.repository.branch,
      treeSha: result.repository.treeSha,
    });

    // Ingestion summary
    console.log("\n========================================");
    console.log(" INGESTION SUMMARY");
    console.log("========================================");

    console.table(result.summary);

    // Downloaded file preview
    console.log("\n========================================");
    console.log(" DOWNLOADED FILES");
    console.log("========================================");

    if (result.files.length === 0) {
      console.log("No files were downloaded.");
    } else {
      console.table(
        result.files.slice(0, 10).map((file) => ({
          path: file.path,
          language: file.language,
          size: file.size,
          sha: file.sha,
        }))
      );
    }

    // Source code preview
    console.log("\n========================================");
    console.log(" SOURCE CODE PREVIEW");
    console.log("========================================");

    if (result.files.length > 0) {
      const firstFile = result.files[0];

      console.log("File:", firstFile.path);
      console.log("Language:", firstFile.language);
      console.log("\nContent:\n");

      console.log(firstFile.content.slice(0, 1000));
    }

    // Failed files
    console.log("\n========================================");
    console.log(" FAILED FILES");
    console.log("========================================");

    if (result.failedFiles.length === 0) {
      console.log("No failed downloads.");
    } else {
      console.table(result.failedFiles.slice(0, 10));
    }

    // Ignored files
    console.log("\n========================================");
    console.log(" IGNORED FILES");
    console.log("========================================");

    if (result.ignoredFiles.length === 0) {
      console.log("No ignored files.");
    } else {
      console.table(result.ignoredFiles.slice(0, 10));
    }

    // Final status
    console.log("\n========================================");
    console.log(" TEST RESULT");
    console.log("========================================");

    if (
      result.summary.downloadedFiles > 0 &&
      result.files.every((file) => typeof file.content === "string")
    ) {
      console.log("SUCCESS: Repository ingestion is working.");
    } else {
      console.log("WARNING: No valid source files were downloaded.");
    }

    console.log("\n========================================");

  } catch (error) {
    console.error("\n========================================");
    console.error(" INGESTION TEST FAILED");
    console.error("========================================");

    console.error("Error:", error.message);

    if (error.cause) {
      console.error("Cause:", error.cause);
    }

    process.exitCode = 1;
  }
};

runTest();
