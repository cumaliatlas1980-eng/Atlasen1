import { createHash } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { AtlasenDatabase, type AtlasenTransactionClient, appendOutboxEvent } from '@atlasen/database';
import { canTransitionOrder } from '@atlasen/domain';
import { constantTimeBase64Equal, createPaytrNotificationSignature } from './paytr-crypto.cjs';
import type { PaytrNotificationDto } from './paytr-notification.dto';

type ReservedAllocation = { variantId: string; warehouseId: string; quantity: number };

@Injectable()
export class PaytrNotificationService {
  private readonly maxAttempts = 3;

  constructor(private readonly database: AtlasenDatabase) {}

  private getSecrets() {
    const merchantKey = process.env.PAYTR_MERCHANT_KEY?.trim();
    const merchantSalt = process.env.PAYTR_MERCHANT_SALT?.trim();
    if (!merchantKey || !merchantSalt) throw new ServiceUnavailableException('PayTR notification verification is not configured');
    return { merchantKey, merchantSalt };
  }

  private validatePayload(input: PaytrNotificationDto): void {
    if (!/^[A-Za-z0-9]{1,64}$/.test(input.merchant_oid)) throw new BadRequestException('Invalid merchant order reference');
    if (!['success', 'failed'].includes(input.status)) throw new BadRequestException('Invalid payment status');
    if (!/^\d{1,16}$/.test(input.total_amount)) throw new BadRequestException('Invalid payment amount');
    if (input.test_mode !== undefined && process.env.NODE_ENV === 'production' && input.test_mode !== '0') {
      throw new UnauthorizedException('Test-mode notifications cannot settle production payments');
    }
  }

  private async serializable<T>(work: (tx: AtlasenTransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 1; attempt <= this.maxAttempts; attempt += 1) {
      try {
        return await this.database.$transaction(work, { isolationLevel: 'Serializable', maxWait: 5_000, timeout: 15_000 });
      } catch (error) {
        const retryable = typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2034';
        if (retryable && attempt < this.maxAttempts) continue;
        throw error;
      }
    }
    throw new ServiceUnavailableException('Payment notification transaction could not be serialized');
  }

  private async getOutstandingAllocations(tx: AtlasenTransactionClient, orderId: string): Promise<ReservedAllocation[]> {
    const rows = await tx.$queryRaw<ReservedAllocation[]>`
      SELECT "variantId", "warehouseId", SUM("reservedDelta")::int AS "quantity"
      FROM "InventoryMovement"
      WHERE "referenceType" = 'ORDER'
        AND "referenceId" = ${orderId}
      GROUP BY "variantId", "warehouseId"
      HAVING SUM("reservedDelta") > 0
      ORDER BY "variantId", "warehouseId"
    `;
    return rows;
  }

  private async releaseOutstandingInventory(tx: AtlasenTransactionClient, orderId: string): Promise<void> {
    const allocations = await this.getOutstandingAllocations(tx, orderId);
    for (const allocation of allocations) {
      const changed = await tx.inventoryBalance.updateMany({
        where: {
          variantId: allocation.variantId,
          warehouseId: allocation.warehouseId,
          reserved: { gte: allocation.quantity },
        },
        data: { reserved: { decrement: allocation.quantity } },
      });
      if (changed.count !== 1) throw new ConflictException('Inventory reservation ledger and balance do not match');
      const idempotencyKey = `p-rel:${orderId}:${allocation.variantId}:${allocation.warehouseId}`;
      await tx.inventoryMovement.create({
        data: {
          variantId: allocation.variantId,
          warehouseId: allocation.warehouseId,
          movementType: 'RELEASE',
          onHandDelta: 0,
          reservedDelta: -allocation.quantity,
          quarantinedDelta: 0,
          referenceType: 'ORDER',
          referenceId: orderId,
          idempotencyKey,
          requestFingerprint: createHash('sha256').update(`release|${orderId}|${allocation.variantId}|${allocation.warehouseId}|${allocation.quantity}`).digest('hex'),
          note: 'Released after PayTR payment failure or payment reconciliation requirement',
        },
      });
    }
  }

