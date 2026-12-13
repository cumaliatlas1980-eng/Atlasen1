import { BadRequestException, ConflictException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { AtlasenDatabase, type AtlasenTransactionClient } from '@atlasen/database';
import type { CreateReturnRequestDto } from './return.dto';
import { canReturnQuantity, capDeliveredQuantity, normalizeReturnItemNote, normalizeReturnNote, validateReturnLines, isValidReturnIdempotencyKey, type AdminReturnQueueQuery } from './return.policy';

const MAX_ATTEMPTS = 3;

@Injectable()
export class ReturnService {
  constructor(private readonly database: AtlasenDatabase) {}

  private async serializable<T>(work: (tx: AtlasenTransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      try {
        return await this.database.$transaction(work, { isolationLevel: 'Serializable', maxWait: 5_000, timeout: 10_000 });
      } catch (error) {
        const retryable = typeof error === 'object' && error !== null && 'code' in error
          && (error.code === 'P2034' || error.code === 'P2002');
        if (retryable && attempt < MAX_ATTEMPTS) continue;
        throw error;
      }
    }
    throw new ServiceUnavailableException('Return request transaction could not be serialized; retry the request');
  }

  async list(customerId: string) {
    const requests = await this.database.returnRequest.findMany({
      where: { order: { customerId } },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true, status: true, reasonCode: true, customerNote: true, resolutionPreference: true, createdAt: true,
        order: { select: { id: true, orderNumber: true } },
        items: { select: { id: true, quantity: true, reasonCode: true, conditionCode: true, customerNote: true, orderItem: { select: { id: true, nameSnapshot: true, skuSnapshot: true } } } },
        events: { where: { customerVisible: true }, orderBy: { createdAt: 'asc' }, take: 30, select: { id: true, eventCode: true, customerMessage: true, createdAt: true } },
      },
    });
    return requests;
  }

  async listAdmin(query: AdminReturnQueueQuery) {
    const where = query.status ? { status: query.status } : {};
    const [items, total] = await this.database.$transaction([
      this.database.returnRequest.findMany({
        where,
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        select: {
          id: true, status: true, reasonCode: true, customerNote: true, resolutionPreference: true, createdAt: true, updatedAt: true,
          order: { select: { id: true, orderNumber: true, status: true, currency: true, createdAt: true } },
          items: { select: { id: true, quantity: true, reasonCode: true, conditionCode: true, customerNote: true, orderItem: { select: { skuSnapshot: true, nameSnapshot: true } } } },
        },
      }),
      this.database.returnRequest.count({ where }),
    ]);
    return { items, page: query.page, pageSize: query.pageSize, total, pageCount: Math.ceil(total / query.pageSize) };
  }

  async create(customerId: string, actorUserId: string, input: CreateReturnRequestDto, rawIdempotencyKey?: string) {
    const idempotencyKey = rawIdempotencyKey?.trim() ?? '';
    if (!isValidReturnIdempotencyKey(idempotencyKey)) throw new BadRequestException('A valid Idempotency-Key header is required');
    if (!validateReturnLines(input.items)) throw new BadRequestException('Return items are invalid or duplicated');
    let customerNote: string | null;
    try { customerNote = normalizeReturnNote(input.customerNote); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : 'Return note is invalid'); }

    const lineNotes = new Map<string, string | null>();
    for (const line of input.items) {
      try { lineNotes.set(line.orderItemId, normalizeReturnItemNote(line.customerNote)); }
      catch (error) { throw new BadRequestException(error instanceof Error ? error.message : 'Return item note is invalid'); }
    }
    const canonical = JSON.stringify({ customerId, orderId: input.orderId, reasonCode: input.reasonCode, resolutionPreference: input.resolutionPreference ?? 'REFUND', customerNote, items: [...input.items].sort((a, b) => a.orderItemId.localeCompare(b.orderItemId)).map((line) => ({ orderItemId: line.orderItemId, quantity: line.quantity, reasonCode: line.reasonCode ?? input.reasonCode, conditionCode: line.conditionCode ?? null, customerNote: lineNotes.get(line.orderItemId) })) });
    const requestFingerprint = createHash('sha256').update(canonical).digest('hex');

    return this.serializable(async (tx) => {
      const previous = await tx.returnRequest.findUnique({ where: { requestIdempotencyKey: idempotencyKey }, select: { id: true, requestFingerprint: true, order: { select: { customerId: true } } } });
      if (previous) {
        if (previous.order.customerId !== customerId || previous.requestFingerprint !== requestFingerprint) throw new ConflictException('Idempotency-Key was already used with a different request');
        return tx.returnRequest.findUniqueOrThrow({ where: { id: previous.id }, select: { id: true, status: true, reasonCode: true, customerNote: true, resolutionPreference: true, createdAt: true, order: { select: { orderNumber: true } }, items: { select: { id: true, quantity: true, reasonCode: true, conditionCode: true, customerNote: true, orderItem: { select: { nameSnapshot: true, skuSnapshot: true } } } }, events: { where: { customerVisible: true }, orderBy: { createdAt: 'asc' }, take: 30, select: { id: true, eventCode: true, customerMessage: true, createdAt: true } } } });
      }
      const order = await tx.order.findFirst({
        where: {
          id: input.orderId,
          customerId,
          // Partial shipments are returnable line-by-line once the carrier confirms delivery.
          shipments: { some: { status: 'DELIVERED' } },
        },
        select: { id: true, orderNumber: true, items: { select: { id: true, quantity: true, skuSnapshot: true, nameSnapshot: true } } },
      });
      if (!order) throw new NotFoundException('Order with a confirmed delivered shipment was not found');

      // Lock selected order-item rows in a stable order so concurrent return requests cannot
      // both consume the same delivered quantity. Serializable isolation remains a second guard.
      for (const orderItemId of input.items.map((line) => line.orderItemId).sort()) {
        await tx.$queryRaw<Array<{ id: string }>>`
          SELECT "id" FROM "OrderItem"
          WHERE "id" = ${orderItemId}::uuid AND "orderId" = ${order.id}::uuid
          FOR UPDATE
        `;
      }

      const requestedQuantities = await tx.returnItem.findMany({
        where: {
          orderItem: { is: { orderId: order.id } },
          returnRequest: { status: { not: 'REJECTED' } },
        },
        select: { orderItemId: true, quantity: true },
      });
      const alreadyRequested = new Map<string, number>();
      for (const line of requestedQuantities) {
        alreadyRequested.set(line.orderItemId, (alreadyRequested.get(line.orderItemId) ?? 0) + line.quantity);
      }

      const orderItems = new Map(order.items.map((item) => [item.id, item]));
      const deliveredLines = await tx.shipmentItem.findMany({
        where: {
          orderItemId: { in: input.items.map((line) => line.orderItemId) },
          shipment: { is: { orderId: order.id, status: 'DELIVERED' } },
        },
        select: { orderItemId: true, quantity: true },
      });
      const deliveredQuantities = new Map<string, number>();
      for (const line of deliveredLines) deliveredQuantities.set(line.orderItemId, (deliveredQuantities.get(line.orderItemId) ?? 0) + line.quantity);
      for (const line of input.items) {
        const orderItem = orderItems.get(line.orderItemId);
        if (!orderItem) throw new BadRequestException('A selected item does not belong to this order');
        const deliveredQuantity = capDeliveredQuantity(orderItem.quantity, deliveredQuantities.get(line.orderItemId) ?? 0);
        if (!canReturnQuantity(deliveredQuantity, alreadyRequested.get(line.orderItemId) ?? 0, line.quantity)) {
          throw new ConflictException(`Requested return quantity exceeds the delivered and still-eligible quantity for SKU ${orderItem.skuSnapshot}`);
        }
      }

      const request = await tx.returnRequest.create({
        data: {
          orderId: order.id,
          reasonCode: input.reasonCode,
          customerNote,
          resolutionPreference: input.resolutionPreference ?? 'REFUND',
          requestIdempotencyKey: idempotencyKey,
          requestFingerprint,
          status: 'REQUESTED',
          items: { create: input.items.map((line) => ({ orderItemId: line.orderItemId, quantity: line.quantity, reasonCode: line.reasonCode ?? input.reasonCode, conditionCode: line.conditionCode ?? null, customerNote: lineNotes.get(line.orderItemId) ?? null })) },
          events: { create: { eventCode: 'REQUESTED', customerVisible: true, customerMessage: 'İade talebin alındı. Operasyon ekibimiz talebini inceleyecek.', actorId: actorUserId } },
        },
        select: {
          id: true, status: true, reasonCode: true, customerNote: true, resolutionPreference: true, createdAt: true,
          order: { select: { orderNumber: true } },
          items: { select: { id: true, quantity: true, reasonCode: true, conditionCode: true, customerNote: true, orderItem: { select: { nameSnapshot: true, skuSnapshot: true } } } },
          events: { where: { customerVisible: true }, orderBy: { createdAt: 'asc' }, take: 30, select: { id: true, eventCode: true, customerMessage: true, createdAt: true } },
        },
      });
      await tx.auditEvent.create({
        data: {
          actorId: actorUserId,
          action: 'customer.return.requested',
          resource: 'ReturnRequest',
          resourceId: request.id,
          metadata: { orderId: order.id, reasonCode: input.reasonCode, resolutionPreference: input.resolutionPreference ?? 'REFUND', lineCount: input.items.length, requestFingerprint },
        },
      });
      return request;
    });
  }
}
