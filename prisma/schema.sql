-- CreateTable
CREATE TABLE `AdminUser` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `passwordHash` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `jobTitle` VARCHAR(120) NULL,
    `avatarUrl` VARCHAR(500) NULL,
    `themePreference` VARCHAR(16) NOT NULL DEFAULT 'SYSTEM',
    `notifyNewLead` BOOLEAN NOT NULL DEFAULT true,
    `notifyContentPublished` BOOLEAN NOT NULL DEFAULT false,
    `role` ENUM('SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER') NOT NULL DEFAULT 'ADMIN',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `sessionVersion` INTEGER NOT NULL DEFAULT 1,
    `twoFactorEnabled` BOOLEAN NOT NULL DEFAULT false,
    `twoFactorSecret` TEXT NULL,
    `backupCodes` TEXT NULL,
    `failedAttempts` INTEGER NOT NULL DEFAULT 0,
    `lockoutUntil` DATETIME(3) NULL,
    `lockoutCount24h` INTEGER NOT NULL DEFAULT 0,
    `lastLoginAt` DATETIME(3) NULL,
    `lastLoginIp` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,
    `deletedBy` VARCHAR(191) NULL,

    UNIQUE INDEX `AdminUser_email_key`(`email`),
    INDEX `AdminUser_deletedAt_idx`(`deletedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PasswordResetToken` (
    `id` VARCHAR(191) NOT NULL,
    `tokenHash` VARCHAR(191) NOT NULL,
    `adminUserId` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `usedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `PasswordResetToken_tokenHash_key`(`tokenHash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LoginAttempt` (
    `id` VARCHAR(191) NOT NULL,
    `ipAddress` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `attemptType` ENUM('LOGIN', 'TWO_FACTOR', 'FORGOT_PASSWORD') NOT NULL DEFAULT 'LOGIN',
    `success` BOOLEAN NOT NULL,
    `cleared` BOOLEAN NOT NULL DEFAULT false,
    `userAgent` TEXT NULL,
    `timestamp` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `LoginAttempt_ipAddress_attemptType_cleared_timestamp_idx`(`ipAddress`, `attemptType`, `cleared`, `timestamp`),
    INDEX `LoginAttempt_email_attemptType_cleared_timestamp_idx`(`email`, `attemptType`, `cleared`, `timestamp`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SecurityAuditLog` (
    `id` VARCHAR(191) NOT NULL,
    `adminUserId` VARCHAR(191) NULL,
    `action` VARCHAR(191) NOT NULL,
    `ipAddress` VARCHAR(191) NOT NULL,
    `userAgent` TEXT NULL,
    `details` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `SecurityAuditLog_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InboundSubmission` (
    `id` VARCHAR(191) NOT NULL,
    `referenceCode` VARCHAR(191) NOT NULL,
    `type` ENUM('PARTNERSHIP', 'CAREER', 'WHITE_LABEL', 'BOOKING', 'CONNECT', 'CONTACT', 'NEWSLETTER') NOT NULL,
    `status` ENUM('NEW', 'IN_REVIEW', 'CONTACTED', 'ARCHIVED') NOT NULL DEFAULT 'NEW',
    `fullName` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `companyName` VARCHAR(191) NULL,
    `sourcePage` VARCHAR(191) NOT NULL,
    `summary` TEXT NULL,
    `payloadJson` LONGTEXT NOT NULL,
    `cvFileName` VARCHAR(191) NULL,
    `cvFilePath` VARCHAR(191) NULL,
    `internalNotes` TEXT NULL,
    `reviewedBy` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,
    `deletedBy` VARCHAR(191) NULL,

    UNIQUE INDEX `InboundSubmission_referenceCode_key`(`referenceCode`),
    INDEX `InboundSubmission_type_status_idx`(`type`, `status`),
    INDEX `InboundSubmission_createdAt_idx`(`createdAt`),
    INDEX `InboundSubmission_deletedAt_idx`(`deletedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BlogPost` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `excerpt` TEXT NOT NULL,
    `categoryLabel` VARCHAR(191) NOT NULL,
    `filterKey` VARCHAR(191) NOT NULL,
    `readTime` VARCHAR(191) NOT NULL DEFAULT '7 min read',
    `author` VARCHAR(191) NOT NULL DEFAULT 'PHOENNIXAI TEAM',
    `dateLabel` VARCHAR(191) NOT NULL,
    `featuredImage` VARCHAR(191) NULL,
    `imagePosition` VARCHAR(191) NULL,
    `sectionsJson` LONGTEXT NOT NULL,
    `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    `isPublished` BOOLEAN NOT NULL DEFAULT true,
    `publishedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,
    `deletedBy` VARCHAR(191) NULL,

    UNIQUE INDEX `BlogPost_slug_key`(`slug`),
    INDEX `BlogPost_deletedAt_idx`(`deletedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CaseStudy` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `clientName` VARCHAR(191) NOT NULL,
    `metricHighlight` VARCHAR(191) NOT NULL,
    `infrastructureType` VARCHAR(191) NOT NULL DEFAULT 'PRODUCTION READY PIPELINE',
    `headline` VARCHAR(191) NOT NULL,
    `dateLabel` VARCHAR(191) NOT NULL,
    `summary` TEXT NOT NULL,
    `techStackJson` TEXT NOT NULL,
    `bottleneck` TEXT NOT NULL,
    `architecture` TEXT NOT NULL,
    `financialImpact` TEXT NOT NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT true,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,
    `deletedBy` VARCHAR(191) NULL,

    UNIQUE INDEX `CaseStudy_slug_key`(`slug`),
    INDEX `CaseStudy_deletedAt_idx`(`deletedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CareerRole` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `displayName` VARCHAR(191) NOT NULL,
    `team` VARCHAR(191) NOT NULL,
    `locationType` VARCHAR(191) NOT NULL,
    `summary` TEXT NOT NULL,
    `deliverablesJson` TEXT NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,
    `deletedBy` VARCHAR(191) NULL,

    UNIQUE INDEX `CareerRole_slug_key`(`slug`),
    INDEX `CareerRole_deletedAt_idx`(`deletedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `WhiteLabelTemplate` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `modalTitle` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `tagsJson` TEXT NOT NULL,
    `iconKey` VARCHAR(191) NOT NULL DEFAULT 'monitor',
    `isPublished` BOOLEAN NOT NULL DEFAULT true,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,
    `deletedBy` VARCHAR(191) NULL,

    UNIQUE INDEX `WhiteLabelTemplate_slug_key`(`slug`),
    INDEX `WhiteLabelTemplate_deletedAt_idx`(`deletedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FaqItem` (
    `id` VARCHAR(191) NOT NULL,
    `question` TEXT NOT NULL,
    `answer` TEXT NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isPublished` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,
    `deletedBy` VARCHAR(191) NULL,

    INDEX `FaqItem_deletedAt_idx`(`deletedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SiteSettings` (
    `id` VARCHAR(191) NOT NULL DEFAULT 'default',
    `instagramUrl` VARCHAR(500) NOT NULL DEFAULT '',
    `linkedinUrl` VARCHAR(500) NOT NULL DEFAULT '',
    `facebookUrl` VARCHAR(500) NOT NULL DEFAULT '',
    `twitterUrl` VARCHAR(500) NOT NULL DEFAULT '',
    `pinterestUrl` VARCHAR(500) NOT NULL DEFAULT '',
    `contactEmail` VARCHAR(191) NOT NULL DEFAULT 'info@phoennixai.com',
    `officeAddress` VARCHAR(255) NOT NULL DEFAULT '58 Peregrine Road, Essex, IG6 3SZ',
    `registeredAddress` VARCHAR(255) NOT NULL DEFAULT '58 Peregrine Road, Ilford, England, IG6 3SZ',
    `operationalHours` VARCHAR(160) NOT NULL DEFAULT '08:00 – 18:00 UK Time',
    `responseProtocol` VARCHAR(200) NOT NULL DEFAULT 'Within 48 standard hours.',
    `workspaceName` VARCHAR(120) NOT NULL DEFAULT 'PhoennixAI CMS',
    `workspaceIconUrl` VARCHAR(500) NOT NULL DEFAULT '/logo.png',
    `enforceTwoFactor` BOOLEAN NOT NULL DEFAULT false,
    `googleSheetsMode` VARCHAR(32) NOT NULL DEFAULT 'AUTO',
    `googleSheetWebhookUrl` VARCHAR(500) NOT NULL DEFAULT '',
    `googleSpreadsheetId` VARCHAR(200) NOT NULL DEFAULT '',
    `googleSheetSubscribersTab` VARCHAR(120) NOT NULL DEFAULT 'Subscribers',
    `googleSheetContactTab` VARCHAR(120) NOT NULL DEFAULT 'About Contacts',
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LegalDocument` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(180) NOT NULL,
    `eyebrow` VARCHAR(100) NOT NULL DEFAULT 'LEGAL & COMPLIANCE',
    `summary` TEXT NOT NULL,
    `effectiveDate` VARCHAR(80) NOT NULL,
    `version` VARCHAR(40) NOT NULL DEFAULT 'v1.0',
    `contentHtml` LONGTEXT NOT NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT true,
    `updatedBy` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `LegalDocument_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `NewsCampaign` (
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
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `NewsCampaign_deletedAt_idx`(`deletedAt`),
    INDEX `NewsCampaign_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `PasswordResetToken` ADD CONSTRAINT `PasswordResetToken_adminUserId_fkey` FOREIGN KEY (`adminUserId`) REFERENCES `AdminUser`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SecurityAuditLog` ADD CONSTRAINT `SecurityAuditLog_adminUserId_fkey` FOREIGN KEY (`adminUserId`) REFERENCES `AdminUser`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

