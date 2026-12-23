import { HttpError } from './errors.js';

/** Returns the parsed input, or throws an error that names each field to fix. */
export function parse(schema, input) {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fields = {};
  for (const issue of result.error.issues) {
    fields[issue.path.join('.') || 'form'] ??= issue.message;
  }
  throw new HttpError(400, 'Check the highlighted fields.', fields);
}

/** Checks the request body and replaces it with the parsed result. */
export function validateBody(schema) {
  return (req, res, next) => {
    req.body = parse(schema, req.body);
    next();
  };
}

/** For `router.param('id', checkId)`: a malformed ID cannot match any record. */
export function checkId(req, res, next, id) {
  if (!/^[0-9a-f]{24}$/i.test(id)) throw new HttpError(404, 'Not found.');
  next();
}
