-- CreateTable
CREATE TABLE `repository_files` (
    `id` VARCHAR(191) NOT NULL,
    `repositoryId` VARCHAR(191) NOT NULL,
    `path` TEXT NOT NULL,
    `pathHash` VARCHAR(64) NOT NULL,
    `fileName` VARCHAR(255) NOT NULL,
    `extension` VARCHAR(32) NULL,
    `language` VARCHAR(100) NULL,
    `size` INTEGER NOT NULL DEFAULT 0,
    `fileSha` VARCHAR(64) NULL,
    `content` LONGTEXT NULL,
    `isBinary` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `repository_files_repositoryId_idx`(`repositoryId`),
    INDEX `repository_files_repositoryId_language_idx`(`repositoryId`, `language`),
    UNIQUE INDEX `repository_files_repositoryId_pathHash_key`(`repositoryId`, `pathHash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `indexing_jobs` (
    `id` VARCHAR(191) NOT NULL,
    `repositoryId` VARCHAR(191) NOT NULL,
    `status` ENUM('QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED') NOT NULL DEFAULT 'QUEUED',
    `totalFiles` INTEGER NOT NULL DEFAULT 0,
    `processedFiles` INTEGER NOT NULL DEFAULT 0,
    `failedFiles` INTEGER NOT NULL DEFAULT 0,
    `errorMessage` TEXT NULL,
    `startedAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `indexing_jobs_repositoryId_idx`(`repositoryId`),
    INDEX `indexing_jobs_repositoryId_status_idx`(`repositoryId`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `repository_files` ADD CONSTRAINT `repository_files_repositoryId_fkey` FOREIGN KEY (`repositoryId`) REFERENCES `repositories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `indexing_jobs` ADD CONSTRAINT `indexing_jobs_repositoryId_fkey` FOREIGN KEY (`repositoryId`) REFERENCES `repositories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
