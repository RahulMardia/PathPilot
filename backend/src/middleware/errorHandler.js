import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

function formatErrorResponse(code, message, details = []) {
  return {
    error: {
      code,
      message,
      details,
    },
  };
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res
      .status(err.statusCode)
      .json(formatErrorResponse(err.code, err.message, err.details));
  }

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res
      .status(400)
      .json(formatErrorResponse('INVALID_JSON', 'Request body contains invalid JSON'));
  }

  // Request body exceeded express.json size limit
  if (err.type === 'entity.too.large') {
    return res
      .status(413)
      .json(formatErrorResponse('PAYLOAD_TOO_LARGE', 'Request body is too large'));
  }

  // Mongoose schema validation error
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((fieldError) => ({
      field: fieldError.path,
      message: fieldError.message,
    }));

    return res
      .status(400)
      .json(formatErrorResponse('VALIDATION_ERROR', 'Validation failed', details));
  }

  // Mongoose invalid ObjectId / cast error
  if (err instanceof mongoose.Error.CastError) {
    const field = err.path === '_id' ? 'id' : err.path;
    return res
      .status(400)
      .json(
        formatErrorResponse('INVALID_ID', `Invalid value for ${field}`, [
          { field, message: `Invalid ${field} format` },
        ])
      );
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    return res
      .status(409)
      .json(
        formatErrorResponse('DUPLICATE_KEY', `A record with this ${field} already exists`, [
          { field, message: `This ${field} is already in use` },
        ])
      );
  }

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    console.error(err);
  } else {
    console.error('Unhandled server error:', err.message);
  }

  return res
    .status(500)
    .json(formatErrorResponse('INTERNAL_ERROR', 'Something went wrong on the server'));
}
