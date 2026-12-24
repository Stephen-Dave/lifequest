import express, { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { HttpError } from '../../middleware/errors.js';
import { checkId, parse, validateBody } from '../../middleware/validate.js';
import { messageSchema, messagesSchema, seenSchema, shareSchema, todaySchema } from './schemas.js';
import * as circle from './service.js';

/** Friends, what each shares with the other, and their chat. */
export function circleRoutes() {
  const router = Router();
  router.param('id', checkId);
  router.param('messageId', checkId);

  // Pictures take up space, so there is a limit on how fast one person can add them.
  const limitPictures = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 60,
    keyGenerator: (req) => String(req.userId),
    legacyHeaders: false,
    handler: () => {
      throw new HttpError(429, 'That is a lot of pictures. Please try again in an hour.');
    },
  });
  const readPicture = express.raw({ type: 'image/jpeg', limit: '2mb' });

  router.get('/', async (req, res) => {
    res.json(await circle.getCircle(req.userId));
  });

  router.post('/invites', async (req, res) => {
    res.status(201).json(await circle.createInvite(req.userId));
  });
  router.delete('/invites', async (req, res) => {
    await circle.cancelInvites(req.userId);
    res.status(204).end();
  });
  router.get('/invites/:token', async (req, res) => {
    res.json(await circle.getInvite(req.userId, req.params.token));
  });
  router.post('/invites/:token/accept', async (req, res) => {
    res.json(await circle.acceptInvite(req.userId, req.params.token));
  });

  router.delete('/friends/:id', async (req, res) => {
    await circle.removeFriend(req.userId, req.params.id);
    res.status(204).end();
  });

  router.get('/friends/:id/shared', async (req, res) => {
    const { today } = parse(todaySchema, req.query);
    res.json(await circle.listSharedWithMe(req.userId, req.params.id, today));
  });
  router.get('/friends/:id/choices', async (req, res) => {
    const { today } = parse(todaySchema, req.query);
    res.json(await circle.listMyChoices(req.userId, req.params.id, today));
  });
  for (const [method, isShared] of [
    ['put', true],
    ['delete', false],
  ]) {
    router[method]('/friends/:id/choices/:kind/:itemId', async (req, res) => {
      const { id, ...share } = req.params;
      const { today } = parse(todaySchema, req.query);
      await circle.setShared(req.userId, id, parse(shareSchema, share), isShared, today);
      res.status(204).end();
    });
  }

  router.get('/friends/:id/messages', async (req, res) => {
    const page = parse(messagesSchema, req.query);
    res.json(await circle.listMessages(req.userId, req.params.id, page));
  });
  router.post('/friends/:id/messages', validateBody(messageSchema), async (req, res) => {
    res.status(201).json(await circle.sendMessage(req.userId, req.params.id, req.body));
  });
  router.post('/friends/:id/pictures', limitPictures, readPicture, async (req, res) => {
    res.status(201).json(await circle.sendPicture(req.userId, req.params.id, req.body));
  });
  router.get('/friends/:id/pictures/:messageId', async (req, res) => {
    const data = await circle.getPicture(req.userId, req.params.id, req.params.messageId);
    // The browser may keep a copy, but must check each time that it is still allowed to show it.
    res.set('Cache-Control', 'private, no-cache').type('jpeg').send(data);
  });
  router.put('/friends/:id/seen', validateBody(seenSchema), async (req, res) => {
    await circle.markSeen(req.userId, req.params.id, req.body.messageId);
    res.status(204).end();
  });

  return router;
}
