import { createAuthClient } from '@neon/auth';
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters';

function sanitizeEnvUrl(raw) {
  if (typeof raw !== 'string') return '';
  let value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value.replace(/\/+$/, '');
}

export const authUrl = sanitizeEnvUrl(import.meta.env.VITE_NEON_AUTH_URL);

let client = null;
let initError = '';

if (authUrl) {
  try {
    // Validate URL format before passing to SDK
    new URL(authUrl);
    client = createAuthClient(authUrl, {
      adapter: BetterAuthReactAdapter(),
    });
  } catch (err) {
    initError =
      err instanceof Error
        ? `Invalid VITE_NEON_AUTH_URL: ${err.message}`
        : 'Invalid VITE_NEON_AUTH_URL configuration.';
  }
}

export const authClient = client;
export const authInitError = initError;
export const isAuthConfigured = Boolean(authUrl && client && !initError);
