import { Router } from 'express';
import { checkId, parse, validateBody } from '../../middleware/validate.js';
import {
  createActivitySchema,
  createJournalEntrySchema,
  dailyLogSchema,
  daySchema,
  rangeSchema,
  updateActivitySchema,
  updateJournalEntrySchema,
} from './schemas.js';
import * as lifestyle from './service.js';

export function lifestyleRoutes() {
  const router = Router();
  router.param('id', checkId);

  router.get('/days', async (req, res) => {
    const { from, to } = parse(rangeSchema, req.query);
    res.json(await lifestyle.listDays(req.userId, from, to));
  });
  router.put('/days/:date', validateBody(dailyLogSchema), async (req, res) => {
    const { date } = parse(daySchema, req.params);
    res.json(await lifestyle.saveDay(req.userId, date, req.body));
  });
  router.get('/week', async (req, res) => {
    const { date } = parse(daySchema, req.query);
    res.json(await lifestyle.getWeek(req.userId, date));
  });

  router.get('/activities', async (req, res) => {
    const { from, to } = parse(rangeSchema, req.query);
    res.json(await lifestyle.listActivities(req.userId, from, to));
  });
  router.post('/activities', validateBody(createActivitySchema), async (req, res) => {
    res.status(201).json(await lifestyle.createActivity(req.userId, req.body));
  });
  router.patch('/activities/:id', validateBody(updateActivitySchema), async (req, res) => {
    res.json(await lifestyle.updateActivity(req.userId, req.params.id, req.body));
  });
  router.delete('/activities/:id', async (req, res) => {
    await lifestyle.deleteActivity(req.userId, req.params.id);
    res.status(204).end();
  });

  router.get('/journal', async (req, res) => {
    const { from, to } = parse(rangeSchema, req.query);
    res.json(await lifestyle.listJournal(req.userId, from, to));
  });
  router.post('/journal', validateBody(createJournalEntrySchema), async (req, res) => {
    res.status(201).json(await lifestyle.createJournalEntry(req.userId, req.body));
  });
  router.patch('/journal/:id', validateBody(updateJournalEntrySchema), async (req, res) => {
    res.json(await lifestyle.updateJournalEntry(req.userId, req.params.id, req.body));
  });
  router.delete('/journal/:id', async (req, res) => {
    await lifestyle.deleteJournalEntry(req.userId, req.params.id);
    res.status(204).end();
  });
  return router;
}
