import { BadRequestException } from '@nestjs/common';
import type { ApplyDesignerProfileDto, CreateDesignerSubmissionDto, UpdateDesignerSubmissionDto } from './designer.dto';

function removeControls(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

function oneLine(value: string): string {
  return removeControls(value.normalize('NFKC')).replace(/\s+/g, ' ').trim();
}

function multiLine(value: string): string {
  return removeControls(value.normalize('NFKC').replace(/\r\n?/g, '\n'))
    .split('\n')
    .map((line) => line.replace(/[\t ]+/g, ' ').trim())
    .join('\n')
    .trim();
}

function requiredText(name: string, value: string, min: number, max: number): string {
  const normalized = oneLine(value);
  if (normalized.length < min || normalized.length > max) {
    throw new BadRequestException(`${name} must contain between ${min} and ${max} characters after normalization`);
  }
  return normalized;
}

function optionalLine(value: string | undefined, max: number): string | null {
  if (value === undefined) return null;
  const normalized = oneLine(value);
  if (normalized.length > max) throw new BadRequestException(`Text cannot exceed ${max} characters`);
  return normalized || null;
}

function optionalParagraph(value: string | undefined, max: number): string | null {
  if (value === undefined) return null;
  const normalized = multiLine(value);
  if (normalized.length > max) throw new BadRequestException(`Text cannot exceed ${max} characters`);
  return normalized || null;
}

export function normalizeDesignerProfile(input: ApplyDesignerProfileDto) {
  const handle = input.handle.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{2,39}$/.test(handle)) {
    throw new BadRequestException('Designer handle must contain 3–40 lowercase letters, numbers, underscores or hyphens');
  }

  const specialties = [...new Set((input.specialties ?? [])
    .map((value) => oneLine(value))
    .filter((value) => value.length > 0)
    .map((value) => requiredText('Specialty', value, 2, 60)))].slice(0, 12);

  return {
    handle,
    displayName: requiredText('Display name', input.displayName, 2, 120),
    brandName: optionalLine(input.brandName, 120),
    bio: optionalParagraph(input.bio, 1_500),
    city: optionalLine(input.city, 120),
    portfolioUrl: input.portfolioUrl?.trim() ?? null,
    instagramUrl: input.instagramUrl?.trim() ?? null,
    websiteUrl: input.websiteUrl?.trim() ?? null,
    specialties,
  };
}

export interface NormalizedCreateDesignerSubmission {
  title: string;
  categoryCode: string;
  shortDescription: string;
  description: string;
  story: string | null;
  intendedUse: string | null;
  targetAudience: string | null;
  materialProposal: string | null;
  technicalNotes: string | null;
  proposedPriceMinor: bigint | null;
  proposedCurrency: string | null;
}

export function normalizeDesignerSubmission(input: CreateDesignerSubmissionDto): NormalizedCreateDesignerSubmission {
  const title = requiredText('Title', input.title, 3, 180);
  const categoryCode = input.categoryCode.trim().toLowerCase();
  if (!/^[a-z0-9_-]{2,80}$/.test(categoryCode)) throw new BadRequestException('Invalid category code');
  const shortDescription = requiredText('Short description', input.shortDescription, 10, 500);
  const description = multiLine(input.description);
  if (description.length < 30 || description.length > 10_000) {
    throw new BadRequestException('Description must contain between 30 and 10000 characters after normalization');
  }

  const proposedPriceMinor = input.proposedPriceMinor === undefined ? null : BigInt(input.proposedPriceMinor);
  const proposedCurrency = input.proposedCurrency ?? (proposedPriceMinor === null ? null : 'TRY');
  if (proposedPriceMinor === null && proposedCurrency !== null) {
    throw new BadRequestException('A proposed currency requires a proposed price');
  }

  return {
    title,
    categoryCode,
    shortDescription,
    description,
    story: optionalParagraph(input.story, 5_000),
    intendedUse: optionalLine(input.intendedUse, 500),
    targetAudience: optionalLine(input.targetAudience, 500),
    materialProposal: optionalParagraph(input.materialProposal, 2_000),
    technicalNotes: optionalParagraph(input.technicalNotes, 5_000),
    proposedPriceMinor,
    proposedCurrency,
  };
}

export function normalizeDesignerSubmissionUpdate(input: UpdateDesignerSubmissionDto) {
  return {
    ...(input.title !== undefined ? { title: requiredText('Title', input.title, 3, 180) } : {}),
    ...(input.categoryCode !== undefined ? {
      categoryCode: (() => {
        const categoryCode = input.categoryCode!.trim().toLowerCase();
        if (!/^[a-z0-9_-]{2,80}$/.test(categoryCode)) throw new BadRequestException('Invalid category code');
        return categoryCode;
      })(),
    } : {}),
    ...(input.shortDescription !== undefined
      ? { shortDescription: requiredText('Short description', input.shortDescription, 10, 500) }
      : {}),
    ...(input.description !== undefined ? {
      description: (() => {
        const description = multiLine(input.description!);
        if (description.length < 30 || description.length > 10_000) {
          throw new BadRequestException('Description must contain between 30 and 10000 characters after normalization');
        }
        return description;
      })(),
    } : {}),
    ...(input.story !== undefined ? { story: optionalParagraph(input.story, 5_000) } : {}),
    ...(input.intendedUse !== undefined ? { intendedUse: optionalLine(input.intendedUse, 500) } : {}),
    ...(input.targetAudience !== undefined ? { targetAudience: optionalLine(input.targetAudience, 500) } : {}),
    ...(input.materialProposal !== undefined ? { materialProposal: optionalParagraph(input.materialProposal, 2_000) } : {}),
    ...(input.technicalNotes !== undefined ? { technicalNotes: optionalParagraph(input.technicalNotes, 5_000) } : {}),
    ...(input.proposedPriceMinor !== undefined
      ? { proposedPriceMinor: input.proposedPriceMinor === null ? null : BigInt(input.proposedPriceMinor) }
      : {}),
    ...(input.proposedCurrency !== undefined ? { proposedCurrency: input.proposedCurrency } : {}),
  };
}
