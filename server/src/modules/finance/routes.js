import { Router } from 'express';
import { checkId, parse, validateBody } from '../../middleware/validate.js';
import {
  budgetSchema,
  createCategorySchema,
  createSavingsGoalSchema,
  listTransactionsSchema,
  monthSchema,
  transactionSchema,
  trendsSchema,
  updateCategorySchema,
  updateSavingsGoalSchema,
} from './schemas.js';
import * as finance from './service.js';

export function financeRoutes() {
  const router = Router();
  router.param('id', checkId);
  router.param('categoryId', checkId);
  router.param('month', (req, res, next, month) => {
    parse(monthSchema, { month });
    next();
  });

  router.get('/transactions', async (req, res) => {
    const filters = parse(listTransactionsSchema, req.query);
    res.json(await finance.listTransactions(req.userId, filters));
  });
  router.post('/transactions', validateBody(transactionSchema), async (req, res) => {
    res.status(201).json(await finance.createTransaction(req.userId, req.body));
  });
  router.patch('/transactions/:id', validateBody(transactionSchema), async (req, res) => {
    res.json(await finance.updateTransaction(req.userId, req.params.id, req.body));
  });
  router.delete('/transactions/:id', async (req, res) => {
    await finance.deleteTransaction(req.userId, req.params.id);
    res.status(204).end();
  });

  // Categories and savings goals are archived, not deleted, so their history stays.
  router.get('/categories', async (req, res) => {
    res.json(await finance.listCategories(req.userId));
  });
  router.post('/categories', validateBody(createCategorySchema), async (req, res) => {
    res.status(201).json(await finance.createCategory(req.userId, req.body));
  });
  router.patch('/categories/:id', validateBody(updateCategorySchema), async (req, res) => {
    res.json(await finance.updateCategory(req.userId, req.params.id, req.body));
  });

  router.get('/savings-goals', async (req, res) => {
    res.json(await finance.listSavingsGoals(req.userId));
  });
  router.post('/savings-goals', validateBody(createSavingsGoalSchema), async (req, res) => {
    res.status(201).json(await finance.createSavingsGoal(req.userId, req.body));
  });
  router.patch('/savings-goals/:id', validateBody(updateSavingsGoalSchema), async (req, res) => {
    res.json(await finance.updateSavingsGoal(req.userId, req.params.id, req.body));
  });

  router.get('/budgets', async (req, res) => {
    const { month } = parse(monthSchema, req.query);
    res.json(await finance.listBudgets(req.userId, month));
  });
  router.put('/budgets/:month/:categoryId', validateBody(budgetSchema), async (req, res) => {
    const { month, categoryId } = req.params;
    await finance.setBudget(req.userId, month, categoryId, req.body.limit);
    res.status(204).end();
  });
  router.delete('/budgets/:month/:categoryId', async (req, res) => {
    await finance.deleteBudget(req.userId, req.params.month, req.params.categoryId);
    res.status(204).end();
  });

  router.get('/summary', async (req, res) => {
    const { month } = parse(monthSchema, req.query);
    res.json(await finance.getSummary(req.userId, month));
  });
  router.get('/trends', async (req, res) => {
    const { from, to } = parse(trendsSchema, req.query);
    res.json(await finance.getTrends(req.userId, from, to));
  });
  return router;
}
