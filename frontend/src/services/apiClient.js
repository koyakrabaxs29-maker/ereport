// File: frontend/src/services/apiClient.js | Developer ID: Oultra29
const DEFAULT_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) ||
  'http://127.0.0.1:3001';

const TOKEN_STORAGE_KEY = 'ereport_oultra29_token';
const USER_STORAGE_KEY = 'ereport_oultra29_user';

export function getStoredTokenOultra29() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredSessionOultra29(token, user) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // Abaikan jika storage diblokir browser
  }
}

export function getStoredUserOultra29() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function resolveBaseUrlOultra29(overrideBaseUrl) {
  return (overrideBaseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

export async function apiRequestOultra29(path, options = {}) {
  const {
    method = 'GET',
    body,
    query,
    token,
    baseUrl,
    headers = {},
    isMultipart = false,
  } = options;

  const rootUrl = resolveBaseUrlOultra29(baseUrl);
  const url = new URL(`${rootUrl}${path.startsWith('/') ? path : `/${path}`}`);

  if (query && typeof query === 'object') {
    Object.entries(query).forEach(([key, val]) => {
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        url.searchParams.set(key, String(val));
      }
    });
  }

  const activeToken = token || getStoredTokenOultra29();
  const finalHeaders = {
    'X-Developer-Id': 'Oultra29',
    ...headers,
  };

  if (activeToken) {
    finalHeaders.Authorization = `Bearer ${activeToken}`;
  }

  if (!isMultipart && body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  const timeoutMs = Number(options.timeoutMs ?? 5000);
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timerId =
    controller && timeoutMs > 0
      ? setTimeout(() => controller.abort(new Error('Permintaan API timeout [Oultra29].')), timeoutMs)
      : null;

  let response;
  try {
    response = await fetch(url.toString(), {
      method,
      headers: finalHeaders,
      signal: controller ? controller.signal : undefined,
      body:
        body === undefined
          ? undefined
          : isMultipart
            ? body
            : typeof body === 'string'
              ? body
              : JSON.stringify(body),
    });
  } finally {
    if (timerId !== null) clearTimeout(timerId);
  }

  const text = await response.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = { success: response.ok, message: text };
  }

  if (!response.ok || (parsed && parsed.success === false)) {
    const errMsg =
      (parsed && (parsed.message || parsed.error)) ||
      `Permintaan HTTP ${response.status} gagal.`;
    const err = new Error(errMsg);
    err.status = response.status;
    err.payload = parsed;
    throw err;
  }

  return parsed;
}
