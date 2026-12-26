-- CreateTable
CREATE TABLE "IndicativePackage" (
    "id" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "priceLabel" VARCHAR(120) NOT NULL,
    "description" TEXT NOT NULL,
    "featuresJson" TEXT NOT NULL,
    "ctaLabel" VARCHAR(80) NOT NULL DEFAULT 'DISCUSS SCOPE',
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "featuredBadge" VARCHAR(80) NOT NULL DEFAULT 'MOST POPULAR',
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "IndicativePackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeamMember" (
    "id" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "role" VARCHAR(160) NOT NULL,
    "specialty" VARCHAR(180) NOT NULL DEFAULT '',
    "bio" TEXT NOT NULL,
    "imageUrl" VARCHAR(500) NOT NULL,
    "linkedinUrl" VARCHAR(500),
    "email" VARCHAR(191),
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Testimonial" (
    "id" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "role" VARCHAR(180) NOT NULL,
    "quote" TEXT NOT NULL,
    "avatarUrl" VARCHAR(500) NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "Testimonial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DemoCarouselSlide" (
    "id" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "eyebrow" VARCHAR(80),
    "title" VARCHAR(180) NOT NULL,
    "description" TEXT NOT NULL,
    "ctaLabel" VARCHAR(80) NOT NULL,
    "actionType" VARCHAR(32) NOT NULL DEFAULT 'scroll',
    "actionTarget" VARCHAR(500),
    "artworkSrc" VARCHAR(500) NOT NULL,
    "artworkAlt" VARCHAR(255) NOT NULL,
    "meshBgSrc" VARCHAR(500),
    "waveBgSrc" VARCHAR(500),
    "fullBleedArtwork" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "DemoCarouselSlide_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DemoHubItem" (
    "id" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "description" TEXT NOT NULL,
    "imageUrl" VARCHAR(500),
    "badge" VARCHAR(80),
    "badgeVariant" VARCHAR(16) NOT NULL DEFAULT 'olive',
    "categoriesJson" TEXT NOT NULL,
    "primaryLabel" VARCHAR(80) NOT NULL,
    "primaryHref" VARCHAR(500),
    "primaryTopic" VARCHAR(180),
    "secondaryLabel" VARCHAR(80),
    "secondaryHref" VARCHAR(500),
    "secondaryTopic" VARCHAR(180),
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" VARCHAR(191),

    CONSTRAINT "DemoHubItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "IndicativePackage_slug_key" ON "IndicativePackage"("slug");

-- CreateIndex
CREATE INDEX "IndicativePackage_deletedAt_idx" ON "IndicativePackage"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "TeamMember_slug_key" ON "TeamMember"("slug");

-- CreateIndex
CREATE INDEX "TeamMember_deletedAt_idx" ON "TeamMember"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Testimonial_slug_key" ON "Testimonial"("slug");

-- CreateIndex
CREATE INDEX "Testimonial_deletedAt_idx" ON "Testimonial"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "DemoCarouselSlide_slug_key" ON "DemoCarouselSlide"("slug");

-- CreateIndex
CREATE INDEX "DemoCarouselSlide_deletedAt_idx" ON "DemoCarouselSlide"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "DemoHubItem_slug_key" ON "DemoHubItem"("slug");

-- CreateIndex
CREATE INDEX "DemoHubItem_deletedAt_idx" ON "DemoHubItem"("deletedAt");
