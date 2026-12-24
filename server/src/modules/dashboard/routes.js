import { Router } from 'express';
import { z } from 'zod';
import { calendarDate } from '../../lib/dates.js';
import { parse } from '../../middleware/validate.js';
import { getActiveGoals } from '../goals/service.js';
import { getHabitsForDay } from '../habits/service.js';
import { getLearningSummary } from '../learning/service.js';
import { getTasksForDay } from '../tasks/service.js';

const querySchema = z.strictObject({ date: calendarDate });

/** Gathers one day from the other modules. It keeps no data of its own. */
export function dashboardRoutes() {
  const router = Router();

  router.get('/', async (req, res) => {
    const { date } = parse(querySchema, req.query);
    const [tasks, habits, goals, learning] = await Promise.all([
      getTasksForDay(req.userId, date),
      getHabitsForDay(req.userId, date),
      getActiveGoals(req.userId),
      getLearningSummary(req.userId, date),
    ]);
    res.json({ tasks, habits, goals, learning });
  });
  return router;
}
