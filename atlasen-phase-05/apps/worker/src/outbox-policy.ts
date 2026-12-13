export class OutboxHandlerError extends Error {
  constructor(readonly code: string) {
    if (!/^[A-Z][A-Z0-9_]{1,63}$/.test(code)) throw new Error('Invalid safe handler error code');
    super(code);
    this.name = 'OutboxHandlerError';
  }
}

export interface RetryPolicyInput {
  attempt: number;
  maxAttempts: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
}

/** Exponential backoff with a hard cap; jitter is added by the worker at scheduling time. */
export function calculateRetryDelayMs({
  attempt,
  maxAttempts,
  baseDelayMs = 1_000,
  maxDelayMs = 1_800_000,
}: RetryPolicyInput): number {
  if (!Number.isSafeInteger(attempt) || attempt < 1) throw new Error('attempt must be a positive integer');
  if (!Number.isSafeInteger(maxAttempts) || maxAttempts < 1) throw new Error('maxAttempts must be a positive integer');
  if (attempt > maxAttempts) throw new Error('attempt cannot exceed maxAttempts');
  if (!Number.isSafeInteger(baseDelayMs) || baseDelayMs < 1) throw new Error('baseDelayMs must be a positive integer');
  if (!Number.isSafeInteger(maxDelayMs) || maxDelayMs < baseDelayMs) throw new Error('maxDelayMs must be >= baseDelayMs');
  const exponent = Math.min(attempt - 1, 30);
  return Math.min(baseDelayMs * (2 ** exponent), maxDelayMs);
}

export function sanitizeErrorMessage(error: unknown, maxLength = 900): string {
  if (!Number.isSafeInteger(maxLength) || maxLength < 1 || maxLength > 1_000) {
    throw new Error('maxLength must be between 1 and 1000');
  }
  // Never persist arbitrary exception messages: SDK/database errors can contain PII,
  // request fragments or credentials. Handlers may throw an explicit safe error code.
  const safeCode = error instanceof OutboxHandlerError
    ? `HANDLER_${error.code}`
    : error instanceof Error
      ? `UNCLASSIFIED_${error.name}`
      : 'UNKNOWN_FAILURE';
  return safeCode.replace(/[^A-Za-z0-9_-]/g, '').slice(0, maxLength) || 'UNKNOWN_FAILURE';
}
