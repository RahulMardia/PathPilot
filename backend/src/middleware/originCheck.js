import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT']);

function hasRequestBody(req) {
  const contentLength = Number(req.headers['content-length'] || 0);
  return contentLength > 0 || Boolean(req.headers['transfer-encoding']);
}

export function originCheck(req, _res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  if (origin && origin !== env.CLIENT_ORIGIN) {
    return next(
      new AppError(403, 'INVALID_ORIGIN', 'Request origin is not allowed')
    );
  }

  if (hasRequestBody(req) && !req.is('application/json')) {
    return next(
      new AppError(
        415,
        'UNSUPPORTED_MEDIA_TYPE',
        'Request body must be sent as application/json'
      )
    );
  }

  return next();
}
