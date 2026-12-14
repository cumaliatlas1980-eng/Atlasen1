import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { AtlasenDatabase, Prisma, type AtlasenTransactionClient } from '@atlasen/database';
import { normalizeDesignerProfile, normalizeDesignerSubmission, normalizeDesignerSubmissionUpdate } from './designer.policy';
import type {
  ApplyDesignerProfileDto,
  CreateDesignerSubmissionDto,
  UpdateDesignerSubmissionDto,
} from './designer.dto';

const MAX_TRANSACTION_ATTEMPTS = 3;
const profileSelect = {
  id: true,
  handle: true,
  displayName: true,
  brandName: true,
  bio: true,
  city: true,
  portfolioUrl: true,
  instagramUrl: true,
  websiteUrl: true,
  specialties: true,
  status: true,
  isPublic: true,
  applicationReviewNote: true,
  reviewedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

function submissionNumber(): string {
  return `ATD-${Date.now().toString(36).toUpperCase()}-${randomBytes(4).toString('hex').toUpperCase()}`;
}

@Injectable()
export class DesignerService {
  constructor(private readonly database: AtlasenDatabase) {}

  private isPrismaCode(error: unknown, code: 'P2002' | 'P2034'): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
  }

  private async transaction<T>(work: (tx: AtlasenTransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 1; attempt <= MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
      try {
        return await this.database.$transaction(work, {
          isolationLevel: 'Serializable',
          maxWait: 5_000,
          timeout: 10_000,
        });
      } catch (error) {
        if (this.isPrismaCode(error, 'P2034') && attempt < MAX_TRANSACTION_ATTEMPTS) continue;
        if (this.isPrismaCode(error, 'P2002')) {
          throw new ConflictException('A designer profile or submission with this unique value already exists');
        }
        throw error;
      }
    }
    throw new ServiceUnavailableException('Designer transaction could not be serialized; retry the request');
  }

  private async getOwnedProfile(tx: AtlasenTransactionClient, customerId: string) {
    const profile = await tx.designerProfile.findUnique({
      where: { customerId },
      select: { id: true, status: true },
    });
    if (!profile) throw new NotFoundException('Designer profile not found. Submit a designer application first.');
    if (profile.status === 'REJECTED' || profile.status === 'SUSPENDED' || profile.status === 'PAUSED') {
      throw new ConflictException('This designer profile cannot submit or edit designs');
    }
    return profile;
  }

  async getProfile(customerId: string) {
    return this.database.designerProfile.findUnique({
      where: { customerId },
      select: profileSelect,
    });
  }

  async apply(customerId: string, userId: string, input: ApplyDesignerProfileDto) {
    const normalized = normalizeDesignerProfile(input);
    return this.transaction(async (tx) => {
      const existing = await tx.designerProfile.findUnique({ where: { customerId }, select: { id: true, status: true } });
      if (existing) throw new ConflictException('A designer application already exists for this customer account');

      const profile = await tx.designerProfile.create({
        data: { customerId, ...normalized, status: 'PENDING', isPublic: false },
        select: profileSelect,
      });
      await tx.auditEvent.create({
        data: {
          actorId: userId,
          action: 'DESIGNER_APPLICATION_CREATED',
          resource: 'DesignerProfile',
          resourceId: profile.id,
          metadata: { handle: profile.handle, status: profile.status },
        },
      });
      return profile;
    });
  }

  async listSubmissions(customerId: string) {
    const profile = await this.database.designerProfile.findUnique({
      where: { customerId },
      select: { id: true },
    });
    if (!profile) throw new NotFoundException('Designer profile not found');
    const submissions = await this.database.designerSubmission.findMany({
      where: { designerId: profile.id },
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      take: 100,
      select: {
        id: true,
        submissionNumber: true,
        title: true,
        categoryCode: true,
        shortDescription: true,
        status: true,
        aiReviewStatus: true,
        aiScoreBasisPoints: true,
        aiSummary: true,
        proposedPriceMinor: true,
        proposedCurrency: true,
        createdAt: true,
        updatedAt: true,
        assets: {
          select: {
            id: true,
            originalFilename: true,
            contentType: true,
            sizeBytes: true,
            scanStatus: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'asc' },
        },
        _count: { select: { reviewEvents: true } },
      },
    });
    return submissions.map((submission) => ({
      ...submission,
      proposedPriceMinor: submission.proposedPriceMinor?.toString() ?? null,
      assets: submission.assets.map((asset) => ({
        ...asset,
        sizeBytes: asset.sizeBytes.toString(),
        createdAt: asset.createdAt.toISOString(),
      })),
      createdAt: submission.createdAt.toISOString(),
      updatedAt: submission.updatedAt.toISOString(),
    }));
  }

  async getSubmission(customerId: string, submissionId: string) {
    const profile = await this.database.designerProfile.findUnique({
      where: { customerId },
      select: { id: true },
    });
    if (!profile) throw new NotFoundException('Designer profile not found');
    const submission = await this.database.designerSubmission.findFirst({
      where: { id: submissionId, designerId: profile.id },
      select: {
        id: true,
        submissionNumber: true,
        title: true,
        categoryCode: true,
        shortDescription: true,
        description: true,
        story: true,
        intendedUse: true,
        targetAudience: true,
        materialProposal: true,
        dimensions: true,
        colorOptions: true,
        technicalNotes: true,
        proposedPriceMinor: true,
        proposedCurrency: true,
        status: true,
        aiReviewStatus: true,
        aiScoreBasisPoints: true,
        aiSummary: true,
        aiFindings: true,
        aiReviewedAt: true,
        reviewedAt: true,
        createdAt: true,
        updatedAt: true,
        assets: {
          select: {
            id: true,
            originalFilename: true,
            contentType: true,
            assetType: true,
            sizeBytes: true,
            altText: true,
            scanStatus: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'asc' },
        },
        reviewEvents: {
          select: { id: true, actorType: true, eventCode: true, note: true, createdAt: true },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!submission) throw new NotFoundException('Designer submission not found');
    return {
      ...submission,
      proposedPriceMinor: submission.proposedPriceMinor?.toString() ?? null,
      assets: submission.assets.map((asset) => ({ ...asset, sizeBytes: asset.sizeBytes.toString(), createdAt: asset.createdAt.toISOString() })),
      aiReviewedAt: submission.aiReviewedAt?.toISOString() ?? null,
      reviewedAt: submission.reviewedAt?.toISOString() ?? null,
      createdAt: submission.createdAt.toISOString(),
      updatedAt: submission.updatedAt.toISOString(),
      reviewEvents: submission.reviewEvents.map((event) => ({ ...event, createdAt: event.createdAt.toISOString() })),
    };
  }

  async createSubmission(customerId: string, userId: string, input: CreateDesignerSubmissionDto) {
    return this.transaction(async (tx) => {
      const profile = await this.getOwnedProfile(tx, customerId);
      const normalized = normalizeDesignerSubmission(input);
      const submission = await tx.designerSubmission.create({
        data: {
          designerId: profile.id,
          submissionNumber: submissionNumber(),
          ...normalized,
          status: 'DRAFT',
          aiReviewStatus: 'PENDING',
        },
        select: { id: true, submissionNumber: true, title: true, status: true, aiReviewStatus: true, createdAt: true },
      });
      await tx.designerReviewEvent.create({
        data: {
          submissionId: submission.id,
          actorUserId: userId,
          actorType: 'DESIGNER',
          eventCode: 'DRAFT_CREATED',
        },
      });
      await tx.auditEvent.create({
        data: {
          actorId: userId,
          action: 'DESIGNER_SUBMISSION_DRAFT_CREATED',
          resource: 'DesignerSubmission',
          resourceId: submission.id,
          metadata: { submissionNumber: submission.submissionNumber },
        },
      });
      return { ...submission, createdAt: submission.createdAt.toISOString() };
    });
  }

  async updateSubmission(customerId: string, userId: string, submissionId: string, input: UpdateDesignerSubmissionDto) {
    const normalized = normalizeDesignerSubmissionUpdate(input);
    if (Object.keys(normalized).length === 0) throw new BadRequestException('At least one field is required');
    return this.transaction(async (tx) => {
      const profile = await this.getOwnedProfile(tx, customerId);
      const existing = await tx.designerSubmission.findFirst({
        where: { id: submissionId, designerId: profile.id },
        select: { id: true, status: true },
      });
      if (!existing) throw new NotFoundException('Designer submission not found');
      if (!['DRAFT', 'CHANGES_REQUESTED'].includes(existing.status)) {
        throw new ConflictException('Only draft or change-requested submissions can be edited');
      }
      const updated = await tx.designerSubmission.update({
        where: { id: existing.id },
        data: { ...normalized, status: 'DRAFT', aiReviewStatus: 'PENDING', aiScoreBasisPoints: null, aiSummary: null, aiFindings: Prisma.DbNull, aiReviewedAt: null },
        select: { id: true, submissionNumber: true, title: true, status: true, aiReviewStatus: true, updatedAt: true },
      });
      await tx.designerReviewEvent.create({
        data: { submissionId: updated.id, actorUserId: userId, actorType: 'DESIGNER', eventCode: 'DRAFT_UPDATED' },
      });
      return { ...updated, updatedAt: updated.updatedAt.toISOString() };
    });
  }

  async submitSubmission(customerId: string, userId: string, submissionId: string) {
    return this.transaction(async (tx) => {
      const profile = await this.getOwnedProfile(tx, customerId);
      if (profile.status !== 'ACTIVE') {
        throw new ConflictException('Designer application must be approved before a submission can enter review');
      }
      const submission = await tx.designerSubmission.findFirst({
        where: { id: submissionId, designerId: profile.id },
        select: {
          id: true,
          submissionNumber: true,
          status: true,
          _count: { select: { assets: true } },
        },
      });
      if (!submission) throw new NotFoundException('Designer submission not found');
      if (!['DRAFT', 'CHANGES_REQUESTED'].includes(submission.status)) {
        throw new ConflictException('Only draft or change-requested submissions can be submitted');
      }
      if (submission._count.assets === 0) {
        throw new ConflictException('Add at least one scanned design file before submitting. Secure file storage is not configured yet.');
      }
      const cleanAssetCount = await tx.designerSubmissionAsset.count({
        where: { submissionId, scanStatus: 'CLEAN' },
      });
      if (cleanAssetCount === 0) {
        throw new ConflictException('At least one design file must pass the security scan before submission');
      }
      const updated = await tx.designerSubmission.update({
        where: { id: submission.id },
        data: { status: 'SUBMITTED', aiReviewStatus: 'PENDING', aiScoreBasisPoints: null, aiSummary: null, aiFindings: Prisma.DbNull, aiReviewedAt: null },
        select: { id: true, submissionNumber: true, status: true, aiReviewStatus: true, updatedAt: true },
      });
      await tx.designerReviewEvent.create({
        data: { submissionId: submission.id, actorUserId: userId, actorType: 'DESIGNER', eventCode: 'SUBMITTED' },
      });
      await tx.auditEvent.create({
        data: {
          actorId: userId,
          action: 'DESIGNER_SUBMISSION_SUBMITTED',
          resource: 'DesignerSubmission',
          resourceId: submission.id,
          metadata: { submissionNumber: submission.submissionNumber },
        },
      });
      return { ...updated, updatedAt: updated.updatedAt.toISOString() };
    });
  }

  async listAdminApplications() {
    const profiles = await this.database.designerProfile.findMany({
      where: { status: 'PENDING' },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: 100,
      select: {
        id: true,
        handle: true,
        displayName: true,
        brandName: true,
        bio: true,
        city: true,
        portfolioUrl: true,
        specialties: true,
        status: true,
        createdAt: true,
      },
    });
    return profiles.map((profile) => ({ ...profile, createdAt: profile.createdAt.toISOString() }));
  }

  async reviewAdminApplication(
    designerId: string,
    adminUserId: string,
    decision: 'APPROVE' | 'REJECT',
    note: string,
  ) {
    return this.transaction(async (tx) => {
      const profile = await tx.designerProfile.findUnique({
        where: { id: designerId },
        select: { id: true, handle: true, status: true },
      });
      if (!profile) throw new NotFoundException('Designer application not found');
      if (profile.status !== 'PENDING') {
        throw new ConflictException('Only pending designer applications can be reviewed');
      }

      const nextStatus = decision === 'APPROVE' ? 'ACTIVE' : 'REJECTED';
      const updated = await tx.designerProfile.update({
        where: { id: profile.id },
        data: {
          status: nextStatus,
          isPublic: false,
          applicationReviewNote: note.normalize('NFKC').trim().slice(0, 1_500),
          reviewedAt: new Date(),
          reviewedByUserId: adminUserId,
        },
        select: { id: true, handle: true, displayName: true, status: true, isPublic: true, applicationReviewNote: true, reviewedAt: true, updatedAt: true },
      });
      await tx.auditEvent.create({
        data: {
          actorId: adminUserId,
          action: decision === 'APPROVE' ? 'DESIGNER_APPLICATION_APPROVED' : 'DESIGNER_APPLICATION_REJECTED',
          resource: 'DesignerProfile',
          resourceId: profile.id,
          metadata: { decision, status: nextStatus },
        },
      });
      return { ...updated, reviewedAt: updated.reviewedAt?.toISOString() ?? null, updatedAt: updated.updatedAt.toISOString() };
    });
  }

  async listAdminSubmissions() {
    const submissions = await this.database.designerSubmission.findMany({
      where: { status: { in: ['SUBMITTED', 'AI_REVIEW', 'MANUAL_REVIEW'] } },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: 100,
      select: {
        id: true,
        submissionNumber: true,
        title: true,
        categoryCode: true,
        shortDescription: true,
        description: true,
        story: true,
        intendedUse: true,
        targetAudience: true,
        materialProposal: true,
        technicalNotes: true,
        proposedPriceMinor: true,
        proposedCurrency: true,
        status: true,
        aiReviewStatus: true,
        aiScoreBasisPoints: true,
        aiSummary: true,
        aiFindings: true,
        createdAt: true,
        designer: { select: { id: true, handle: true, displayName: true, brandName: true } },
        assets: {
          select: {
            id: true,
            originalFilename: true,
            contentType: true,
            assetType: true,
            sizeBytes: true,
            scanStatus: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    return submissions.map((submission) => ({
      ...submission,
      proposedPriceMinor: submission.proposedPriceMinor?.toString() ?? null,
      createdAt: submission.createdAt.toISOString(),
      assets: submission.assets.map((asset) => ({
        ...asset,
        sizeBytes: asset.sizeBytes.toString(),
        createdAt: asset.createdAt.toISOString(),
      })),
    }));
  }

  async reviewAdminSubmission(
    submissionId: string,
    adminUserId: string,
    decision: 'APPROVE' | 'REQUEST_CHANGES' | 'REJECT',
    note: string,
  ) {
    return this.transaction(async (tx) => {
      const submission = await tx.designerSubmission.findUnique({
        where: { id: submissionId },
        select: {
          id: true,
          submissionNumber: true,
          status: true,
          _count: { select: { assets: true } },
        },
      });
      if (!submission) throw new NotFoundException('Designer submission not found');
      if (!['SUBMITTED', 'AI_REVIEW', 'MANUAL_REVIEW'].includes(submission.status)) {
        throw new ConflictException('Only submitted designs awaiting review can be moderated');
      }

      const cleanAssetCount = await tx.designerSubmissionAsset.count({
        where: { submissionId, scanStatus: 'CLEAN' },
      });
      if (decision === 'APPROVE' && (submission._count.assets === 0 || cleanAssetCount === 0)) {
        throw new ConflictException('A design cannot be approved until at least one uploaded asset passes security scanning');
      }

      const nextStatus = decision === 'APPROVE'
        ? 'APPROVED'
        : decision === 'REQUEST_CHANGES'
          ? 'CHANGES_REQUESTED'
          : 'REJECTED';
      const updated = await tx.designerSubmission.update({
        where: { id: submission.id },
        data: {
          status: nextStatus,
          reviewedAt: new Date(),
          reviewedByUserId: adminUserId,
        },
        select: {
          id: true,
          submissionNumber: true,
          title: true,
          status: true,
          reviewedAt: true,
          updatedAt: true,
        },
      });
      await tx.designerReviewEvent.create({
        data: {
          submissionId: submission.id,
          actorUserId: adminUserId,
          actorType: 'ADMIN',
          eventCode: decision === 'APPROVE' ? 'ADMIN_APPROVED' : decision === 'REQUEST_CHANGES' ? 'ADMIN_REQUESTED_CHANGES' : 'ADMIN_REJECTED',
          note: note.normalize('NFKC').trim().slice(0, 1_500),
        },
      });
      await tx.auditEvent.create({
        data: {
          actorId: adminUserId,
          action: `DESIGNER_SUBMISSION_${decision}`,
          resource: 'DesignerSubmission',
          resourceId: submission.id,
          metadata: { submissionNumber: submission.submissionNumber, nextStatus },
        },
      });
      return {
        ...updated,
        reviewedAt: updated.reviewedAt?.toISOString() ?? null,
        updatedAt: updated.updatedAt.toISOString(),
        productionAuthorized: false,
        note: 'Tasarım inceleme kararı, fikrî mülkiyet lisansı veya üretim izni oluşturmaz.',
      };
    });
  }

}
