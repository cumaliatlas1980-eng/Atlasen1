import { Injectable, ServiceUnavailableException } from '@nestjs/common';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character);
}

@Injectable()
export class AuthEmailService {
  isConfigured(): boolean {
    const provider = (process.env.EMAIL_PROVIDER ?? 'disabled').trim().toLowerCase();
    const apiKey = process.env.EMAIL_API_KEY ?? '';
    const from = process.env.EMAIL_FROM_ADDRESS ?? '';
    const baseUrl = process.env.STOREFRONT_URL ?? process.env.PUBLIC_STOREFRONT_URL ?? '';
    if (provider !== 'resend' || !/^re_[A-Za-z0-9_-]{12,}$/.test(apiKey) || !from.trim() || from.length > 320) {
      return false;
    }
    try {
      const url = new URL(baseUrl);
      if (url.username || url.password || url.search || url.hash) return false;
      if (process.env.NODE_ENV === 'production' && url.protocol !== 'https:') return false;
      return ['http:', 'https:'].includes(url.protocol);
    } catch {
      return false;
    }
  }

  async sendVerification(email: string, firstName: string, token: string, tokenHash: string): Promise<void> {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException('Customer email verification is not configured');
    }
    const baseUrl = process.env.STOREFRONT_URL ?? process.env.PUBLIC_STOREFRONT_URL ?? '';
    const verificationUrl = new URL('/account/verify-email', baseUrl);
    verificationUrl.hash = token;
    const safeName = escapeHtml(firstName.trim() || 'Merhaba');
    const plainName = firstName.trim() || 'Merhaba';
    const url = verificationUrl.toString();

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: 'Bearer ' + process.env.EMAIL_API_KEY,
        'content-type': 'application/json',
        'idempotency-key': 'atlasen-email-verification-' + tokenHash,
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM_ADDRESS,
        to: [email],
        subject: 'ATLASEN e-posta adresini doğrula',
        text: plainName + ', ATLASEN müşteri hesabını etkinleştirmek için bu bağlantıyı 30 dakika içinde aç: ' + url + ' Bağlantıyı sen istemediysen bu e-postayı yok say.',
        html: '<!doctype html><html lang="tr"><body style="margin:0;background:#efeee9;color:#22231f;font-family:Arial,sans-serif"><main style="max-width:560px;margin:36px auto;padding:36px 28px;background:#f8f7f2"><p style="font-size:11px;letter-spacing:4px">ATLASEN</p><h1 style="font-weight:400;font-family:Georgia,serif">E-posta adresini doğrula.</h1><p>' + safeName + ', ATLASEN müşteri hesabını etkinleştirmek için e-posta adresini doğrula.</p><p style="margin:28px 0"><a href="' + url + '" style="display:inline-block;padding:15px 22px;background:#22231f;color:#f8f7f2;text-decoration:none">E-posta adresimi doğrula</a></p><p style="font-size:12px;color:#6b685f">Bu bağlantı 30 dakika geçerlidir. Bu isteği sen başlatmadıysan e-postayı yok sayabilirsin.</p><p style="font-size:11px;color:#8a867d">ATLASEN · Independent by design</p></main></body></html>',
        tags: [{ name: 'category', value: 'account-verification' }],
      }),
      signal: AbortSignal.timeout(10_000),
    }).catch(() => null);

    if (!response?.ok) {
      throw new ServiceUnavailableException('Verification email could not be delivered');
    }
  }

  async sendPasswordReset(email: string, firstName: string, token: string, tokenHash: string): Promise<void> {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException('Customer email verification is not configured');
    }
    const baseUrl = process.env.STOREFRONT_URL ?? process.env.PUBLIC_STOREFRONT_URL ?? '';
    const resetUrl = new URL('/account/reset-password', baseUrl);
    resetUrl.hash = token;
    const safeName = escapeHtml(firstName.trim() || 'Merhaba');
    const plainName = firstName.trim() || 'Merhaba';
    const url = resetUrl.toString();

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: 'Bearer ' + process.env.EMAIL_API_KEY,
        'content-type': 'application/json',
        'idempotency-key': 'atlasen-password-reset-' + tokenHash,
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM_ADDRESS,
        to: [email],
        subject: 'ATLASEN şifre sıfırlama bağlantısı',
        text: plainName + ', ATLASEN hesabının şifresini değiştirmek için bu bağlantıyı 30 dakika içinde aç: ' + url + ' Bu isteği sen başlatmadıysan e-postayı yok say; mevcut şifren değişmez.',
        html: '<!doctype html><html lang="tr"><body style="margin:0;background:#efeee9;color:#22231f;font-family:Arial,sans-serif"><main style="max-width:560px;margin:36px auto;padding:36px 28px;background:#f8f7f2"><p style="font-size:11px;letter-spacing:4px">ATLASEN</p><h1 style="font-weight:400;font-family:Georgia,serif">Şifreni yenile.</h1><p>' + safeName + ', ATLASEN hesabın için yeni bir şifre belirlemek üzere aşağıdaki bağlantıyı kullan.</p><p style="margin:28px 0"><a href="' + url + '" style="display:inline-block;padding:15px 22px;background:#22231f;color:#f8f7f2;text-decoration:none">Şifremi yenile</a></p><p style="font-size:12px;color:#6b685f">Bağlantı 30 dakika geçerlidir. Bu isteği sen başlatmadıysan e-postayı yok say; mevcut şifren değişmez.</p><p style="font-size:11px;color:#8a867d">ATLASEN · Independent by design</p></main></body></html>',
        tags: [{ name: 'category', value: 'password-reset' }],
      }),
      signal: AbortSignal.timeout(10_000),
    }).catch(() => null);

    if (!response?.ok) {
      throw new ServiceUnavailableException('Password reset email could not be delivered');
    }
  }

}
