import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { del, get, put } from '@vercel/blob';
import { createHash, randomUUID } from 'node:crypto';
import { AtlasenDatabase } from '@atlasen/database';
import {
  inspectDesignerImage,
  MAX_DESIGNER_ASSETS_PER_SUBMISSION,
  MAX_DESIGNER_IMAGE_BYTES,
  sanitizeDesignerFilename,
} from './designer-asset.policy';

export interface UploadedDesignerImage {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Uint8Array;
}

@Injectable()
export class DesignerAssetService {
  constructor(private readonly database: AtlasenDatabase) {}

  async upload(customerId: string, userId: string, submissionId: string, file: UploadedDesignerImage) {
    if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
      throw new ServiceUnavailableException('Private designer file storage is not configured');
    }
    if (!file?.buffer || file.size !== file.buffer.byteLength || file.size > MAX_DESIGNER_IMAGE_BYTES) {
      throw new BadRequestException('Image file is empty or exceeds the 10 MB limit');
    }
    const inspected = inspectDesignerImage(file.buffer, file.mimetype);
    if (!inspected) {
      throw new BadRequestException('Only valid JPEG, PNG and WebP image files are accepted');
    }

    const profile = await this.database.designerProfile.findUnique({
      where: { customerId },
      select: { id: true, status: true },
    });
    if (!profile || profile.status === 'REJECTED') throw new NotFoundException('Active designer workspace not found');

    const submission = await this.database.designerSubmission.findFirst({
      where: { id: submissionId, designerId: profile.id },
      select: { id: true, status: true },
    });
    if (!submission) throw new NotFoundException('Designer submission not found');
    if (!['DRAFT', 'CHANGES_REQUESTED'].includes(submission.status)) {
      throw new ConflictException('Files can only be added to draft or change-requested submissions');
    }

    const existingCount = await this.database.designerSubmissionAsset.count({ where: { submissionId } });
    if (existingCount >= MAX_DESIGNER_ASSETS_PER_SUBMISSION) {
      throw new BadRequestException('A submission can contain at most 10 files');
    }

    const sha256 = createHash('sha256').update(file.buffer).digest('hex');
    const duplicate = await this.database.designerSubmissionAsset.findFirst({
      where: { submissionId, sha256 },
      select: { id: true },
    });
    if (duplicate) throw new ConflictException('This exact file has already been uploaded to this submission');

    const assetId = randomUUID();
    const requestedPath = `quarantine/designer-submissions/${submissionId}/${assetId}.${inspected.extension}`;
    const filename = sanitizeDesignerFilename(file.originalname, inspected.extension);
    const bodyBytes = new Uint8Array(file.buffer.byteLength);
    bodyBytes.set(file.buffer);
    const body = new Blob([bodyBytes.buffer], { type: inspected.contentType });

    let blob: Awaited<ReturnType<typeof put>>;
    try {
      blob = await put(requestedPath, body, {
        access: 'private',
        addRandomSuffix: false,
      });
    } catch {
      throw new ServiceUnavailableException('Private file storage is temporarily unavailable');
    }

    try {
      const asset = await this.database.$transaction(async (tx) => {
        const currentCount = await tx.designerSubmissionAsset.count({ where: { submissionId } });
        if (currentCount >= MAX_DESIGNER_ASSETS_PER_SUBMISSION) {
          throw new BadRequestException('A submission can contain at most 10 files');
        }
        const duplicateInsideTransaction = await tx.designerSubmissionAsset.findFirst({
          where: { submissionId, sha256 },
          select: { id: true },
        });
        if (duplicateInsideTransaction) {
          throw new ConflictException('This exact file has already been uploaded to this submission');
        }
        const created = await tx.designerSubmissionAsset.create({
          data: {
            id: assetId,
            submissionId,
            storageKey: blob.pathname,
            originalFilename: filename,
            contentType: inspected.contentType,
            assetType: 'IMAGE',
            sizeBytes: BigInt(file.size),
            sha256,
            scanStatus: 'PENDING',
          },
          select: {
            id: true,
            originalFilename: true,
            contentType: true,
            assetType: true,
            sizeBytes: true,
            scanStatus: true,
            createdAt: true,
          },
        });
        await tx.auditEvent.create({
          data: {
            actorId: userId,
            action: 'DESIGNER_ASSET_UPLOADED_TO_QUARANTINE',
            resource: 'DesignerSubmissionAsset',
            resourceId: created.id,
            metadata: {
              submissionId,
              contentType: inspected.contentType,
              sizeBytes: file.size,
              sha256,
              scanStatus: 'PENDING',
            },
          },
        });
        return created;
      }, { isolationLevel: 'Serializable', maxWait: 5_000, timeout: 10_000 });

      return {
        ...asset,
        sizeBytes: asset.sizeBytes.toString(),
        scanStatus: 'PENDING' as const,
        createdAt: asset.createdAt.toISOString(),
        message: 'File uploaded to private quarantine. It cannot be submitted until a verified security scan marks it CLEAN.',
      };
    } catch (error) {
      try { await del(blob.url); } catch { /* The original database error remains authoritative. */ }
      throw error;
    }
  }

  async getCleanAsset(customerId: string, submissionId: string, assetId: string) {
    if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
      throw new ServiceUnavailableException('Private designer file storage is not configured');
    }
    const asset = await this.database.designerSubmissionAsset.findFirst({
      where: {
        id: assetId,
        submissionId,
        submission: { designer: { customerId } },
      },
      select: {
        storageKey: true,
        originalFilename: true,
        contentType: true,
        scanStatus: true,
      },
    });
    if (!asset) throw new NotFoundException('Designer asset not found');
    if (asset.scanStatus !== 'CLEAN') {
      throw new ConflictException('This file is quarantined until a verified security scan is complete');
    }

    const stored = await get(asset.storageKey, { access: 'private' });
    if (!stored || stored.statusCode !== 200 || !stored.stream) {
      throw new NotFoundException('Private designer asset is unavailable');
    }
    return {
      stream: stored.stream,
      contentType: asset.contentType,
      originalFilename: asset.originalFilename,
    };
  }
}
