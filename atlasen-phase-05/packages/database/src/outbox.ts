import type { Prisma } from '../generated/client/client';
import type { AtlasenTransactionClient } from './client';

export interface AppendOutboxEventInput {
  topic: string;
  aggregateType: string;
  aggregateId: string;
  payload: Prisma.InputJsonValue;
  maxAttempts?: number;
  availableAt?: Date;
}

/**
 * Append an outbox event inside the caller's business transaction.
 * This ensures the domain write and the intent to perform an external side effect
 * either commit together or roll back together.
 */
export async function appendOutboxEvent(
  transaction: AtlasenTransactionClient,
  input: AppendOutboxEventInput,
): Promise<{ id: string }> {
  if (!/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/.test(input.topic)) {
    throw new Error('Invalid outbox topic');
  }
  if (!/^[A-Za-z][A-Za-z0-9_.-]{0,99}$/.test(input.aggregateType)) {
    throw new Error('Invalid outbox aggregate type');
  }
  if (!/^[A-Za-z0-9_.:-]{1,120}$/.test(input.aggregateId)) {
    throw new Error('Invalid outbox aggregate ID');
  }
  const maxAttempts = input.maxAttempts ?? 12;
  if (!Number.isSafeInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 50) {
    throw new Error('maxAttempts must be an integer between 1 and 50');
  }
  if (input.availableAt && Number.isNaN(input.availableAt.getTime())) {
    throw new Error('availableAt must be a valid date');
  }

  const event = await transaction.outboxEvent.create({
    data: {
      topic: input.topic,
      aggregateType: input.aggregateType,
      aggregateId: input.aggregateId,
      payload: input.payload,
      maxAttempts,
      ...(input.availableAt ? { availableAt: input.availableAt } : {}),
    },
    select: { id: true },
  });
  return { id: event.id };
}
