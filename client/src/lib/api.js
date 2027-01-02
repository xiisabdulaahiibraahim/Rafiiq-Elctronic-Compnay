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

// Vercel refuses requests above 4.5 MB, so large photos are made smaller in the browser first.
const MAX_REQUEST_BYTES = 4 * 1024 * 1024;

async function shrink(file) {
  if (file.size <= MAX_REQUEST_BYTES) return file;
  const picture = await createImageBitmap(file).catch(() => null);
  if (!picture) return file; // the server explains what is wrong with it
  const scale = Math.min(1, 2000 / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
  const encode = (type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.9));
  let blob = await encode('image/webp');
  // Browsers that cannot write WebP return a PNG, which can still be too large.
  if (!blob || blob.size > MAX_REQUEST_BYTES) blob = await encode('image/jpeg');
  return new File([blob], file.name, { type: blob.type });
}

export async function uploadImage(file) {
  const body = new FormData();
  body.append('image', await shrink(file));
  return (await api('/api/admin/media', { method: 'POST', body })).url;
}
