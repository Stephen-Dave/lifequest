import { Router } from 'express';
import { z } from 'zod';
import { calendarDate } from '../../lib/dates.js';
import { parse } from '../../middleware/validate.js';
import { PERIODS } from './periods.js';
import { getReport, getTrends } from './service.js';

const reportSchema = z
  .strictObject({ period: z.enum(PERIODS), date: calendarDate, today: calendarDate })
  .refine(({ date, today }) => date <= today, {
    path: ['date'],
    message: 'Choose a day that has come.',
  });
const trendsSchema = z.strictObject({ today: calendarDate });

/** Reports drawn from the other modules. It keeps no data of its own. */
export function analyticsRoutes() {
  const router = Router();

  router.get('/report', async (req, res) => {
    res.json(await getReport(req.userId, parse(reportSchema, req.query)));
  });
  router.get('/trends', async (req, res) => {
    const { today } = parse(trendsSchema, req.query);
    res.json(await getTrends(req.userId, today));
  });
  return router;
}
