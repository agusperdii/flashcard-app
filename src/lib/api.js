import { authClient } from './auth.js';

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

export const apiUrl = sanitizeEnvUrl(import.meta.env.VITE_API_URL);

let apiError = '';
if (apiUrl) {
  try {
    new URL(apiUrl);
  } catch (err) {
    apiError =
      err instanceof Error
        ? `Invalid VITE_API_URL: ${err.message}`
        : 'Invalid VITE_API_URL configuration.';
  }
}

export const apiInitError = apiError;
export const isApiConfigured = Boolean(apiUrl && !apiError);

let cachedToken = null;
let cachedTokenExpiresAt = 0;

export function clearApiTokenCache() {
  cachedToken = null;
  cachedTokenExpiresAt = 0;
}

async function getAccessToken(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedToken && now < cachedTokenExpiresAt) {
    return cachedToken;
  }

  if (!authClient) {
    throw new Error('Authentication client is not configured.');
  }

  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    clearApiTokenCache();
    throw new Error(error?.message || 'Unable to obtain authentication token.');
  }

  cachedToken = data.token;
  // Neon Auth JWTs expire after 15 minutes; refresh proactively after 10 minutes
  cachedTokenExpiresAt = now + 10 * 60 * 1000;
  return cachedToken;
}

async function apiRequest(path, options = {}, retried = false) {
  if (!isApiConfigured) {
    throw new Error('Database API URL (VITE_API_URL) is not configured.');
  }

  const token = await getAccessToken(retried);
  const headers = {
    Authorization: `Bearer ${token}`,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !retried) {
    clearApiTokenCache();
    return apiRequest(path, options, true);
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new Error(payload?.error || `Request failed (${response.status})`);
  }

  return payload;
}

export async function fetchAppData() {
  return apiRequest('/data', { method: 'GET' });
}

export async function createDeck({ title, category, description }) {
  const data = await apiRequest('/decks', {
    method: 'POST',
    body: JSON.stringify({ title, category, description }),
  });
  return data.deck;
}

export async function updateDeck(id, { title, category, description }) {
  const data = await apiRequest(`/decks/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify({ title, category, description }),
  });
  return data.deck;
}

export async function deleteDeck(id) {
  return apiRequest(`/decks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function createCard({ deckId, front, back, status = 'new' }) {
  const data = await apiRequest('/cards', {
    method: 'POST',
    body: JSON.stringify({ deckId, front, back, status }),
  });
  return data.card;
}

export async function updateCard(id, patch) {
  const data = await apiRequest(`/cards/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  return data.card;
}

export async function deleteCard(id) {
  return apiRequest(`/cards/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function seedSampleData() {
  return apiRequest('/seed', { method: 'POST' });
}

export async function importAppData({ mode, decks, cards }) {
  return apiRequest('/import', {
    method: 'POST',
    body: JSON.stringify({ mode, decks, cards }),
  });
}
