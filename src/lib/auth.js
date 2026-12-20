import { createAuthClient } from '@neon/auth';
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters';

const rawAuthUrl = import.meta.env.VITE_NEON_AUTH_URL;
export const authUrl = typeof rawAuthUrl === 'string' ? rawAuthUrl.trim() : '';
export const isAuthConfigured = Boolean(authUrl);

export const authClient = isAuthConfigured
  ? createAuthClient(authUrl, {
      adapter: BetterAuthReactAdapter(),
    })
  : null;
