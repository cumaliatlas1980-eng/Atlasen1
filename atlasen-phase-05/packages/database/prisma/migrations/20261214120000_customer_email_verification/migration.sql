-- Customer email verification tokens are stored only as SHA-256 hashes.
-- Forward-only additive migration; existing verified customers remain unchanged.
ALTER TABLE "User"
  ADD COLUMN "emailVerificationTokenHash" VARCHAR(64),
  ADD COLUMN "emailVerificationExpiresAt" TIMESTAMP(3),
  ADD COLUMN "emailVerificationSentAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "User_emailVerificationTokenHash_key"
  ON "User"("emailVerificationTokenHash");

CREATE INDEX "User_emailVerificationExpiresAt_idx"
  ON "User"("emailVerificationExpiresAt");
