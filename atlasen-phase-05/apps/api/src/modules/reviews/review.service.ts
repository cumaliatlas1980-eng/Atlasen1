import { BadRequestException, ConflictException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { AtlasenDatabase, type AtlasenTransactionClient } from '@atlasen/database';
import { normalizeReviewInput, parseReviewPagination } from './review.policy';

const MAX_TRANSACTION_ATTEMPTS = 3;
type ReviewPublicRecord = { id: string; rating: number; title: string; body: string; verifiedPurchase: boolean; approvedAt: Date | null };
type ReviewGroupRecord = { rating: number; _count: { _all: number } };
type CustomerReviewRecord = { id: string; rating: number; title: string; body: string; status: string; verifiedPurchase: boolean; createdAt: Date; product: { id: string; slug: string; name: string } };

@Injectable()
export class ReviewService {
  constructor(private readonly database: AtlasenDatabase) {}

  private isPrismaCode(error: unknown, code: 'P2002' | 'P2034'): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
  }

  private async transaction<T>(work: (tx: AtlasenTransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 1; attempt <= MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
      try {
        return await this.database.$transaction(work, {
          isolationLevel: 'Serializable', maxWait: 5_000, timeout: 10_000,
        });
      } catch (error) {
        if (this.isPrismaCode(error, 'P2034')) {
          if (attempt < MAX_TRANSACTION_ATTEMPTS) continue;
          throw new ServiceUnavailableException('Review transaction could not be serialized; retry the request');
        }
        if (this.isPrismaCode(error, 'P2002')) throw new ConflictException('A review for this product already exists');
        throw error;
      }
    }
    throw new ServiceUnavailableException('Review transaction could not be serialized; retry the request');
  }

  async listPublished(productId: string, pageInput?: string, pageSizeInput?: string) {
    let pagination: ReturnType<typeof parseReviewPagination>;
    try { pagination = parseReviewPagination(pageInput, pageSizeInput); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : 'Review pagination is invalid'); }

    const now = new Date();
    const product = await this.database.product.findFirst({
      where: { id: productId, status: 'ACTIVE', publishedAt: { lte: now } },
      select: { id: true },
    });
    if (!product) throw new NotFoundException('Product not found');

    const where = { productId, status: 'APPROVED' as const, verifiedPurchase: true };
    const result = await this.database.$transaction(async (tx) => {
      const [total, groups, reviews]: [number, ReviewGroupRecord[], ReviewPublicRecord[]] = await Promise.all([
        tx.productReview.count({ where }),
        tx.productReview.groupBy({ by: ['rating'], where, _count: { _all: true } }),
        tx.productReview.findMany({
          where,
          orderBy: [{ approvedAt: 'desc' }, { id: 'desc' }],
          skip: (pagination.page - 1) * pagination.pageSize,
          take: pagination.pageSize,
          select: { id: true, rating: true, title: true, body: true, verifiedPurchase: true, approvedAt: true },
        }),
      ]);
      return { total, groups, reviews };
    }, { isolationLevel: 'RepeatableRead', maxWait: 5_000, timeout: 10_000 });

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let weightedTotal = 0;
    for (const group of result.groups) {
      const rating = group.rating;
      const count = group._count._all;
      if (rating >= 1 && rating <= 5 && Number.isSafeInteger(count) && count >= 0) {
        distribution[rating as 1 | 2 | 3 | 4 | 5] = count;
        weightedTotal += rating * count;
      }
    }
    return {
      total: result.total,
      averageRating: result.total > 0 ? Math.round((weightedTotal / result.total) * 10) / 10 : null,
      distribution,
      page: pagination.page,
      pageSize: pagination.pageSize,
      totalPages: Math.max(1, Math.ceil(result.total / pagination.pageSize)),
      items: result.reviews.map((review) => ({
        id: review.id, rating: review.rating, title: review.title, body: review.body,
        verifiedPurchase: review.verifiedPurchase,
        approvedAt: review.approvedAt?.toISOString() ?? null,
      })),
    };
  }

  async listMine(customerId: string) {
    const reviews: CustomerReviewRecord[] = await this.database.productReview.findMany({
      where: { customerId },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 50,
      select: {
        id: true, rating: true, title: true, body: true, status: true, verifiedPurchase: true,
        createdAt: true, product: { select: { id: true, slug: true, name: true } },
      },
    });
    return reviews.map((review) => ({ ...review, createdAt: review.createdAt.toISOString() }));
  }

  async create(customerId: string, userId: string, input: unknown) {
    let normalized: ReturnType<typeof normalizeReviewInput>;
    try { normalized = normalizeReviewInput(input); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : 'Review is invalid'); }

    return this.transaction(async (tx) => {
      const orderItem = await tx.orderItem.findFirst({
        where: {
          id: normalized.orderItemId,
          order: { is: { customerId } },
          shipmentItems: { some: { shipment: { is: { status: 'DELIVERED' } } } },
        },
        select: {
          id: true,
          variant: { select: { productId: true, product: { select: { status: true, publishedAt: true } } } },
        },
      });
      if (!orderItem || !orderItem.variant || orderItem.variant.product.status !== 'ACTIVE'
        || !orderItem.variant.product.publishedAt || orderItem.variant.product.publishedAt > new Date()) {
        throw new ConflictException('A delivered shipment line for an active published product is required');
      }

      const productId = orderItem.variant.productId;
      const existing = await tx.productReview.findFirst({
        where: { customerId, productId }, select: { id: true },
      });
      if (existing) throw new ConflictException('A review for this product already exists');

      const review = await tx.productReview.create({
        data: {
          customerId,
          productId,
          orderItemId: orderItem.id,
          rating: normalized.rating,
          title: normalized.title,
          body: normalized.body,
          status: 'PENDING',
          verifiedPurchase: true,
        },
        select: { id: true, productId: true, rating: true, title: true, status: true, verifiedPurchase: true, createdAt: true },
      });
      await tx.auditEvent.create({
        data: {
          actorId: userId,
          action: 'CUSTOMER_PRODUCT_REVIEW_CREATED',
          resource: 'ProductReview',
          resourceId: review.id,
          metadata: { rating: normalized.rating, verifiedPurchase: true },
        },
      });
      return { ...review, createdAt: review.createdAt.toISOString() };
    });
  }
}
