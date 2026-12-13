export const RETURN_REASON_CODES = [
  'WRONG_SIZE',
  'QUALITY_ISSUE',
  'DAMAGED_ITEM',
  'INCORRECT_ITEM',
  'COLOR_DIFFERENT',
  'MATERIAL_EXPECTATION',
  'DESCRIPTION_MISMATCH',
  'CHANGED_MIND',
  'OTHER',
] as const;

export type ReturnReasonCode = (typeof RETURN_REASON_CODES)[number];

export interface ReturnLineInput {
  orderItemId: string;
  quantity: number;
}

export function normalizeReturnNote(note: string | undefined): string | null {
  if (note === undefined) return null;
  const normalized = note.normalize('NFC').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
  if (normalized.length > 1_000) throw new Error('Return note exceeds the maximum length');
  return normalized || null;
}

export function validateReturnLines(lines: unknown): lines is ReturnLineInput[] {
  if (!Array.isArray(lines) || lines.length < 1 || lines.length > 20) return false;
  const seen = new Set<string>();
  return lines.every((line) => {
    if (!line || typeof line !== 'object' || Array.isArray(line)) return false;
    const item = line as Record<string, unknown>;
    if (typeof item.orderItemId !== 'string'
      || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(item.orderItemId)
      || !Number.isSafeInteger(item.quantity) || Number(item.quantity) < 1 || Number(item.quantity) > 10
      || seen.has(item.orderItemId)) return false;
    seen.add(item.orderItemId);
    return true;
  });
}

/** Caps shipment evidence at the ordered line quantity; invalid counters fail closed. */
export function capDeliveredQuantity(orderQuantity: number, deliveredQuantity: number): number {
  if (!Number.isSafeInteger(orderQuantity) || orderQuantity < 1
    || !Number.isSafeInteger(deliveredQuantity) || deliveredQuantity < 0) return 0;
  return Math.min(orderQuantity, deliveredQuantity);
}

export function canReturnQuantity(deliveredQuantity: number, alreadyRequested: number, requested: number): boolean {
  return Number.isSafeInteger(deliveredQuantity) && deliveredQuantity >= 1
    && Number.isSafeInteger(alreadyRequested) && alreadyRequested >= 0
    && Number.isSafeInteger(requested) && requested >= 1
    && alreadyRequested + requested <= deliveredQuantity;
}

export interface ShipmentAllocationLine { orderItemId: string; quantity: number }

/** Pure preflight only; the PostgreSQL trigger remains the concurrency-safe source of truth. */
export function validateShipmentAllocations(
  orderQuantities: ReadonlyMap<string, number>,
  alreadyAllocated: ReadonlyMap<string, number>,
  requestedLines: unknown,
): requestedLines is ShipmentAllocationLine[] {
  if (!Array.isArray(requestedLines) || requestedLines.length < 1 || requestedLines.length > 100) return false;
  const seen = new Set<string>();
  const totals = new Map<string, number>();
  for (const candidate of requestedLines) {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return false;
    const line = candidate as Record<string, unknown>;
    const id = line.orderItemId;
    const quantity = line.quantity;
    if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
      || !Number.isSafeInteger(quantity) || Number(quantity) < 1 || seen.has(id)) return false;
    const ordered = orderQuantities.get(id);
    const allocated = alreadyAllocated.get(id) ?? 0;
    if (!Number.isSafeInteger(ordered) || Number(ordered) < 1 || !Number.isSafeInteger(allocated) || allocated < 0) return false;
    const total = (totals.get(id) ?? 0) + Number(quantity);
    if (!Number.isSafeInteger(total) || allocated + total > Number(ordered)) return false;
    totals.set(id, total);
    seen.add(id);
  }
  return true;
}


export const RETURN_WORKFLOW_STATUSES = ['REQUESTED', 'APPROVED', 'REJECTED', 'LABEL_CREATED', 'IN_TRANSIT', 'RECEIVED', 'INSPECTED', 'REFUNDED', 'CLOSED'] as const;
export type ReturnWorkflowStatus = (typeof RETURN_WORKFLOW_STATUSES)[number];

export interface AdminReturnQueueQuery { status?: ReturnWorkflowStatus; page: number; pageSize: number }

