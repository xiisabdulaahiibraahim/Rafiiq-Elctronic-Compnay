import { toSomali } from './messages.js';

let csrfToken = '';
let onSessionEnd = () => {};

export const setCsrfToken = (token) => {
  csrfToken = token || '';
};
export const setSessionEndHandler = (handler) => {
  onSessionEnd = handler;
};

/** Calls the API and returns the JSON, or throws an Error with a message fit to show. */
export async function api(path, { method = 'GET', body } = {}) {
  const isDashboard = path.startsWith('/api/admin') || path === '/api/auth/password';
  const translate = (message) => (isDashboard ? toSomali(message) : message);
  const isForm = body instanceof FormData;
  const headers = {};
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  if (method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken;

  let res;
  try {
    res = await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error(translate('No connection to the server. Check your internet and try again.'));
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && data?.code === 'UNAUTHORIZED') onSessionEnd();
    const error = new Error(translate(data?.error || 'Something went wrong. Please try again.'));
    error.code = data?.code;
    error.details = data?.details?.map((d) => ({ ...d, message: translate(d.message) }));
    throw error;
  }
  return data;
}

export async function uploadImage(file) {
  const body = new FormData();
  body.append('image', file);
  return (await api('/api/admin/media', { method: 'POST', body })).url;
}
