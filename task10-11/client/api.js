const API_URL = 'http://localhost:3001';

async function request(url, options = {}) {
  const res = await fetch(API_URL + url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Ошибка ${res.status}`);
  return data;
}

export const getCategories = () => request('/categories');

export const addCategory = (body) =>
  request('/categories', { method: 'POST', body: JSON.stringify(body) });

export const getTransactions = (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.category_id) params.set('category_id', filters.category_id);
  if (filters.type) params.set('type', filters.type);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  const qs = params.toString();
  return request('/transactions' + (qs ? '?' + qs : ''));
};

export const addTransaction = (body) =>
  request('/transactions', { method: 'POST', body: JSON.stringify(body) });

export const editTransaction = (id, body) =>
  request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(body) });

export const removeTransaction = (id) =>
  request(`/transactions/${id}`, { method: 'DELETE' });