import { Router } from 'express';
import { checkId, parse, validateBody } from '../../middleware/validate.js';
import {
  completeTaskSchema,
  createTaskSchema,
  listTasksSchema,
  updateTaskSchema,
} from './schemas.js';
import {
  completeTask,
  createTask,
  deleteTask,
  listTasks,
  reopenTask,
  updateTask,
} from './service.js';

export function tasksRoutes() {
  const router = Router();
  router.param('id', checkId);

  router.get('/', async (req, res) => {
    const { status } = parse(listTasksSchema, req.query);
    res.json(await listTasks(req.userId, status));
  });
  router.post('/', validateBody(createTaskSchema), async (req, res) => {
    res.status(201).json(await createTask(req.userId, req.body));
  });
  router.patch('/:id', validateBody(updateTaskSchema), async (req, res) => {
    res.json(await updateTask(req.userId, req.params.id, req.body));
  });
  router.post('/:id/complete', validateBody(completeTaskSchema), async (req, res) => {
    res.json(await completeTask(req.userId, req.params.id, req.body.today));
  });
  router.post('/:id/reopen', async (req, res) => {
    res.json(await reopenTask(req.userId, req.params.id));
  });
  router.delete('/:id', async (req, res) => {
    await deleteTask(req.userId, req.params.id);
    res.status(204).end();
  });
  return router;
}
