import { apiRequest } from './client.js';

export async function fetchProgressSummary(signal) {
  const res = await apiRequest('/progress/summary', { signal });
  return res.data;
}
