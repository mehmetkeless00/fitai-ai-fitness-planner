// Supabase's error.message is English-only; its `code` is stable, so the UI
// keys off the code. Returns a key of t.auth.errors, or 'generic'.
const CODE_TO_KEY = {
  invalid_credentials: 'invalidCredentials',
  email_not_confirmed: 'emailNotConfirmed',
  user_already_exists: 'userExists',
  email_exists: 'userExists',
  identity_already_exists: 'userExists',
  weak_password: 'weakPassword',
  email_address_invalid: 'invalidEmail',
  over_request_rate_limit: 'rateLimited',
  over_email_send_rate_limit: 'rateLimited',
  signup_disabled: 'signupDisabled',
  email_provider_disabled: 'providerDisabled',
  provider_disabled: 'providerDisabled',
};

export function authErrorKey(err) {
  if (!err) return 'generic';
  if (err.code && CODE_TO_KEY[err.code]) return CODE_TO_KEY[err.code];
  // Fetch failures surface as AuthRetryableFetchError with status 0 (offline, DNS, CORS).
  if (err.name === 'AuthRetryableFetchError' || err.status === 0 || err instanceof TypeError) return 'network';
  if (err.status === 429) return 'rateLimited';
  return 'generic';
}
