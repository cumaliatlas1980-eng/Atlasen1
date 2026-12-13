/**
 * Customer-safe shipment tracking projection.
 * Provider payload descriptions are intentionally never passed through to customers.
 */

export const CUSTOMER_SHIPMENT_EVENT_LABELS: Readonly<Record<string, string>> = {
  LABEL_CREATED: 'Gönderi etiketi oluşturuldu',
  READY_FOR_PICKUP: 'Gönderi teslim alınmaya hazır',
  PICKED_UP: 'Gönderi taşıyıcıya teslim edildi',
  ACCEPTED: 'Gönderi taşıyıcı tarafından kabul edildi',
  IN_TRANSIT: 'Gönderi transfer sürecinde',
  ARRIVED_AT_FACILITY: 'Gönderi dağıtım merkezine ulaştı',
  DEPARTED_FACILITY: 'Gönderi dağıtım merkezinden ayrıldı',
  OUT_FOR_DELIVERY: 'Gönderi dağıtıma çıktı',
  DELIVERY_ATTEMPTED: 'Teslimat denemesi yapıldı',
  DELIVERED: 'Gönderi teslim edildi',
  EXCEPTION: 'Gönderi için taşıyıcı bildirimi var',
  RETURN_TO_SENDER: 'Gönderi göndericiye geri yönlendiriliyor',
  CANCELLED: 'Gönderi iptal edildi',
};

export interface ShipmentEventRecord {
  id: string;
  eventCode: string;
  occurredAt: Date | null;
  createdAt: Date;
}

export interface CustomerShipmentEvent {
  id: string;
  eventCode: string;
  label: string;
  occurredAt: string;
}

const CONTROL_CHARACTERS = /[\u0000-\u001F\u007F-\u009F]/g;
const CONTROL_OR_WHITESPACE = /[\u0000-\u0020\u007F-\u009F]+/g;
const TRACKING_NUMBER_CHARACTERS = /^[A-Za-z0-9][A-Za-z0-9 ._-]{2,79}$/;
const HOSTNAME_PATTERN = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export function normalizeTrackingNumber(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const normalized = value.replace(CONTROL_CHARACTERS, '').trim().replace(/\s+/g, ' ');
  if (!TRACKING_NUMBER_CHARACTERS.test(normalized)) return null;
  return normalized;
}

function normalizeAllowedHost(value: string): string | null {
  const host = value.trim().toLowerCase().replace(/^\.+|\.+$/g, '');
  if (!HOSTNAME_PATTERN.test(host) || host === 'localhost') return null;
  return host;
}

/**
 * Only expose HTTPS URLs whose host is explicitly configured by the operator.
 * Empty allowlist means no external tracking links are rendered.
 */
export function sanitizeCarrierTrackingUrl(rawUrl: unknown, allowedHostsRaw: string | undefined): string | null {
  if (typeof rawUrl !== 'string' || rawUrl.length < 8 || rawUrl.length > 512) return null;
  const allowedHosts = (allowedHostsRaw ?? '')
    .split(',')
    .map(normalizeAllowedHost)
    .filter((host): host is string => host !== null);
  if (allowedHosts.length === 0) return null;

  try {
    const url = new URL(rawUrl);
    if (url.protocol !== 'https:' || url.username || url.password || url.port && url.port !== '443' || url.hash) return null;
    const hostname = url.hostname.toLowerCase().replace(/\.$/, '');
    if (!HOSTNAME_PATTERN.test(hostname)) return null;
    const allowed = allowedHosts.some((host) => hostname === host || hostname.endsWith(`.${host}`));
    if (!allowed) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function toCustomerShipmentEvent(record: ShipmentEventRecord, now = new Date()): CustomerShipmentEvent {
  const isValidDate = (value: unknown): value is Date => value instanceof Date && Number.isFinite(value.getTime());
  const safeNow = isValidDate(now) ? now : new Date(0);
  const fallbackDate = isValidDate(record.createdAt) ? record.createdAt : safeNow;
  const occurredAt = isValidDate(record.occurredAt)
    && record.occurredAt.getTime() <= safeNow.getTime() + 5 * 60 * 1_000
    ? record.occurredAt
    : fallbackDate;

  // Never return arbitrary provider codes: some carriers also emit internal or operational identifiers.
  const code = typeof record.eventCode === 'string' && Object.hasOwn(CUSTOMER_SHIPMENT_EVENT_LABELS, record.eventCode)
    ? record.eventCode
    : 'UPDATE';
  return {
    id: record.id,
    eventCode: code,
    label: CUSTOMER_SHIPMENT_EVENT_LABELS[code] ?? 'Gönderi bilgisi güncellendi',
    occurredAt: occurredAt.toISOString(),
  };
}

export function normalizeCarrierDisplayName(value: unknown): string {
  if (typeof value !== 'string') return 'Taşıyıcı';
  const normalized = value.normalize('NFC').replace(CONTROL_OR_WHITESPACE, ' ').trim();
  if (!normalized || normalized.length > 80) return 'Taşıyıcı';
  return normalized;
}
