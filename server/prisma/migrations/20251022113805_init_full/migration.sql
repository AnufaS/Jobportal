/*
  Warnings:

  - You are about to drop the column `resumeUrls` on the `profile` table. All the data in the column will be lost.
  - Made the column `company` on table `job` required. This step will fail if there are existing NULL values in that column.
  - Made the column `name` on table `profile` required. This step will fail if there are existing NULL values in that column.
  - Made the column `email` on table `profile` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `application` MODIFY `coverLetter` VARCHAR(191) NULL,
    ALTER COLUMN `updatedAt` DROP DEFAULT;

-- AlterTable
ALTER TABLE `job` MODIFY `company` VARCHAR(191) NOT NULL,
    MODIFY `description` VARCHAR(191) NOT NULL,
    ALTER COLUMN `updatedAt` DROP DEFAULT;

-- AlterTable
ALTER TABLE `profile` DROP COLUMN `resumeUrls`,
    MODIFY `name` VARCHAR(191) NOT NULL,
    MODIFY `email` VARCHAR(191) NOT NULL;
