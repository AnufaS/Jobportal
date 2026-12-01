/*
  Warnings:

  - You are about to drop the column `clerkUserId` on the `profile` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX `Profile_clerkUserId_key` ON `profile`;

-- AlterTable
ALTER TABLE `application` MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `job` MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `profile` DROP COLUMN `clerkUserId`,
    MODIFY `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
