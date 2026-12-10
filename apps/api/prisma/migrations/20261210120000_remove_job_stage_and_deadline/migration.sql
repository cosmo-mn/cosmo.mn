UPDATE `JobPosting`
SET `isPublished` = false
WHERE `stage` = 'DECIDED'
   OR (`closesAt` IS NOT NULL AND `closesAt` < UTC_TIMESTAMP(3));

-- AlterTable
ALTER TABLE `JobPosting` DROP COLUMN `stage`,
    DROP COLUMN `closesAt`;
