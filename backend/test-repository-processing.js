
import {
  createHash,
  randomBytes,
  randomUUID,
} from "node:crypto";

import prisma from "./src/config/prisma.js";

import {
  processRepository,
} from "./src/services/repositoryProcessingService.js";

const runTest = async () => {
  let testUserId = null;

  const testId = randomUUID();

  try {
    console.log("========================================");
    console.log(" REPOSITORY INTELLIGENCE");
    console.log(" End-to-End Processing Test");
    console.log("========================================\n");

    // 1. Create a temporary test user.
    const passwordHash = createHash("sha256")
      .update(randomBytes(32))
      .digest("hex");

    const testUser = await prisma.user.create({
      data: {
        name: "Integration Test User",
        email: `integration-test-${testId}@example.com`,
        password: passwordHash,
      },
    });

    testUserId = testUser.id;

    console.log("Temporary user created.");

    // 2. Create a temporary GitHub repository record.
    const testRepository = await prisma.repository.create({
      data: {
        userId: testUser.id,
        githubUrl: "https://github.com/octocat/Hello-World",
        owner: "octocat",
        name: "Hello-World",
        branch: "master",
        status: "PENDING",
      },
    });

    console.log("Repository record created.");
    console.log("Repository:", testRepository.githubUrl);
    console.log("Branch:", testRepository.branch);

    // 3. Execute the complete processing workflow.
    console.log("\nStarting GitHub-to-TiDB processing...\n");

    const result = await processRepository({
      repositoryId: testRepository.id,
    });

    console.log("\n========================================");
    console.log(" PROCESSING RESULT");
    console.log("========================================");

    console.dir(result, {
      depth: null,
    });

    // 4. Verify the actual database records.
    const savedRepository = await prisma.repository.findUnique({
      where: {
        id: testRepository.id,
      },

      include: {
        files: true,
        indexingJobs: true,
      },
    });

    console.log("\n========================================");
    console.log(" DATABASE VERIFICATION");
    console.log("========================================");

    console.log("Repository status:", savedRepository.status);
    console.log("Saved files:", savedRepository.files.length);
    console.log("Indexing jobs:", savedRepository.indexingJobs.length);

    console.log("\nSaved source files:");

    console.table(
      savedRepository.files.map((file) => ({
        path: file.path,
        language: file.language,
        size: file.size,
        sha: file.fileSha,
      }))
    );

    console.log("\nIndexing jobs:");

    console.table(
      savedRepository.indexingJobs.map((job) => ({
        status: job.status,
        totalFiles: job.totalFiles,
        processedFiles: job.processedFiles,
        failedFiles: job.failedFiles,
      }))
    );

    // 5. Validate the result.
    if (
      savedRepository.status !== "INDEXED" ||
      savedRepository.files.length === 0 ||
      savedRepository.indexingJobs.length === 0 ||
      savedRepository.indexingJobs[0].status !== "COMPLETED"
    ) {
      throw new Error(
        "End-to-end verification failed. Check the processing and database results."
      );
    }

    console.log("\n========================================");
    console.log(" TEST RESULT");
    console.log("========================================");

    console.log("SUCCESS: GitHub-to-TiDB processing works.");
  } catch (error) {
    console.error("\n========================================");
    console.error(" INTEGRATION TEST FAILED");
    console.error("========================================");

    console.error("Error:", error.message);

    process.exitCode = 1;
  } finally {
    // 6. Clean up temporary test data.
    if (testUserId) {
      try {
        await prisma.user.delete({
          where: {
            id: testUserId,
          },
        });

        console.log("\nTemporary test data cleaned up.");
      } catch (cleanupError) {
        console.error(
          "Cleanup failed:",
          cleanupError.message
        );

        process.exitCode = 1;
      }
    }

    await prisma.$disconnect();
  }
};

runTest();

