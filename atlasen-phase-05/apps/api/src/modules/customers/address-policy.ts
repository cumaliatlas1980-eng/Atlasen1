export type AddressInputMode = 'create' | 'update';

const REQUIRED_FIELDS = ['firstName', 'lastName', 'countryCode', 'city', 'addressLine1'] as const;

export function normalizeAddressText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

/** Returns a stable validation message without exposing submitted address content. */
export function validateAddressInput(value: object, mode: AddressInputMode): string | null {
  const input = value as Readonly<Record<string, unknown>>;
  if (mode === 'create') {
    for (const field of REQUIRED_FIELDS) {
      const value = input[field];
      if (typeof value !== 'string' || normalizeAddressText(value).length === 0) return `${field} cannot be blank`;
    }
  } else {
    for (const field of REQUIRED_FIELDS) {
      const value = input[field];
      if (value !== undefined && (typeof value !== 'string' || normalizeAddressText(value).length === 0)) {
        return `${field} cannot be blank`;
      }
    }
    if (Object.keys(input).length === 0) return 'At least one address field must be provided';
  }
  return null;
}

export function normalizeCountryCode(value: string): string {
  return value.trim().toUpperCase();
}
