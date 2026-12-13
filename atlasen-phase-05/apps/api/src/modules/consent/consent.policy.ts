export const OPTIONAL_CONSENT_PURPOSES = ['ANALYTICS', 'PERSONALIZATION', 'MARKETING'] as const;
export type OptionalConsentPurpose = (typeof OPTIONAL_CONSENT_PURPOSES)[number];

export interface ConsentPreferences {
  analytics: boolean;
  personalization: boolean;
  marketing: boolean;
}

export type ConsentState = ConsentPreferences & { hasDecision: boolean };

export function validateConsentPreferences(value: unknown): value is ConsentPreferences {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const input = value as Record<string, unknown>;
  const allowed = ['analytics', 'personalization', 'marketing'];
  if (Object.keys(input).length !== allowed.length || Object.keys(input).some((key) => !allowed.includes(key))) return false;
  return allowed.every((key) => typeof input[key] === 'boolean');
}

export function emptyConsentState(): ConsentState {
  return { analytics: false, personalization: false, marketing: false, hasDecision: false };
}

export function toConsentState(records: readonly { purpose: string; action: string }[]): ConsentState {
  const state = emptyConsentState();
  const visited = new Set<string>();
  for (const record of records) {
    if (visited.has(record.purpose)) continue;
    visited.add(record.purpose);
    if (record.purpose === 'ANALYTICS') state.analytics = record.action === 'GRANTED';
    if (record.purpose === 'PERSONALIZATION') state.personalization = record.action === 'GRANTED';
    if (record.purpose === 'MARKETING') state.marketing = record.action === 'GRANTED';
  }
  state.hasDecision = visited.size > 0;
  return state;
}

export function changedConsentRecords(
  current: ConsentState,
  requested: ConsentPreferences,
): Array<{ purpose: OptionalConsentPurpose; action: 'GRANTED' | 'DENIED' | 'WITHDRAWN' }> {
  const entries: Array<[keyof ConsentPreferences, OptionalConsentPurpose]> = [
    ['analytics', 'ANALYTICS'],
    ['personalization', 'PERSONALIZATION'],
    ['marketing', 'MARKETING'],
  ];
  return entries.flatMap(([key, purpose]) => {
    const wasGranted = current[key];
    const isGranted = requested[key];
    return current.hasDecision && wasGranted === isGranted
      ? []
      : [{ purpose, action: isGranted ? 'GRANTED' as const : current.hasDecision ? 'WITHDRAWN' as const : 'DENIED' as const }];
  });
}
