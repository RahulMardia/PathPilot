import { AppError } from '../utils/AppError.js';

function formatZodIssues(issues) {
  const details = [];

  for (const issue of issues) {
    if (issue.code === 'unrecognized_keys' && Array.isArray(issue.keys)) {
      for (const key of issue.keys) {
        details.push({
          field: key,
          message: `Unknown field "${key}" is not allowed`,
        });
      }
      continue;
    }

    details.push({
      field: issue.path.length > 0 ? issue.path.join('.') : 'request',
      message: issue.message,
    });
  }

  return details;
}

export function validate(schemas) {
  return (req, _res, next) => {
    // Store parsed values on req.validated because Express 5 makes req.query read-only.
    req.validated = req.validated || {};

    for (const part of ['params', 'query', 'body']) {
      const schema = schemas[part];
      if (!schema) continue;

      const input = req[part] === undefined ? {} : req[part];
      const result = schema.safeParse(input);

      if (!result.success) {
        return next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Validation failed',
            formatZodIssues(result.error.issues)
          )
        );
      }

      req.validated[part] = result.data;
    }

    return next();
  };
}
