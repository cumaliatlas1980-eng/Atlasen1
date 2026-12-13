const BOOLEAN_BENEFITS = [
  'earlyAccess',
  'exclusiveCollections',
  'privateEvents',
  'prioritySupport',
  'personalStyling',
  'birthdayGift',
  'complimentaryGiftWrap',
] as const;

export type SafeMembershipBenefits = { flags: Record<(typeof BOOLEAN_BENEFITS)[number], boolean>; custom: string[] };

export function sanitizeMembershipBenefits(input: unknown): SafeMembershipBenefits {
  const flags = Object.fromEntries(BOOLEAN_BENEFITS.map((key) => [key, false])) as SafeMembershipBenefits['flags'];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { flags, custom: [] };
  const value = input as Record<string, unknown>;
  for (const key of BOOLEAN_BENEFITS) flags[key] = value[key] === true;
  const rawCustom = value.custom;
  const custom = Array.isArray(rawCustom)
    ? rawCustom.filter((entry): entry is string => typeof entry === 'string')
      .map((entry) => entry.normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim())
      .filter((entry) => entry.length > 0 && entry.length <= 120)
      .slice(0, 8)
    : [];
  return { flags, custom };
}
