import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { calculateRetryDelayMs, sanitizeErrorMessage } from './outbox-policy';

export interface OutboxEvent {
  id: string;
  topic: string;
  aggregateType: string;
  aggregateId: string;
  payload: unknown;
  attempts: number;
  maxAttempts: number;
}

export type OutboxHandler = (event: OutboxEvent) => Promise<void>;

export interface OutboxWorkerOptions {
  pollIntervalMs: number;
  concurrency: number;
  leaseTimeoutMs: number;
  workerId?: string;
}

const DEFAULT_OPTIONS: OutboxWorkerOptions = {
  pollIntervalMs: 1_000,
  concurrency: 5,
  leaseTimeoutMs: 300_000,
};

function assertPositiveInteger(name: string, value: number, max: number): void {
  if (!Number.isSafeInteger(value) || value < 1 || value > max) {
    throw new Error(`${name} must be a positive integer <= ${max}`);
  }
}

/**
 * PostgreSQL transactional-outbox dispatcher.
 * Handlers must be idempotent: an expired lease or process crash can result in redelivery.
 * Unknown topics are retried and eventually dead-lettered, never silently acknowledged.
 */
export class OutboxWorker {
  private readonly workerId: string;
  private readonly handlers = new Map<string, OutboxHandler>();
  private readonly options: OutboxWorkerOptions;
  private stopRequested = false;

  constructor(private readonly pool: Pool, options: Partial<OutboxWorkerOptions> = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.workerId = this.options.workerId ?? `atlasen-worker-${process.pid}-${randomUUID()}`;
    assertPositiveInteger('pollIntervalMs', this.options.pollIntervalMs, 60_000);
    assertPositiveInteger('concurrency', this.options.concurrency, 100);
    assertPositiveInteger('leaseTimeoutMs', this.options.leaseTimeoutMs, 3_600_000);
  }

  register(topic: string, handler: OutboxHandler): void {
    if (!/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/.test(topic)) throw new Error('Invalid outbox topic');
    if (this.handlers.has(topic)) throw new Error(`Handler already registered for ${topic}`);
    this.handlers.set(topic, handler);
  }

  requestStop(): void {
    this.stopRequested = true;
  }

  async run(): Promise<void> {
    if (this.handlers.size === 0) {
      throw new Error('No outbox topic handlers are registered; refusing to consume and dead-letter queued events');
    }
    while (!this.stopRequested) {
      const events = await this.claimBatch();
      if (events.length === 0) {
        await this.delay(this.options.pollIntervalMs);
        continue;
      }
      await Promise.all(events.map((event) => this.process(event)));
    }
  }

  private async claimBatch(): Promise<OutboxEvent[]> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      // An event that exhausted its attempts and then lost its final worker lease is dead-lettered.
      await client.query(
        `UPDATE "OutboxEvent"
         SET "status" = 'DEAD', "lockedAt" = NULL, "lockedBy" = NULL,
             "lastError" = COALESCE("lastError", 'LEASE_EXPIRED_AT_FINAL_ATTEMPT'), "updatedAt" = NOW()
         WHERE "status" = 'PROCESSING'
           AND "lockedAt" < NOW() - ($1::int * INTERVAL '1 millisecond')
           AND "attempts" >= "maxAttempts"`,
        [this.options.leaseTimeoutMs],
      );
      const result = await client.query<OutboxEvent>(
        `WITH candidates AS (
           SELECT "id"
           FROM "OutboxEvent"
           WHERE (
             (("status" IN ('PENDING', 'RETRY') AND "availableAt" <= NOW())
               OR ("status" = 'PROCESSING' AND "lockedAt" < NOW() - ($2::int * INTERVAL '1 millisecond')))
             AND "attempts" < "maxAttempts"
           )
           ORDER BY "availableAt" ASC, "createdAt" ASC
           LIMIT $1
           FOR UPDATE SKIP LOCKED
         )
         UPDATE "OutboxEvent" AS event
         SET "status" = 'PROCESSING',
             "attempts" = event."attempts" + 1,
             "lockedAt" = NOW(),
             "lockedBy" = $3,
             "updatedAt" = NOW()
         FROM candidates
         WHERE event."id" = candidates."id"
         RETURNING event."id", event."topic", event."aggregateType", event."aggregateId",
                   event."payload", event."attempts", event."maxAttempts"`,
        [this.options.concurrency, this.options.leaseTimeoutMs, this.workerId],
      );
      await client.query('COMMIT');
      return result.rows;
    } catch (error) {
      await this.rollbackQuietly(client);
      throw error;
    } finally {
      client.release();
    }
  }

  private async process(event: OutboxEvent): Promise<void> {
    const handler = this.handlers.get(event.topic);
    try {
      if (!handler) throw new Error(`No handler registered for outbox topic: ${event.topic}`);
      await handler(event);
      const result = await this.pool.query(
        `UPDATE "OutboxEvent"
         SET "status" = 'COMPLETED', "processedAt" = NOW(), "lockedAt" = NULL,
             "lockedBy" = NULL, "lastError" = NULL, "updatedAt" = NOW()
         WHERE "id" = $1 AND "status" = 'PROCESSING' AND "lockedBy" = $2`,
        [event.id, this.workerId],
      );
      if (result.rowCount !== 1) {
        // A different worker reclaimed an expired lease. Side effects must still be idempotent.
        process.stderr.write(`Outbox lease lost before acknowledgement: ${event.id}\n`);
      }
    } catch (error) {
      await this.scheduleRetry(event, error);
    }
  }

  private async scheduleRetry(event: OutboxEvent, error: unknown): Promise<void> {
    const message = sanitizeErrorMessage(error);
    const isDead = event.attempts >= event.maxAttempts;
    const baseDelay = calculateRetryDelayMs({ attempt: event.attempts, maxAttempts: event.maxAttempts });
    const jitteredDelay = Math.floor(baseDelay * (0.8 + Math.random() * 0.4));
    await this.pool.query(
      `UPDATE "OutboxEvent"
       SET "status" = $3,
           "availableAt" = CASE WHEN $3 = 'RETRY' THEN NOW() + ($4::int * INTERVAL '1 millisecond') ELSE "availableAt" END,
           "lockedAt" = NULL,
           "lockedBy" = NULL,
           "lastError" = $2,
           "updatedAt" = NOW()
       WHERE "id" = $1 AND "status" = 'PROCESSING' AND "lockedBy" = $5`,
      [event.id, message, isDead ? 'DEAD' : 'RETRY', jitteredDelay, this.workerId],
    );
    if (isDead) process.stderr.write(`Outbox event dead-lettered: ${event.id} (${event.topic})\n`);
  }

  private async rollbackQuietly(client: PoolClient): Promise<void> {
    try { await client.query('ROLLBACK'); } catch { /* preserve original failure */ }
  }

  private async delay(ms: number): Promise<void> {
    await new Promise<void>((resolve) => setTimeout(resolve, ms));
  }
}
