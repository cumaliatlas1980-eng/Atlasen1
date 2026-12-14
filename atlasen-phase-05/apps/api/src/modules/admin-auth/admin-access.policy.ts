export interface AdminSessionFacts {
  userStatus: string;
  emailVerifiedAt: Date | null;
  hasCustomerProfile: boolean;
  adminStatus: string | null;
  mfaEnabled: boolean;
  mfaEnrolledAt: Date | null;
  mfaVerifiedAt: Date | null;
}

export const ADMIN_MFA_SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1_000;
export const ADMIN_MFA_FUTURE_CLOCK_SKEW_MS = 30 * 1_000;

export function isTrustedAdminSession(
  facts: AdminSessionFacts,
  now = new Date(),
): boolean {
  if (facts.userStatus !== 'ACTIVE' || !facts.emailVerifiedAt || facts.emailVerifiedAt > now) return false;
  if (facts.hasCustomerProfile || facts.adminStatus !== 'ACTIVE') return false;
  if (!facts.mfaEnabled || !facts.mfaEnrolledAt || facts.mfaEnrolledAt > now) return false;
  if (!facts.mfaVerifiedAt) return false;
  const age = now.getTime() - facts.mfaVerifiedAt.getTime();
  return age >= -ADMIN_MFA_FUTURE_CLOCK_SKEW_MS && age <= ADMIN_MFA_SESSION_MAX_AGE_MS;
}

export function hasAllAdminPermissions(granted: readonly string[], required: readonly string[]): boolean {
  if (required.length === 0 || required.length > 20) return false;
  const uniqueRequired = new Set(required);
  if (uniqueRequired.size !== required.length) return false;
  return required.every((permission) => granted.includes(permission));
}

export function isValidAdminPermissionIdentifier(permission: string): boolean {
  return /^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*){1,5}$/.test(permission) && permission.length <= 120;
}


const STEP_UP_ADMIN_PERMISSIONS = new Set([
  'payments.refund',
  'finance.payout',
  'roles.manage',
  'security.secrets.rotate',
  'integrations.credentials.rotate',
  'users.mfa.reset',
  'designers.applications.approve',
  'designers.submissions.review',
]);

export const ADMIN_STEP_UP_MFA_MAX_AGE_MS = 5 * 60 * 1_000;

export function requiresStepUpMfa(required: readonly string[]): boolean {
  return required.some((permission) => STEP_UP_ADMIN_PERMISSIONS.has(permission));
}

export function hasFreshStepUpMfa(mfaVerifiedAt: Date | null, now = new Date()): boolean {
  if (!mfaVerifiedAt) return false;
  const age = now.getTime() - mfaVerifiedAt.getTime();
  return age >= -ADMIN_MFA_FUTURE_CLOCK_SKEW_MS && age <= ADMIN_STEP_UP_MFA_MAX_AGE_MS;
}