/** Strict bounded parsing for the read-only administrator queue. */
export function parseAdminReturnQueueQuery(input: { status?: unknown; page?: unknown; pageSize?: unknown }): AdminReturnQueueQuery | null {
  const parseBoundedInteger = (value: unknown, fallback: number, maximum: number): number | null => {
    if (value === undefined || value === null || value === '') return fallback;
    if (typeof value !== 'string' || !/^[1-9][0-9]{0,5}$/.test(value)) return null;
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) && parsed >= 1 && parsed <= maximum ? parsed : null;
  };
  const page = parseBoundedInteger(input.page, 1, 10_000);
  const pageSize = parseBoundedInteger(input.pageSize, 20, 50);
  if (page === null || pageSize === null) return null;
  if (input.status !== undefined && input.status !== null && input.status !== ''
    && (typeof input.status !== 'string' || !RETURN_WORKFLOW_STATUSES.includes(input.status as ReturnWorkflowStatus))) return null;
  return { ...(input.status ? { status: input.status as ReturnWorkflowStatus } : {}), page, pageSize };
}

export interface ReturnTransitionEvidence {
  eligibilityReviewed?: boolean;
  decisionReasonCode?: string;
  policySnapshotId?: string;
  carrierLabelReference?: string;
  carrierTrackingReference?: string;
  providerRefundConfirmed?: boolean;
  dispositionCode?: string;
}

const RETURN_TRANSITIONS: Readonly<Record<ReturnWorkflowStatus, readonly ReturnWorkflowStatus[]>> = {
  REQUESTED: ['APPROVED', 'REJECTED'],
  APPROVED: ['LABEL_CREATED', 'RECEIVED'],
  REJECTED: [],
  LABEL_CREATED: ['IN_TRANSIT', 'RECEIVED'],
  IN_TRANSIT: ['RECEIVED'],
  RECEIVED: ['INSPECTED'],
  INSPECTED: ['REFUNDED', 'REJECTED', 'CLOSED'],
  REFUNDED: ['CLOSED'],
  CLOSED: [],
};

/** Prevents UI-only or premature refund status changes. Not yet wired to an admin transition endpoint. */
export function canTransitionReturnStatus(from: ReturnWorkflowStatus, to: ReturnWorkflowStatus, evidence: ReturnTransitionEvidence = {}): boolean {
  if (!RETURN_TRANSITIONS[from]?.includes(to)) return false;
  if (to === 'APPROVED' || to === 'REJECTED') {
    return evidence.eligibilityReviewed === true && typeof evidence.policySnapshotId === 'string'
      && evidence.policySnapshotId.trim().length >= 8 && typeof evidence.decisionReasonCode === 'string'
      && evidence.decisionReasonCode.trim().length > 0;
  }
  if (to === 'LABEL_CREATED') return typeof evidence.carrierLabelReference === 'string' && evidence.carrierLabelReference.trim().length >= 3;
  if (to === 'IN_TRANSIT') return typeof evidence.carrierTrackingReference === 'string' && evidence.carrierTrackingReference.trim().length >= 3;
  if (to === 'REFUNDED') return evidence.providerRefundConfirmed === true;
  if (to === 'CLOSED') return typeof evidence.dispositionCode === 'string' && ['RESTOCKED', 'QUARANTINED', 'REPAIRED', 'DISPOSED', 'EXCHANGE_FULFILLED', 'STORE_CREDIT_ISSUED', 'CUSTOMER_WITHDREW', 'NO_RETURN_REQUIRED'].includes(evidence.dispositionCode.trim());
  return true;
}


export const RETURN_RESOLUTION_PREFERENCES = ['EXCHANGE', 'STORE_CREDIT', 'REFUND'] as const;
export type ReturnResolutionPreference = (typeof RETURN_RESOLUTION_PREFERENCES)[number];

export const RETURN_ITEM_CONDITIONS = ['UNOPENED', 'UNUSED_TAGS_ATTACHED', 'TRIED_ON', 'USED', 'DAMAGED_ON_ARRIVAL', 'PACKAGING_DAMAGED'] as const;
export type ReturnItemCondition = (typeof RETURN_ITEM_CONDITIONS)[number];

