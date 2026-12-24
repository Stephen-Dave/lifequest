import { Router } from 'express';
import { createNoteSchema, updateNoteSchema } from '../../lib/notes.js';
import { checkId, parse, validateBody } from '../../middleware/validate.js';
import {
  createItemSchema,
  createSessionSchema,
  listSessionsSchema,
  updateItemSchema,
  updateSessionSchema,
} from './schemas.js';
import * as learning from './service.js';

export function learningRoutes() {
  const router = Router();
  router.param('id', checkId);
  router.param('noteId', checkId);

  router.get('/items', async (req, res) => {
    res.json(await learning.listItems(req.userId));
  });
  router.post('/items', validateBody(createItemSchema), async (req, res) => {
    res.status(201).json(await learning.createItem(req.userId, req.body));
  });
  router.get('/items/:id', async (req, res) => {
    res.json(await learning.getItem(req.userId, req.params.id));
  });
  router.patch('/items/:id', validateBody(updateItemSchema), async (req, res) => {
    res.json(await learning.updateItem(req.userId, req.params.id, req.body));
  });
  router.delete('/items/:id', async (req, res) => {
    await learning.deleteItem(req.userId, req.params.id);
    res.status(204).end();
  });

  router.post('/items/:id/notes', validateBody(createNoteSchema), async (req, res) => {
    res.status(201).json(await learning.addNote(req.userId, req.params.id, req.body));
  });
  router.patch('/items/:id/notes/:noteId', validateBody(updateNoteSchema), async (req, res) => {
    const { id, noteId } = req.params;
    res.json(await learning.updateNote(req.userId, id, noteId, req.body));
  });
  router.delete('/items/:id/notes/:noteId', async (req, res) => {
    await learning.deleteNote(req.userId, req.params.id, req.params.noteId);
    res.status(204).end();
  });

  router.get('/sessions', async (req, res) => {
    const { week } = parse(listSessionsSchema, req.query);
    res.json(await learning.getWeek(req.userId, week));
  });
  router.post('/sessions', validateBody(createSessionSchema), async (req, res) => {
    res.status(201).json(await learning.createSession(req.userId, req.body));
  });
  router.patch('/sessions/:id', validateBody(updateSessionSchema), async (req, res) => {
    res.json(await learning.updateSession(req.userId, req.params.id, req.body));
  });
  router.delete('/sessions/:id', async (req, res) => {
    await learning.deleteSession(req.userId, req.params.id);
    res.status(204).end();
  });
  return router;
}
