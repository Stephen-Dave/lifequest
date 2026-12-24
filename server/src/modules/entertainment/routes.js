import { Router } from 'express';
import { createNoteSchema, updateNoteSchema } from '../../lib/notes.js';
import { checkId, validateBody } from '../../middleware/validate.js';
import { createItemSchema, updateItemSchema } from './schemas.js';
import * as entertainment from './service.js';

export function entertainmentRoutes() {
  const router = Router();
  router.param('id', checkId);
  router.param('noteId', checkId);

  router.get('/items', async (req, res) => {
    res.json(await entertainment.listItems(req.userId));
  });
  router.post('/items', validateBody(createItemSchema), async (req, res) => {
    res.status(201).json(await entertainment.createItem(req.userId, req.body));
  });
  router.get('/items/:id', async (req, res) => {
    res.json(await entertainment.getItem(req.userId, req.params.id));
  });
  router.patch('/items/:id', validateBody(updateItemSchema), async (req, res) => {
    res.json(await entertainment.updateItem(req.userId, req.params.id, req.body));
  });
  router.delete('/items/:id', async (req, res) => {
    await entertainment.deleteItem(req.userId, req.params.id);
    res.status(204).end();
  });

  router.post('/items/:id/notes', validateBody(createNoteSchema), async (req, res) => {
    res.status(201).json(await entertainment.addNote(req.userId, req.params.id, req.body));
  });
  router.patch('/items/:id/notes/:noteId', validateBody(updateNoteSchema), async (req, res) => {
    const { id, noteId } = req.params;
    res.json(await entertainment.updateNote(req.userId, id, noteId, req.body));
  });
  router.delete('/items/:id/notes/:noteId', async (req, res) => {
    await entertainment.deleteNote(req.userId, req.params.id, req.params.noteId);
    res.status(204).end();
  });
  return router;
}
