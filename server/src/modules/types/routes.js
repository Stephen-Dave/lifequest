import { Router } from 'express';
import { checkId, validateBody } from '../../middleware/validate.js';
import { createTypeSchema, updateTypeSchema } from './schemas.js';
import { createType, listTypes, updateType } from './service.js';

export function typesRoutes() {
  const router = Router();
  router.param('id', checkId);

  router.get('/', async (req, res) => {
    res.json(await listTypes(req.userId));
  });
  router.post('/', validateBody(createTypeSchema), async (req, res) => {
    res.status(201).json(await createType(req.userId, req.body));
  });
  router.patch('/:id', validateBody(updateTypeSchema), async (req, res) => {
    res.json(await updateType(req.userId, req.params.id, req.body));
  });
  return router;
}
