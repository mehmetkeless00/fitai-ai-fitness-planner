import { describe, it, expect } from 'vitest';
import { translations } from '@fitflow/core';
import { authErrorKey } from '../utils/authErrors.js';

describe('authErrorKey', () => {
  it.each([
    ['invalid_credentials', 'invalidCredentials'],
    ['email_not_confirmed', 'emailNotConfirmed'],
    ['user_already_exists', 'userExists'],
    ['email_exists', 'userExists'],
    ['weak_password', 'weakPassword'],
    ['email_address_invalid', 'invalidEmail'],
    ['over_request_rate_limit', 'rateLimited'],
    ['over_email_send_rate_limit', 'rateLimited'],
    ['signup_disabled', 'signupDisabled'],
  ])('maps Supabase code %s → %s', (code, key) => {
    expect(authErrorKey({ code, status: 400, message: 'English text' })).toBe(key);
  });

  it('treats fetch failures as network errors', () => {
    expect(authErrorKey({ name: 'AuthRetryableFetchError', status: 0 })).toBe('network');
    expect(authErrorKey(new TypeError('Failed to fetch'))).toBe('network');
  });

  it('maps a bare 429 to rateLimited', () => {
    expect(authErrorKey({ status: 429 })).toBe('rateLimited');
  });

  it('falls back to generic for unknown or missing errors', () => {
    expect(authErrorKey({ code: 'something_new', status: 500 })).toBe('generic');
    expect(authErrorKey(null)).toBe('generic');
  });

  it('every key it can return has EN and TR text', () => {
    const keys = ['invalidCredentials', 'emailNotConfirmed', 'userExists', 'weakPassword', 'invalidEmail',
      'rateLimited', 'signupDisabled', 'providerDisabled', 'network', 'generic'];
    for (const lang of ['en', 'tr']) {
      for (const k of keys) expect(translations[lang].auth.errors[k], `${lang}.${k}`).toBeTruthy();
    }
  });
});
