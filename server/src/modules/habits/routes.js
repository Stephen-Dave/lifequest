import { Router } from 'express';
import { calendarDate } from '../../lib/dates.js';
import { checkId, parse, validateBody } from '../../middleware/validate.js';
import { createHabitSchema, listHabitsSchema, updateHabitSchema } from './schemas.js';
import { createHabit, listHabits, logHabit, unlogHabit, updateHabit } from './service.js';

/** Habits are archived, never deleted, so their history is kept. */
export function habitsRoutes() {
  const router = Router();
  router.param('id', checkId);

  router.get('/', async (req, res) => {
    const { today } = parse(listHabitsSchema, req.query);
    res.json(await listHabits(req.userId, today));
  });
  router.post('/', validateBody(createHabitSchema), async (req, res) => {
    res.status(201).json(await createHabit(req.userId, req.body));
  });
  router.patch('/:id', validateBody(updateHabitSchema), async (req, res) => {
    res.json(await updateHabit(req.userId, req.params.id, req.body));
  });
  router.put('/:id/logs/:date', async (req, res) => {
    await logHabit(req.userId, req.params.id, parse(calendarDate, req.params.date));
    res.status(204).end();
  });
  router.delete('/:id/logs/:date', async (req, res) => {
    await unlogHabit(req.userId, req.params.id, parse(calendarDate, req.params.date));
    res.status(204).end();
  });
  return router;
}
