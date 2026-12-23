import { HttpError } from './errors.js';

/** Allows only signed-in requests and provides `req.userId` to the routes after it. */
export function requireUser(req, res, next) {
  if (!req.session.userId) throw new HttpError(401, 'Please log in.');
  req.userId = req.session.userId;
  next();
}
