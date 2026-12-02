-- AlterTable
ALTER TABLE `SiteSetting` ADD COLUMN `hrCultureSecondImageId` INTEGER NULL,
    ADD COLUMN `hrCultureThirdImageId` INTEGER NULL;
-- AddForeignKey
ALTER TABLE `SiteSetting` ADD CONSTRAINT `SiteSetting_hrCultureSecondImageId_fkey` FOREIGN KEY (`hrCultureSecondImageId`) REFERENCES `Media`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `SiteSetting` ADD CONSTRAINT `SiteSetting_hrCultureThirdImageId_fkey` FOREIGN KEY (`hrCultureThirdImageId`) REFERENCES `Media`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