  private async commitOutstandingInventory(tx: AtlasenTransactionClient, orderId: string, expectedItems: Array<{ variantId: string | null; quantity: number }>): Promise<boolean> {
    const expected = new Map<string, number>();
    for (const item of expectedItems) {
      if (!item.variantId) return false;
      expected.set(item.variantId, (expected.get(item.variantId) ?? 0) + item.quantity);
    }

    const allocations = await this.getOutstandingAllocations(tx, orderId);
    const reservedByVariant = new Map<string, number>();
    for (const allocation of allocations) {
      reservedByVariant.set(allocation.variantId, (reservedByVariant.get(allocation.variantId) ?? 0) + allocation.quantity);
    }
    if (expected.size !== reservedByVariant.size) return false;
    for (const [variantId, quantity] of expected) {
      if (reservedByVariant.get(variantId) !== quantity) return false;
    }

    for (const allocation of allocations) {
      const changed = await tx.inventoryBalance.updateMany({
        where: {
          variantId: allocation.variantId,
          warehouseId: allocation.warehouseId,
          onHand: { gte: allocation.quantity },
          reserved: { gte: allocation.quantity },
        },
        data: {
          onHand: { decrement: allocation.quantity },
          reserved: { decrement: allocation.quantity },
        },
      });
      if (changed.count !== 1) throw new ConflictException('Inventory reservation ledger and balance do not match');
      const idempotencyKey = `p-sale:${orderId}:${allocation.variantId}:${allocation.warehouseId}`;
      await tx.inventoryMovement.create({
        data: {
          variantId: allocation.variantId,
          warehouseId: allocation.warehouseId,
          movementType: 'SALE',
          onHandDelta: -allocation.quantity,
          reservedDelta: -allocation.quantity,
          quarantinedDelta: 0,
          referenceType: 'ORDER',
          referenceId: orderId,
          idempotencyKey,
          requestFingerprint: createHash('sha256').update(`sale|${orderId}|${allocation.variantId}|${allocation.warehouseId}|${allocation.quantity}`).digest('hex'),
          note: 'Inventory committed after verified PayTR payment notification',
        },
      });
    }
    return true;
  }

