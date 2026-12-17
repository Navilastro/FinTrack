import { request } from './request.js';

export function loginUser(email, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function registerUser(fullName, email, password) {
  return request('/api/auth/register', {
    method: 'POST',
    body: { full_name: fullName, email, password },
  });
}

export function fetchCurrentUser() {
  return request('/api/me');
}
