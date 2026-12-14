import type { ApplyDesignerProfileDto, CreateDesignerSubmissionDto, UpdateDesignerSubmissionDto } from './designer.dto';

function clean(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return value.normalize('NFKC').trim().replace(/\s+/g, ' ');
}

export function normalizeDesignerProfile(input: ApplyDesignerProfileDto) {
  const specialties = [...new Set((input.specialties ?? [])
    .map((value) => clean(value) ?? '')
    .filter((value) => value.length > 0)
    .map((value) => value.slice(0, 60)))].slice(0, 12);

  return {
    handle: input.handle.trim().toLowerCase(),
    displayName: clean(input.displayName)!,
    brandName: clean(input.brandName) ?? null,
    bio: input.bio?.normalize('NFKC').trim() || null,
    city: clean(input.city) ?? null,
    portfolioUrl: input.portfolioUrl?.trim() ?? null,
    instagramUrl: input.instagramUrl?.trim() ?? null,
    websiteUrl: input.websiteUrl?.trim() ?? null,
    specialties,
  };
}

export function normalizeDesignerSubmission(input: CreateDesignerSubmissionDto | UpdateDesignerSubmissionDto) {
  return {
    ...(input.title !== undefined ? { title: clean(input.title)! } : {}),
    ...(input.categoryCode !== undefined ? { categoryCode: input.categoryCode.trim().toLowerCase() } : {}),
    ...(input.shortDescription !== undefined ? { shortDescription: input.shortDescription.normalize('NFKC').trim() } : {}),
    ...(input.description !== undefined ? { description: input.description.normalize('NFKC').trim() } : {}),
    ...(input.story !== undefined ? { story: input.story.normalize('NFKC').trim() || null } : {}),
    ...(input.intendedUse !== undefined ? { intendedUse: clean(input.intendedUse) ?? null } : {}),
    ...(input.targetAudience !== undefined ? { targetAudience: clean(input.targetAudience) ?? null } : {}),
    ...(input.materialProposal !== undefined ? { materialProposal: input.materialProposal.normalize('NFKC').trim() || null } : {}),
    ...(input.technicalNotes !== undefined ? { technicalNotes: input.technicalNotes.normalize('NFKC').trim() || null } : {}),
    ...(input.proposedPriceMinor !== undefined
      ? { proposedPriceMinor: input.proposedPriceMinor === null ? null : BigInt(input.proposedPriceMinor) }
      : {}),
    ...(input.proposedCurrency !== undefined
      ? { proposedCurrency: input.proposedCurrency ?? null }
      : {}),
  };
}