  async process(input: PaytrNotificationDto): Promise<{ accepted: true; duplicate: boolean; outcome: string }> {
    this.validatePayload(input);
    const secrets = this.getSecrets();
    const expectedSignature = createPaytrNotificationSignature({
      merchantOid: input.merchant_oid,
      status: input.status,
      totalAmount: input.total_amount,
    }, secrets.merchantKey, secrets.merchantSalt);
    if (!constantTimeBase64Equal(expectedSignature, input.hash)) throw new UnauthorizedException('Invalid PayTR notification signature');

    const eventFingerprint = createHash('sha256').update([
      input.merchant_oid,
      input.status,
      input.total_amount,
      input.payment_type ?? '',
      input.currency ?? '',
      input.payment_amount ?? '',
      input.hash,
    ].join('|')).digest('hex');
    const providerEventId = `paytr:${eventFingerprint}`;

    try {
      return await this.serializable(async (tx) => {
        const existing = await tx.paymentEvent.findUnique({ where: { providerEventId }, select: { id: true } });
        if (existing) return { accepted: true as const, duplicate: true, outcome: 'duplicate-acknowledged' };

        const payment = await tx.payment.findFirst({
          where: { provider: 'paytr', providerReference: input.merchant_oid },
          include: { order: { include: { items: { select: { variantId: true, quantity: true } } } } },
          orderBy: { createdAt: 'desc' },
        });
        if (!payment) throw new NotFoundException('PayTR notification does not match a known order payment');

        await tx.paymentEvent.create({
          data: {
            paymentId: payment.id,
            providerEventId,
            eventType: input.status === 'success' ? 'PAYTR_PAYMENT_SUCCEEDED' : 'PAYTR_PAYMENT_FAILED',
            payloadHash: eventFingerprint,
            processedAt: new Date(),
          },
        });

        const order = payment.order;
        if (order.status === 'PAID' && payment.status === 'CAPTURED') {
          return { accepted: true as const, duplicate: false, outcome: 'payment-already-settled' };
        }
        if (order.status === 'REFUND_PENDING' && payment.status === 'CAPTURED') {
          // A distinct callback payload for the same captured payment must not
          // create another refund instruction. The first state transition and
          // outbox event were committed atomically.
          return { accepted: true as const, duplicate: false, outcome: 'refund-already-required' };
        }
        if (input.status === 'failed') {
          if (order.status === 'AWAITING_PAYMENT' && payment.status !== 'CAPTURED') {
            await this.releaseOutstandingInventory(tx, order.id);
            await tx.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' } });
            if (canTransitionOrder(order.status, 'CANCELLED')) {
              await tx.order.update({ where: { id: order.id }, data: { status: 'CANCELLED' } });
            }
            await appendOutboxEvent(tx, {
              topic: 'order.payment-failed', aggregateType: 'Order', aggregateId: order.id,
              payload: { orderId: order.id, orderNumber: order.orderNumber, reasonCode: input.failed_reason_code ?? null },
            });
            return { accepted: true as const, duplicate: false, outcome: 'payment-failed-order-cancelled' };
          }
          return { accepted: true as const, duplicate: false, outcome: 'late-failure-ignored' };
        }

        // PayTR's configured checkout disables installments so the callback total must
        // match the server-calculated order amount exactly.
        const callbackAmount = BigInt(input.total_amount);
        const callbackCurrency = input.currency === 'TL' ? 'TRY' : input.currency;
        const amountMatches = callbackAmount === payment.amountMinor
          && (!callbackCurrency || callbackCurrency === payment.currency)
          && (!input.payment_amount || BigInt(input.payment_amount) === payment.amountMinor);

        await tx.payment.update({ where: { id: payment.id }, data: { status: 'CAPTURED' } });

        if (order.status === 'AWAITING_PAYMENT' && amountMatches) {
          const stockCommitted = await this.commitOutstandingInventory(tx, order.id, order.items);
          if (stockCommitted && canTransitionOrder(order.status, 'PAID')) {
            await tx.order.update({ where: { id: order.id }, data: { status: 'PAID', reservationExpiresAt: null } });
            await appendOutboxEvent(tx, {
              topic: 'order.paid', aggregateType: 'Order', aggregateId: order.id,
              payload: { orderId: order.id, orderNumber: order.orderNumber },
            });
            return { accepted: true as const, duplicate: false, outcome: 'payment-captured-order-paid' };
          }
        }

        if (order.status !== 'REFUND_PENDING' && canTransitionOrder(order.status, 'REFUND_PENDING')) {
          await tx.order.update({ where: { id: order.id }, data: { status: 'REFUND_PENDING', reservationExpiresAt: null } });
        }
        await this.releaseOutstandingInventory(tx, order.id);
        await appendOutboxEvent(tx, {
          topic: 'payment.refund-required', aggregateType: 'Order', aggregateId: order.id,
          payload: {
            orderId: order.id,
            orderNumber: order.orderNumber,
            reason: amountMatches ? 'late_or_unfulfillable_payment' : 'payment_amount_or_currency_mismatch',
          },
        });
        return { accepted: true as const, duplicate: false, outcome: 'payment-captured-refund-required' };
      });
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
        const duplicate = await this.database.paymentEvent.findUnique({ where: { providerEventId }, select: { id: true } });
        if (duplicate) return { accepted: true, duplicate: true, outcome: 'duplicate-acknowledged' };
      }
      throw error;
    }
  }
}
