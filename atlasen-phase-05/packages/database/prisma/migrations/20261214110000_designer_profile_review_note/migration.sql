-- Expose a concise administrator application decision to the designer.
-- Additive-only change; no existing profile or customer data is removed.

ALTER TABLE "DesignerProfile"
  ADD COLUMN "applicationReviewNote" VARCHAR(1500),
  ADD COLUMN "reviewedAt" TIMESTAMP(3),
  ADD COLUMN "reviewedByUserId" UUID;
