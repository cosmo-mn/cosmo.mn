-- AlterTable
ALTER TABLE `SiteSetting` DROP COLUMN `whatsappNumber`;

-- CreateTable
CREATE TABLE `WhatsappContact` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `number` VARCHAR(32) NOT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `WhatsappContactTranslation` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `contactId` INTEGER NOT NULL,
    `locale` ENUM('mn', 'en', 'zh') NOT NULL,
    `name` VARCHAR(255) NOT NULL,

    UNIQUE INDEX `WhatsappContactTranslation_contactId_locale_key`(`contactId`, `locale`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `WhatsappContactTranslation` ADD CONSTRAINT `WhatsappContactTranslation_contactId_fkey` FOREIGN KEY (`contactId`) REFERENCES `WhatsappContact`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

