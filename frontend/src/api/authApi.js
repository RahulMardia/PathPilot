import { apiRequest } from './client.js';

export async function registerRequest({ name, email, password }) {
  const res = await apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password },
    skipAuthRedirect: true,
  });
  return res.data;
}

export async function loginRequest({ email, password }) {
  const res = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    skipAuthRedirect: true,
  });
  return res.data;
}

export async function logoutRequest() {
  await apiRequest('/auth/logout', {
    method: 'POST',
    skipAuthRedirect: true,
  });
}

export async function fetchCurrentUser(signal) {
  const res = await apiRequest('/auth/me', {
    signal,
    skipAuthRedirect: true,
  });
  return res.data;
}