export const RETURN_REASON_HELP: Record<ReturnReasonCode, { title: string; guidance: string; followUp: string }> = {
  WRONG_SIZE: { title: 'Beden veya kalıp uygun değil', guidance: 'Ürünün etiket bedenini ve varsa ürün ölçülerini kontrol et. Beden seçimi, ürüne göre değişebilir.', followUp: 'Değişim seçeneğini tercih ederek uygun beden bulunmasını isteyebilirsin.' },
  QUALITY_ISSUE: { title: 'Kalite veya işçilik sorunu', guidance: 'Sorunu, mümkünse ürünün ilgili bölgesini tarif ederek açıkla.', followUp: 'Ürün inceleme ekibi talebi değerlendirecektir.' },
  DAMAGED_ITEM: { title: 'Ürün hasarlı geldi', guidance: 'Hasarın bulunduğu bölümü ve ambalajın durumunu açıklaman incelemeyi kolaylaştırır.', followUp: 'Ürün ve taşıma kaynaklı hasar ayrımı operasyon ekibince incelenir.' },
  INCORRECT_ITEM: { title: 'Yanlış ürün veya varyant', guidance: 'Siparişindeki ürün ile teslim aldığın ürün arasındaki farkı belirt.', followUp: 'Sipariş satırı ve ürün etiketi karşılaştırılır.' },
  COLOR_DIFFERENT: { title: 'Renk beklentimden farklı', guidance: 'Ekran, ışık ve üretim partisi renk algısını etkileyebilir; ürünün hangi açıdan farklı olduğunu tarif et.', followUp: 'Ürün sayfasındaki renk ve görsel bilgileri de kalite ekibine iletilir.' },
  MATERIAL_EXPECTATION: { title: 'Materyal / doku beklentimden farklı', guidance: 'Beklediğin dokuyu ve teslim aldığın ürünün hissini kısaca karşılaştır.', followUp: 'Materyal bileşimi ve ürün açıklaması birlikte kontrol edilir.' },
  DESCRIPTION_MISMATCH: { title: 'Ürün açıklamasıyla uyuşmuyor', guidance: 'Hangi ürün özelliğinin açıklamadan farklı olduğunu belirt.', followUp: 'Ürün sayfası içeriği ve sipariş anındaki kayıt incelenir.' },
  CHANGED_MIND: { title: 'Fikrimi değiştirdim', guidance: 'Ek açıklama zorunlu değildir. Ürün ve pazar bazlı iade koşulları geçerlidir.', followUp: 'Mevzuattan doğan hakların saklıdır.' },
  OTHER: { title: 'Diğer', guidance: 'Talebini anlamamıza yardımcı olacak kısa ve somut bir açıklama yaz.', followUp: 'Destek ekibi gerekirse seninle iletişime geçebilir.' },
};

export function isReturnResolutionPreference(value: unknown): value is ReturnResolutionPreference {
  return typeof value === 'string' && RETURN_RESOLUTION_PREFERENCES.includes(value as ReturnResolutionPreference);
}

export function isReturnItemCondition(value: unknown): value is ReturnItemCondition {
  return typeof value === 'string' && RETURN_ITEM_CONDITIONS.includes(value as ReturnItemCondition);
}

export function normalizeReturnItemNote(note: string | undefined): string | null {
  if (note === undefined) return null;
  const normalized = note.normalize('NFC').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
  if (normalized.length > 500) throw new Error('Return item note exceeds the maximum length');
  return normalized || null;
}

/**
 * Return requests are deliberately never auto-approved by this helper. Statutory rights,
 * market rules, product exclusions and order-time terms must be resolved by a reviewed policy.
 */
export function assessReturnRequestReadiness(input: {
  orderDelivered: boolean;
  hasSelectedItems: boolean;
  hasValidReason: boolean;
  hasReturnWindowPolicy: boolean;
  hasPolicySnapshot: boolean;
}): { readyForOperationsReview: boolean; requiresManualEligibilityReview: true; issues: string[] } {
  const issues: string[] = [];
  if (!input.orderDelivered) issues.push('ORDER_NOT_DELIVERED');
  if (!input.hasSelectedItems) issues.push('NO_ITEMS_SELECTED');
  if (!input.hasValidReason) issues.push('RETURN_REASON_REQUIRED');
  if (!input.hasReturnWindowPolicy || !input.hasPolicySnapshot) issues.push('MARKET_POLICY_REVIEW_REQUIRED');
  return { readyForOperationsReview: issues.length === 0, requiresManualEligibilityReview: true, issues };
}


export function isValidReturnIdempotencyKey(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9._:-]{16,120}$/.test(value);
}
