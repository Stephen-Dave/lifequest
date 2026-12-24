import { Router } from 'express';
import { checkId, validateBody } from '../../middleware/validate.js';
import { unlinkGoal } from '../tasks/service.js';
import { createGoalSchema, updateGoalSchema } from './schemas.js';
import { createGoal, deleteGoal, listGoals, updateGoal } from './service.js';

export function goalsRoutes() {
  const router = Router();
  router.param('id', checkId);

  router.get('/', async (req, res) => {
    res.json(await listGoals(req.userId));
  });
  router.post('/', validateBody(createGoalSchema), async (req, res) => {
    res.status(201).json(await createGoal(req.userId, req.body));
  });
  router.patch('/:id', validateBody(updateGoalSchema), async (req, res) => {
    res.json(await updateGoal(req.userId, req.params.id, req.body));
  });
  router.delete('/:id', async (req, res) => {
    await deleteGoal(req.userId, req.params.id);
    await unlinkGoal(req.userId, req.params.id);
    res.status(204).end();
  });
  return router;
}
