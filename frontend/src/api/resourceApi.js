import { apiRequest } from './client.js';
import { LIMITS } from '../constants/index.js';

export async function fetchResources(
  { search = '', domain = '', difficulty = '', page = LIMITS.PAGE_DEFAULT, limit = LIMITS.LIMIT_DEFAULT },
  signal
) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (domain) params.set('domain', domain);
  if (difficulty) params.set('difficulty', difficulty);
  params.set('page', String(page));
  params.set('limit', String(limit));

  return apiRequest(`/resources?${params.toString()}`, { signal });
}

export async function createResourceRequest(payload) {
  const res = await apiRequest('/resources', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function updateResourceProgress(resourceId, status) {
  const res = await apiRequest(`/resources/${resourceId}/progress`, {
    method: 'PUT',
    body: { status },
  });
  return res.data;
}
