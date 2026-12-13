import { BadRequestException, Injectable } from '@nestjs/common';
import { AtlasenDatabase } from '@atlasen/database';
import {
  changedConsentRecords,
  emptyConsentState,
  toConsentState,
  validateConsentPreferences,
  type ConsentPreferences,
} from './consent.policy';

const CONSENT_POLICY_VERSION = 'draft-2026-12-12-v1';
const CONSENT_SOURCE = 'STOREFRONT_COOKIE_PREFERENCES';

@Injectable()
export class ConsentService {
  constructor(private readonly database: AtlasenDatabase) {}

  private async readLatest(subjectId: string) {
    const records = await this.database.consentRecord.findMany({
      where: { subjectId, purpose: { in: ['ANALYTICS', 'PERSONALIZATION', 'MARKETING'] } },
      orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
      select: { purpose: true, action: true },
    });
    return toConsentState(records);
  }

  async get(subjectId: string) {
    const preferences = await this.readLatest(subjectId);
    return { ...preferences, policyVersion: CONSENT_POLICY_VERSION, essential: true };
  }

  async update(subjectId: string, input: ConsentPreferences) {
    if (!validateConsentPreferences(input)) throw new BadRequestException('Consent preferences are invalid');

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await this.database.$transaction(async (tx) => {
          const records = await tx.consentRecord.findMany({
            where: { subjectId, purpose: { in: ['ANALYTICS', 'PERSONALIZATION', 'MARKETING'] } },
            orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
            select: { purpose: true, action: true },
          });
          const current = records.length ? toConsentState(records) : emptyConsentState();
          const changes = changedConsentRecords(current, input);
          if (changes.length > 0) {
            await tx.consentRecord.createMany({
              data: changes.map((change) => ({
                subjectId,
                purpose: change.purpose,
                action: change.action,
                policyVersion: CONSENT_POLICY_VERSION,
                source: CONSENT_SOURCE,
                ipHash: null,
              })),
            });
          }
          return { ...input, hasDecision: true, policyVersion: CONSENT_POLICY_VERSION, essential: true };
        }, { isolationLevel: 'Serializable', maxWait: 5_000, timeout: 10_000 });
      } catch (error) {
        const code = error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
        if (code !== 'P2034' || attempt === 2) throw error;
      }
    }
    throw new Error('Consent update retry limit reached');
  }
}
