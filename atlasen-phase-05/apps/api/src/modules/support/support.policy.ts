export const MAX_OPEN_SUPPORT_TICKETS = 10;
export const MAX_SUPPORT_SUBJECT_LENGTH = 240;
export const MAX_SUPPORT_MESSAGE_LENGTH = 5_000;

export interface NormalizedSupportMessage {
  subject: string;
  body: string;
}

export function normalizeSupportSubject(value: string): string {
  return value.normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().replace(/\s+/g, ' ');
}

export function normalizeSupportBody(value: string): string {
  return value.normalize('NFKC')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
    .split('\n')
    .map((line) => line.replace(/[\t ]+/g, ' ').trim())
    .join('\n')
    .trim();
}

export function normalizeSupportCreate(input: unknown): NormalizedSupportMessage {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Support request is invalid');
  const value = input as Record<string, unknown>;
  if (Object.keys(value).some((key) => !['subject', 'body'].includes(key))) throw new Error('Support request contains unsupported fields');
  if (typeof value.subject !== 'string' || typeof value.body !== 'string') throw new Error('Subject and message are required');
  const subject = normalizeSupportSubject(value.subject);
  const body = normalizeSupportBody(value.body);
  if (!subject || subject.length > MAX_SUPPORT_SUBJECT_LENGTH) throw new Error('Subject is required and must not exceed 240 characters');
  if (!body || body.length > MAX_SUPPORT_MESSAGE_LENGTH) throw new Error('Message is required and must not exceed 5000 characters');
  return { subject, body };
}

export function normalizeSupportReply(input: unknown): string {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Support message is invalid');
  const value = input as Record<string, unknown>;
  if (Object.keys(value).some((key) => key !== 'body') || typeof value.body !== 'string') {
    throw new Error('A single message body is required');
  }
  const body = normalizeSupportBody(value.body);
  if (!body || body.length > MAX_SUPPORT_MESSAGE_LENGTH) throw new Error('Message is required and must not exceed 5000 characters');
  return body;
}
