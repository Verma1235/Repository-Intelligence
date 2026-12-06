
import {
  createHash,
  randomBytes,
  randomUUID,
} from "node:crypto";

import prisma from "./src/config/prisma.js";

import {
  persistRepositoryIngestion,
} from "./src/services/repositoryPersistenceService.js";

const runTest = async () => {
  let testUserId = null;

  const testId = randomUUID();

  try {
    console.log("========================================");
    console.log(" REPOSITORY INTELLIGENCE");
    console.log(" Repository Persistence Test");
    console.log("========================================\n");

    // 1. Create a temporary test user.
    const passwordHash = createHash("sha256")
      .update(randomBytes(32))
      .digest("hex");

    const testUser = await prisma.user.create({
      data: {
        name: "Persistence Test User",
        email: `persistence-test-${testId}@example.com`,
        password: passwordHash,
      },
    });

    testUserId = testUser.id;

    console.log("Temporary test user created.");

    // 2. Create a temporary repository.
    const testRepository = await prisma.repository.create({
      data: {
        userId: testUser.id,
        githubUrl: `https://github.com/persistence-test/${testId}`,
        owner: "persistence-test",
        name: `test-repository-${testId}`,
        branch: "main",
        status: "PENDING",
      },
    });

    console.log("Temporary repository created.");
    console.log("Repository ID:", testRepository.id);

    // 3. Prepare sample ingestion data.
    const ingestionResult = {
      repository: {
        owner: "persistence-test",
        name: testRepository.name,
        branch: "main",
        treeSha: "test-tree-sha",
      },

      summary: {
        totalEntries: 3,
        totalFiles: 2,
        totalDirectories: 1,
        acceptedFiles: 2,
        ignoredFiles: 0,
        downloadedFiles: 2,
        failedFiles: 0,
      },

      files: [
        {
          path: "src/index.js",
          fileName: "index.js",
          extension: ".js",
          language: "JavaScript",
          size: 85,
          sha: "test-file-sha-001",
          content: `
const greeting = "Hello Repository Intelligence";

export default greeting;
          `.trim(),
        },

        {
          path: "src/utils/helper.js",
          fileName: "helper.js",
          extension: ".js",
          language: "JavaScript",
          size: 95,
          sha: "test-file-sha-002",
          content: `
export const add = (a, b) => {
  return a + b;
};
          `.trim(),
        },
      ],

      ignoredFiles: [],
      failedFiles: [],
    };

    // 4. Persist repository ingestion data.
    console.log("\nSaving repository files to TiDB...\n");

    const result = await persistRepositoryIngestion({
      repositoryId: testRepository.id,
      ingestionResult,
    });

    console.log("PERSISTENCE RESULT");
    console.log("----------------------------------------");
    console.log(result);

    // 5. Verify records directly from TiDB.
    const savedRepository = await prisma.repository.findUnique({
      where: {
        id: testRepository.id,
      },

      include: {
        files: true,
        indexingJobs: true,
      },
    });

    console.log("\nDATABASE VERIFICATION");
    console.log("----------------------------------------");

    console.log("Repository status:", savedRepository.status);
    console.log("Saved files:", savedRepository.files.length);
    console.log("Indexing jobs:", savedRepository.indexingJobs.length);

    console.table(
      savedRepository.files.map((file) => ({
        path: file.path,
        language: file.language,
        size: file.size,
        pathHash: file.pathHash,
      }))
    );

    console.table(
      savedRepository.indexingJobs.map((job) => ({
        status: job.status,
        totalFiles: job.totalFiles,
        processedFiles: job.processedFiles,
        failedFiles: job.failedFiles,
      }))
    );

    // 6. Validate expected results.
    if (
      savedRepository.status !== "INDEXED" ||
      savedRepository.files.length !== 2 ||
      savedRepository.indexingJobs.length !== 1 ||
      savedRepository.indexingJobs[0].status !== "COMPLETED"
    ) {
      throw new Error("Database verification failed.");
    }

    console.log("\nSUCCESS: Repository persistence is working.");
  } catch (error) {
    console.error("\nPERSISTENCE TEST FAILED");
    console.error("Error:", error.message);

    process.exitCode = 1;
  } finally {
    // 7. Remove temporary test data.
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
          "Test cleanup failed:",
          cleanupError.message
        );

        process.exitCode = 1;
      }
    }

    await prisma.$disconnect();
  }
};

runTest();
