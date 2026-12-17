import { request } from './request.js';

export function fetchPortfolioAssets(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.type && params.type !== 'all') {
    searchParams.set('type', params.type);
  }
  if (params.search && params.search.trim()) {
    searchParams.set('search', params.search.trim());
  }
  const query = searchParams.toString();
  return request(query ? `/api/assets?${query}` : '/api/assets');
}

export function createPortfolioAsset(payload) {
  return request('/api/assets', {
    method: 'POST',
    body: payload,
  });
}

export function updatePortfolioAsset(id, payload) {
  return request(`/api/assets/${id}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deletePortfolioAsset(id) {
  return request(`/api/assets/${id}`, {
    method: 'DELETE',
  });
}
