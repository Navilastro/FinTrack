import { request } from './request.js';

export function fetchMarketData() {
  return request('/api/market');
}

export function fetchNewsData() {
  return request('/api/news');
}
