const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const getToken = () => localStorage.getItem('shop_token');
export const setToken = (t) => (t ? localStorage.setItem('shop_token', t) : localStorage.removeItem('shop_token'));

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && getToken()) setToken(null);
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

export const money = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
export const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}k` : String(n));
