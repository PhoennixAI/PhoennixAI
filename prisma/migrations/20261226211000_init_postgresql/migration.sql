-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER');

-- CreateEnum
CREATE TYPE "AttemptType" AS ENUM ('LOGIN', 'TWO_FACTOR', 'FORGOT_PASSWORD');

-- CreateEnum
CREATE TYPE "SubmissionType" AS ENUM ('PARTNERSHIP', 'CAREER', 'WHITE_LABEL', 'BOOKING', 'CONNECT', 'CONTACT', 'NEWSLETTER');

-- CreateEnum
CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'IN_REVIEW', 'CONTACTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CampaignStatus" AS ENUM ('DRAFT', 'SENT', 'PARTIAL_FAILED');

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" VARCHAR(191) NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "passwordHash" VARCHAR(191) NOT NULL,
    "fullName" VARCHAR(191) NOT NULL,
    "jobTitle" VARCHAR(120),
    "avatarUrl" VARCHAR(500),
    "themePreference" VARCHAR(16) NOT NULL DEFAULT 'SYSTEM',
    "notifyNewLead" BOOLEAN NOT NULL DEFAULT true,
    "notifyContentPublished" BOOLEAN NOT NULL DEFAULT false,
    "role" "AdminRole" NOT NULL DEFAULT 'ADMIN',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sessionVersion" INTEGER NOT NULL DEFAULT 1,
    "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
    "twoFactorSecret" TEXT,
    "backupCodes" TEXT,
    "failedAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockoutUntil" TIMESTAMP(3),
    "lockoutCount24h" INTEGER NOT NULL DEFAULT 0,
    "lastLoginAt" TIMESTAMP(3),
    "lastLoginIp" VARCHAR(191),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PasswordResetToken" (
    "id" VARCHAR(191) NOT NULL,
    "tokenHash" VARCHAR(191) NOT NULL,
    "adminUserId" VARCHAR(191) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LoginAttempt" (
    "id" VARCHAR(191) NOT NULL,
    "ipAddress" VARCHAR(191) NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "attemptType" "AttemptType" NOT NULL DEFAULT 'LOGIN',
    "success" BOOLEAN NOT NULL,
    "cleared" BOOLEAN NOT NULL DEFAULT false,
    "userAgent" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LoginAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SecurityAuditLog" (
    "id" VARCHAR(191) NOT NULL,
    "adminUserId" VARCHAR(191),
    "action" VARCHAR(191) NOT NULL,
    "ipAddress" VARCHAR(191) NOT NULL,
    "userAgent" TEXT,
    "details" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SecurityAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InboundSubmission" (
    "id" VARCHAR(191) NOT NULL,
    "referenceCode" VARCHAR(191) NOT NULL,
    "type" "SubmissionType" NOT NULL,
    "status" "LeadStatus" NOT NULL DEFAULT 'NEW',
    "fullName" VARCHAR(191),
    "email" VARCHAR(191),
    "companyName" VARCHAR(191),
    "sourcePage" VARCHAR(191) NOT NULL,
    "summary" TEXT,
    "payloadJson" TEXT NOT NULL,
    "cvFileName" VARCHAR(191),
    "cvFilePath" VARCHAR(191),
    "internalNotes" TEXT,
    "reviewedBy" VARCHAR(191),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "InboundSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlogPost" (
    "id" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "title" VARCHAR(191) NOT NULL,
    "excerpt" TEXT NOT NULL,
    "categoryLabel" VARCHAR(191) NOT NULL,
    "filterKey" VARCHAR(191) NOT NULL,
    "readTime" VARCHAR(191) NOT NULL DEFAULT '7 min read',
    "author" VARCHAR(191) NOT NULL DEFAULT 'PHOENNIXAI TEAM',
    "dateLabel" VARCHAR(191) NOT NULL,
    "featuredImage" VARCHAR(191),
    "imagePosition" VARCHAR(191),
    "sectionsJson" TEXT NOT NULL,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaseStudy" (
    "id" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "clientName" VARCHAR(191) NOT NULL,
    "metricHighlight" VARCHAR(191) NOT NULL,
    "infrastructureType" VARCHAR(191) NOT NULL DEFAULT 'PRODUCTION READY PIPELINE',
    "headline" VARCHAR(191) NOT NULL,
    "dateLabel" VARCHAR(191) NOT NULL,
    "summary" TEXT NOT NULL,
    "techStackJson" TEXT NOT NULL,
    "bottleneck" TEXT NOT NULL,
    "architecture" TEXT NOT NULL,
    "financialImpact" TEXT NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "CaseStudy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CareerRole" (
    "id" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "title" VARCHAR(191) NOT NULL,
    "displayName" VARCHAR(191) NOT NULL,
    "team" VARCHAR(191) NOT NULL,
    "locationType" VARCHAR(191) NOT NULL,
    "summary" TEXT NOT NULL,
    "deliverablesJson" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "CareerRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WhiteLabelTemplate" (
    "id" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "title" VARCHAR(191) NOT NULL,
    "modalTitle" VARCHAR(191) NOT NULL,
    "description" TEXT NOT NULL,
    "tagsJson" TEXT NOT NULL,
    "iconKey" VARCHAR(191) NOT NULL DEFAULT 'monitor',
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "WhiteLabelTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FaqItem" (
    "id" VARCHAR(191) NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "FaqItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" VARCHAR(191) NOT NULL DEFAULT 'default',
    "instagramUrl" VARCHAR(500) NOT NULL DEFAULT '',
    "linkedinUrl" VARCHAR(500) NOT NULL DEFAULT '',
    "facebookUrl" VARCHAR(500) NOT NULL DEFAULT '',
    "twitterUrl" VARCHAR(500) NOT NULL DEFAULT '',
    "pinterestUrl" VARCHAR(500) NOT NULL DEFAULT '',
    "contactEmail" VARCHAR(191) NOT NULL DEFAULT 'info@phoennixai.com',
    "officeAddress" VARCHAR(255) NOT NULL DEFAULT '58 Peregrine Road, Essex, IG6 3SZ',
    "registeredAddress" VARCHAR(255) NOT NULL DEFAULT '58 Peregrine Road, Ilford, England, IG6 3SZ',
    "operationalHours" VARCHAR(160) NOT NULL DEFAULT '08:00 – 18:00 UK Time',
    "responseProtocol" VARCHAR(200) NOT NULL DEFAULT 'Within 48 standard hours.',
    "workspaceName" VARCHAR(120) NOT NULL DEFAULT 'PhoennixAI CMS',
    "workspaceIconUrl" VARCHAR(500) NOT NULL DEFAULT '/logo.png',
    "enforceTwoFactor" BOOLEAN NOT NULL DEFAULT false,
    "googleSheetsMode" VARCHAR(32) NOT NULL DEFAULT 'AUTO',
    "googleSheetWebhookUrl" VARCHAR(500) NOT NULL DEFAULT '',
    "googleSpreadsheetId" VARCHAR(200) NOT NULL DEFAULT '',
    "googleSheetSubscribersTab" VARCHAR(120) NOT NULL DEFAULT 'Subscribers',
    "googleSheetContactTab" VARCHAR(120) NOT NULL DEFAULT 'About Contacts',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LegalDocument" (
    "id" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "eyebrow" VARCHAR(100) NOT NULL DEFAULT 'LEGAL & COMPLIANCE',
    "summary" TEXT NOT NULL,
    "effectiveDate" VARCHAR(80) NOT NULL,
    "version" VARCHAR(40) NOT NULL DEFAULT 'v1.0',
    "contentHtml" TEXT NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "updatedBy" VARCHAR(191),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LegalDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsCampaign" (
    "id" VARCHAR(191) NOT NULL,
    "subject" VARCHAR(220) NOT NULL,
    "previewText" VARCHAR(255),
    "bodyText" TEXT NOT NULL,
    "ctaLabel" VARCHAR(120),
    "ctaUrl" VARCHAR(500),
    "status" "CampaignStatus" NOT NULL DEFAULT 'DRAFT',
    "recipientCount" INTEGER NOT NULL DEFAULT 0,
    "sentCount" INTEGER NOT NULL DEFAULT 0,
    "failedCount" INTEGER NOT NULL DEFAULT 0,
    "createdBy" VARCHAR(191) NOT NULL,
    "sentBy" VARCHAR(191),
    "sentAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NewsCampaign_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- CreateIndex
CREATE INDEX "AdminUser_deletedAt_idx" ON "AdminUser"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");

-- CreateIndex
CREATE INDEX "LoginAttempt_ipAddress_attemptType_cleared_timestamp_idx" ON "LoginAttempt"("ipAddress", "attemptType", "cleared", "timestamp");

-- CreateIndex
CREATE INDEX "LoginAttempt_email_attemptType_cleared_timestamp_idx" ON "LoginAttempt"("email", "attemptType", "cleared", "timestamp");

-- CreateIndex
CREATE INDEX "SecurityAuditLog_createdAt_idx" ON "SecurityAuditLog"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "InboundSubmission_referenceCode_key" ON "InboundSubmission"("referenceCode");

-- CreateIndex
CREATE INDEX "InboundSubmission_type_status_idx" ON "InboundSubmission"("type", "status");

-- CreateIndex
CREATE INDEX "InboundSubmission_createdAt_idx" ON "InboundSubmission"("createdAt");

-- CreateIndex
CREATE INDEX "InboundSubmission_deletedAt_idx" ON "InboundSubmission"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "BlogPost_slug_key" ON "BlogPost"("slug");

-- CreateIndex
CREATE INDEX "BlogPost_deletedAt_idx" ON "BlogPost"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CaseStudy_slug_key" ON "CaseStudy"("slug");

-- CreateIndex
CREATE INDEX "CaseStudy_deletedAt_idx" ON "CaseStudy"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CareerRole_slug_key" ON "CareerRole"("slug");

-- CreateIndex
CREATE INDEX "CareerRole_deletedAt_idx" ON "CareerRole"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "WhiteLabelTemplate_slug_key" ON "WhiteLabelTemplate"("slug");

-- CreateIndex
CREATE INDEX "WhiteLabelTemplate_deletedAt_idx" ON "WhiteLabelTemplate"("deletedAt");

-- CreateIndex
CREATE INDEX "FaqItem_deletedAt_idx" ON "FaqItem"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "LegalDocument_slug_key" ON "LegalDocument"("slug");

-- CreateIndex
CREATE INDEX "NewsCampaign_deletedAt_idx" ON "NewsCampaign"("deletedAt");

-- CreateIndex
CREATE INDEX "NewsCampaign_createdAt_idx" ON "NewsCampaign"("createdAt");

-- AddForeignKey
ALTER TABLE "PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_adminUserId_fkey" FOREIGN KEY ("adminUserId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SecurityAuditLog" ADD CONSTRAINT "SecurityAuditLog_adminUserId_fkey" FOREIGN KEY ("adminUserId") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

