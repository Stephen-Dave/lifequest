import { HttpError } from './errors.js';

/** Checks the request body and replaces it with the parsed result. */
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const fields = {};
      for (const issue of result.error.issues) {
        fields[issue.path.join('.') || 'form'] ??= issue.message;
      }
      throw new HttpError(400, 'Check the highlighted fields.', fields);
    }
    req.body = result.data;
    next();
  };
}
