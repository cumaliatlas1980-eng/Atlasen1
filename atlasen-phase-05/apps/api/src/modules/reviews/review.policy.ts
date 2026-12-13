export const MAX_REVIEW_TITLE_LENGTH = 120;
export const MAX_REVIEW_BODY_LENGTH = 3_000;

export interface NormalizedReviewInput {
  orderItemId: string;
  rating: number;
  title: string;
  body: string;
}

function normalizeText(value: string, preserveLines: boolean): string {
  const normalized = value.normalize('NFKC').replace(/\r\n?/g, '\n');
  const withoutControls = normalized.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ');
  if (!preserveLines) return withoutControls.replace(/[\s\u00a0]+/g, ' ').trim();
  return withoutControls.split('\n').map((line) => line.replace(/[\t \u00a0]+/g, ' ').trim()).join('\n').trim();
}

export function normalizeReviewInput(input: unknown): NormalizedReviewInput {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Review request is invalid');
  const value = input as Record<string, unknown>;
  const allowed = ['orderItemId', 'rating', 'title', 'body'];
  if (Object.keys(value).some((key) => !allowed.includes(key))) throw new Error('Review request contains unsupported fields');
  if (typeof value.orderItemId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.orderItemId)) {
    throw new Error('A valid purchased order item is required');
  }
  if (!Number.isSafeInteger(value.rating) || (value.rating as number) < 1 || (value.rating as number) > 5) {
    throw new Error('Rating must be an integer from 1 to 5');
  }
  if (typeof value.title !== 'string' || typeof value.body !== 'string') throw new Error('Review title and text are required');
  const title = normalizeText(value.title, false);
  const body = normalizeText(value.body, true);
  if (title.length < 3 || title.length > MAX_REVIEW_TITLE_LENGTH) throw new Error('Review title must be between 3 and 120 characters');
  if (body.length < 5 || body.length > MAX_REVIEW_BODY_LENGTH) throw new Error('Review text must be between 5 and 3000 characters');
  return { orderItemId: value.orderItemId, rating: value.rating as number, title, body };
}

export function parseReviewPagination(pageInput?: string, pageSizeInput?: string): { page: number; pageSize: number } {
  const parse = (input: string | undefined, fallback: number, maximum: number): number => {
    if (input === undefined) return fallback;
    if (!/^[1-9]\d{0,4}$/.test(input)) throw new Error('Pagination value is invalid');
    const value = Number(input);
    if (!Number.isSafeInteger(value) || value > maximum) throw new Error('Pagination value is out of range');
    return value;
  };
  return { page: parse(pageInput, 1, 10_000), pageSize: parse(pageSizeInput, 10, 24) };
}
