import { Router } from 'express';
import { collectData } from './service.js';

/** A copy of someone's own records, to keep. */
export function downloadRoutes() {
  const router = Router();
  router.get('/', async (req, res) => {
    const data = await collectData(req.userId);
    res
      .set('Cache-Control', 'no-store')
      .attachment('lifequest-data.json')
      .type('json')
      .send(JSON.stringify(data, null, 2));
  });
  return router;
}
