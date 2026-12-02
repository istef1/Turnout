// Clientul API: un singur loc care face cererile fetch, adaugă token-ul JWT și tratează erorile.
const TOKEN_KEY = 'turnout.token';
const USER_KEY = 'turnout.user';

export const session = {
  get token() {
    return localStorage.getItem(TOKEN_KEY);
  },
  get user() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  },
  save(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error || body?.mesaj || 'A apărut o eroare. Încearcă din nou.');
    this.status = status;
    this.erori = body?.erori || {};
  }
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

async function request(method, url, body, { raw = false } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (session.token) headers.Authorization = `Bearer ${session.token}`;

  let res;
  try {
    res = await fetch(`/api${url}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, { mesaj: 'Serverul nu răspunde. Verifică dacă API-ul este pornit.' });
  }

  if (res.status === 204) return null;
  if (raw && res.ok) return res;
  const data = await res.json().catch(() => null);
  // Token lipsă sau expirat: backendul răspunde cu 401 sau cu 403 „Token invalid sau expirat”.
  const tokenProblem = res.status === 401 || (res.status === 403 && /token/i.test(data?.error || ''));
  if (tokenProblem && session.token && !url.startsWith('/auth/')) {
    session.clear();
    onUnauthorized();
  }
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

export const api = {
  get: (url, opts) => request('GET', url, undefined, opts),
  post: (url, body) => request('POST', url, body ?? {}),
  put: (url, body) => request('PUT', url, body),
  patch: (url, body) => request('PATCH', url, body),
  del: (url) => request('DELETE', url),
};

// Descarcă un fișier (CSV, JSON) primit de la API.
export async function download(url, filename) {
  const res = await request('GET', url, undefined, { raw: true });
  const blob = await res.blob();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
