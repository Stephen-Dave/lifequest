import { promisify } from 'node:util';
import { Router } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { HttpError } from '../../middleware/errors.js';
import { requireUser } from '../../middleware/requireUser.js';
import { validateBody } from '../../middleware/validate.js';
import { isInviteOpen } from '../circle/service.js';
import { changePasswordSchema, loginSchema, registerSchema, updateUserSchema } from './schemas.js';
import { changePassword, checkLogin, getUser, registerUser, updateUser } from './service.js';

/** Starts a new session, so an ID known before sign-in cannot be reused after it. */
async function startSession(req, userId) {
  await promisify(req.session.regenerate).call(req.session);
  req.session.userId = userId;
  await promisify(req.session.save).call(req.session);
}

export function authRoutes({
  allowRegistration,
  sessionCookie,
  maxFailedAttempts = 10,
  clientIpHeader,
}) {
  const router = Router();

  // Successful requests do not count, so normal use is never blocked.
  const limitAttempts = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: maxFailedAttempts,
    skipSuccessfulRequests: true,
    // Behind several proxies, `req.ip` can be one of them. The host's own header names the visitor.
    keyGenerator: (req) => ipKeyGenerator((clientIpHeader && req.get(clientIpHeader)) || req.ip),
    standardHeaders: true,
    legacyHeaders: false,
    handler: () => {
      throw new HttpError(429, 'Too many attempts. Please wait 15 minutes and try again.');
    },
  });

  router.post('/auth/register', limitAttempts, validateBody(registerSchema), async (req, res) => {
    const { invite, ...details } = req.body;
    if (!allowRegistration && !(await isInviteOpen(invite))) {
      throw new HttpError(403, 'New accounts are turned off.');
    }
    const user = await registerUser(details);
    await startSession(req, user.id);
    res.status(201).json(user);
  });

  router.post('/auth/login', limitAttempts, validateBody(loginSchema), async (req, res) => {
    const user = await checkLogin(req.body);
    await startSession(req, user.id);
    res.json(user);
  });

  router.post('/auth/logout', async (req, res) => {
    await promisify(req.session.destroy).call(req.session);
    const { name, ...options } = sessionCookie;
    res.clearCookie(name, options).status(204).end();
  });

  router.get('/me', requireUser, async (req, res) => {
    res.json(await getUser(req.userId));
  });

  router.patch('/me', requireUser, validateBody(updateUserSchema), async (req, res) => {
    res.json(await updateUser(req.userId, req.body));
  });

  router.put(
    '/me/password',
    requireUser,
    limitAttempts,
    validateBody(changePasswordSchema),
    async (req, res) => {
      await changePassword(req.userId, req.sessionID, req.body);
      res.status(204).end();
    },
  );

  return router;
}
