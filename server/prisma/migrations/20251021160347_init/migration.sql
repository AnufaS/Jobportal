-- AlterTable
ALTER TABLE `application` ALTER COLUMN `updatedAt` DROP DEFAULT;

-- AlterTable
ALTER TABLE `job` ALTER COLUMN `updatedAt` DROP DEFAULT;

-- AlterTable
ALTER TABLE `profile` ALTER COLUMN `updatedAt` DROP DEFAULT;
