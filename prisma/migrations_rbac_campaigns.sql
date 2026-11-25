ALTER TABLE `AdminUser`
  MODIFY COLUMN `role` ENUM('SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER') NOT NULL DEFAULT 'ADMIN',
  ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME(3) NULL,
  ADD COLUMN IF NOT EXISTS `deletedBy` VARCHAR(191) NULL;
CREATE INDEX IF NOT EXISTS `AdminUser_deletedAt_idx` ON `AdminUser`(`deletedAt`);

ALTER TABLE `InboundSubmission`
  ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME(3) NULL,
  ADD COLUMN IF NOT EXISTS `deletedBy` VARCHAR(191) NULL;
CREATE INDEX IF NOT EXISTS `InboundSubmission_deletedAt_idx` ON `InboundSubmission`(`deletedAt`);

ALTER TABLE `BlogPost`
  ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME(3) NULL,
  ADD COLUMN IF NOT EXISTS `deletedBy` VARCHAR(191) NULL;
CREATE INDEX IF NOT EXISTS `BlogPost_deletedAt_idx` ON `BlogPost`(`deletedAt`);

ALTER TABLE `CaseStudy`
  ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME(3) NULL,
  ADD COLUMN IF NOT EXISTS `deletedBy` VARCHAR(191) NULL;
CREATE INDEX IF NOT EXISTS `CaseStudy_deletedAt_idx` ON `CaseStudy`(`deletedAt`);

ALTER TABLE `CareerRole`
  ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME(3) NULL,
  ADD COLUMN IF NOT EXISTS `deletedBy` VARCHAR(191) NULL;
CREATE INDEX IF NOT EXISTS `CareerRole_deletedAt_idx` ON `CareerRole`(`deletedAt`);

ALTER TABLE `WhiteLabelTemplate`
  ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME(3) NULL,
  ADD COLUMN IF NOT EXISTS `deletedBy` VARCHAR(191) NULL;
CREATE INDEX IF NOT EXISTS `WhiteLabelTemplate_deletedAt_idx` ON `WhiteLabelTemplate`(`deletedAt`);

ALTER TABLE `FaqItem`
  ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME(3) NULL,
  ADD COLUMN IF NOT EXISTS `deletedBy` VARCHAR(191) NULL;
CREATE INDEX IF NOT EXISTS `FaqItem_deletedAt_idx` ON `FaqItem`(`deletedAt`);

CREATE TABLE IF NOT EXISTS `NewsCampaign` (
    `id` VARCHAR(191) NOT NULL,
    `subject` VARCHAR(220) NOT NULL,
    `previewText` VARCHAR(255) NULL,
    `bodyText` LONGTEXT NOT NULL,
    `ctaLabel` VARCHAR(120) NULL,
    `ctaUrl` VARCHAR(500) NULL,
    `status` ENUM('DRAFT', 'SENT', 'PARTIAL_FAILED') NOT NULL DEFAULT 'DRAFT',
    `recipientCount` INTEGER NOT NULL DEFAULT 0,
    `sentCount` INTEGER NOT NULL DEFAULT 0,
    `failedCount` INTEGER NOT NULL DEFAULT 0,
    `createdBy` VARCHAR(191) NOT NULL,
    `sentBy` VARCHAR(191) NULL,
    `sentAt` DATETIME(3) NULL,
    `deletedAt` DATETIME(3) NULL,
    `deletedBy` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `NewsCampaign_deletedAt_idx`(`deletedAt`),
    INDEX `NewsCampaign_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

