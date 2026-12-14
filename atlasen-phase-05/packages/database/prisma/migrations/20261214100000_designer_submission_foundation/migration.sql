-- Additive ATLASEN designer onboarding and submission foundation.
-- Existing customer identity, orders, products and historical records are preserved.

CREATE TYPE "DesignerStatus" AS ENUM ('PENDING', 'ACTIVE', 'PAUSED', 'REJECTED', 'SUSPENDED');
CREATE TYPE "DesignerSubmissionStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'AI_REVIEW', 'MANUAL_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'REJECTED', 'WITHDRAWN');
CREATE TYPE "DesignerAiReviewStatus" AS ENUM ('PENDING', 'COMPLETE', 'NEEDS_INFORMATION', 'FLAGGED', 'SPAM', 'FAILED');
CREATE TYPE "DesignerAssetType" AS ENUM ('IMAGE', 'DOCUMENT', 'MODEL');
CREATE TYPE "DesignerAssetScanStatus" AS ENUM ('PENDING', 'CLEAN', 'QUARANTINED', 'REJECTED');

CREATE TABLE "DesignerProfile" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "customerId" UUID NOT NULL,
  "handle" VARCHAR(40) NOT NULL,
  "displayName" VARCHAR(120) NOT NULL,
  "brandName" VARCHAR(120),
  "bio" VARCHAR(1500),
  "city" VARCHAR(120),
  "portfolioUrl" VARCHAR(512),
  "instagramUrl" VARCHAR(512),
  "websiteUrl" VARCHAR(512),
  "specialties" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "status" "DesignerStatus" NOT NULL DEFAULT 'PENDING',
  "isPublic" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DesignerProfile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DesignerSubmission" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "designerId" UUID NOT NULL,
  "submissionNumber" VARCHAR(40) NOT NULL,
  "title" VARCHAR(180) NOT NULL,
  "categoryCode" VARCHAR(80) NOT NULL,
  "shortDescription" VARCHAR(500) NOT NULL,
  "description" TEXT NOT NULL,
  "story" TEXT,
  "intendedUse" VARCHAR(500),
  "targetAudience" VARCHAR(500),
  "materialProposal" TEXT,
  "dimensions" JSONB,
  "colorOptions" JSONB,
  "technicalNotes" TEXT,
  "proposedPriceMinor" BIGINT,
  "proposedCurrency" VARCHAR(3),
  "status" "DesignerSubmissionStatus" NOT NULL DEFAULT 'DRAFT',
  "aiReviewStatus" "DesignerAiReviewStatus" NOT NULL DEFAULT 'PENDING',
  "aiScoreBasisPoints" INTEGER,
  "aiSummary" TEXT,
  "aiFindings" JSONB,
  "aiReviewedAt" TIMESTAMP(3),
  "reviewedAt" TIMESTAMP(3),
  "reviewedByUserId" UUID,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DesignerSubmission_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DesignerSubmissionAsset" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "submissionId" UUID NOT NULL,
  "storageKey" VARCHAR(512) NOT NULL,
  "originalFilename" VARCHAR(255) NOT NULL,
  "contentType" VARCHAR(120) NOT NULL,
  "assetType" "DesignerAssetType" NOT NULL,
  "sizeBytes" BIGINT NOT NULL,
  "sha256" VARCHAR(64) NOT NULL,
  "altText" VARCHAR(240),
  "scanStatus" "DesignerAssetScanStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DesignerSubmissionAsset_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DesignerReviewEvent" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "submissionId" UUID NOT NULL,
  "actorUserId" UUID,
  "actorType" VARCHAR(24) NOT NULL,
  "eventCode" VARCHAR(80) NOT NULL,
  "note" VARCHAR(1500),
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DesignerReviewEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "DesignerProfile_customerId_key" ON "DesignerProfile"("customerId");
CREATE UNIQUE INDEX "DesignerProfile_handle_key" ON "DesignerProfile"("handle");
CREATE INDEX "DesignerProfile_status_createdAt_idx" ON "DesignerProfile"("status", "createdAt");
CREATE INDEX "DesignerProfile_isPublic_status_handle_idx" ON "DesignerProfile"("isPublic", "status", "handle");

CREATE UNIQUE INDEX "DesignerSubmission_submissionNumber_key" ON "DesignerSubmission"("submissionNumber");
CREATE INDEX "DesignerSubmission_designerId_status_updatedAt_idx" ON "DesignerSubmission"("designerId", "status", "updatedAt");
CREATE INDEX "DesignerSubmission_status_createdAt_idx" ON "DesignerSubmission"("status", "createdAt");
CREATE INDEX "DesignerSubmission_aiReviewStatus_createdAt_idx" ON "DesignerSubmission"("aiReviewStatus", "createdAt");

CREATE UNIQUE INDEX "DesignerSubmissionAsset_storageKey_key" ON "DesignerSubmissionAsset"("storageKey");
CREATE INDEX "DesignerSubmissionAsset_submissionId_createdAt_idx" ON "DesignerSubmissionAsset"("submissionId", "createdAt");
CREATE INDEX "DesignerSubmissionAsset_scanStatus_createdAt_idx" ON "DesignerSubmissionAsset"("scanStatus", "createdAt");

CREATE INDEX "DesignerReviewEvent_submissionId_createdAt_idx" ON "DesignerReviewEvent"("submissionId", "createdAt");
CREATE INDEX "DesignerReviewEvent_actorUserId_createdAt_idx" ON "DesignerReviewEvent"("actorUserId", "createdAt");

ALTER TABLE "Product" ADD COLUMN "designerSubmissionId" UUID;
CREATE UNIQUE INDEX "Product_designerSubmissionId_key" ON "Product"("designerSubmissionId");

ALTER TABLE "DesignerProfile"
  ADD CONSTRAINT "DesignerProfile_customerId_fkey"
  FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "DesignerSubmission"
  ADD CONSTRAINT "DesignerSubmission_designerId_fkey"
  FOREIGN KEY ("designerId") REFERENCES "DesignerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "DesignerSubmissionAsset"
  ADD CONSTRAINT "DesignerSubmissionAsset_submissionId_fkey"
  FOREIGN KEY ("submissionId") REFERENCES "DesignerSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DesignerReviewEvent"
  ADD CONSTRAINT "DesignerReviewEvent_submissionId_fkey"
  FOREIGN KEY ("submissionId") REFERENCES "DesignerSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Product"
  ADD CONSTRAINT "Product_designerSubmissionId_fkey"
  FOREIGN KEY ("designerSubmissionId") REFERENCES "DesignerSubmission"("id") ON DELETE SET NULL ON UPDATE CASCADE;
