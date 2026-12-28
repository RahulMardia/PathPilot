import { AUTH_COOKIE_NAME } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';
import { verifyAuthToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

export async function requireAuth(req, _res, next) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    return next(
      new AppError(401, 'UNAUTHORIZED', 'Authentication required. Please log in.')
    );
  }

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(
        new AppError(401, 'TOKEN_EXPIRED', 'Your session has expired. Please log in again.')
      );
    }
    return next(
      new AppError(401, 'INVALID_TOKEN', 'Invalid session. Please log in again.')
    );
  }

  if (!payload?.sub) {
    return next(
      new AppError(401, 'INVALID_TOKEN', 'Invalid session. Please log in again.')
    );
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return next(
      new AppError(401, 'UNAUTHORIZED', 'Account no longer exists. Please log in again.')
    );
  }

  req.user = user;
  req.userId = String(user._id);
  return next();
}
