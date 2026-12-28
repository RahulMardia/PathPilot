let unauthorizedHandler = null;
let activeRequestCount = 0;
const loadingListeners = new Set();

function notifyLoadingListeners() {
  for (const listener of loadingListeners) {
    listener();
  }
}

function beginRequest() {
  activeRequestCount += 1;
  notifyLoadingListeners();
}

function endRequest() {
  activeRequestCount = Math.max(0, activeRequestCount - 1);
  notifyLoadingListeners();
}

export function subscribeToLoading(listener) {
  loadingListeners.add(listener);
  return () => loadingListeners.delete(listener);
}

export function getActiveRequestCount() {
  return activeRequestCount;
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export class ApiError extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, signal, skipAuthRedirect = false } = options;

  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  beginRequest();
  try {
    let response;
    try {
      response = await fetch(`/api${path}`, {
        method,
        headers,
        credentials: 'include',
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal,
      });
    } catch (err) {
      if (err.name === 'AbortError') {
        throw err;
      }
      throw new ApiError(
        0,
        'NETWORK_ERROR',
        'Could not reach the server. Please check that the backend is running and try again.'
      );
    }

    if (response.status === 204) {
      return null;
    }

    let payload = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      const apiErr = payload?.error;
      const error = new ApiError(
        response.status,
        apiErr?.code || 'REQUEST_FAILED',
        apiErr?.message || `Request failed with status ${response.status}`,
        Array.isArray(apiErr?.details) ? apiErr.details : []
      );

      if (response.status === 401 && !skipAuthRedirect && unauthorizedHandler) {
        unauthorizedHandler(error);
      }

      throw error;
    }

    return payload;
  } finally {
    endRequest();
  }
}
