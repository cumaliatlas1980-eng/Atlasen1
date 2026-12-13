-- Apply only after the reviewed baseline migration has created ConsentAction.
-- Run as a controlled schema-migration step; this artifact has not been applied.
ALTER TYPE "ConsentAction" ADD VALUE IF NOT EXISTS 'DENIED';
