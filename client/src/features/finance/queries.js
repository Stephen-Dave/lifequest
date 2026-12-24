import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import { save, useChange } from '../../lib/changes.js';
import { monthRange } from '../../lib/dates.js';

/** A read under /finance. Everything here is refreshed after any finance change. */
const useFinance = (path, options) =>
  useQuery({ queryKey: ['finance', path], queryFn: () => api(`/finance/${path}`), ...options });

// Keeps the last month on screen while another loads.
const keepLast = { placeholderData: (previous) => previous };

export const useSummary = (month) => useFinance(`summary?month=${month}`, keepLast);
export const useTrends = (from, to) => useFinance(`trends?from=${from}&to=${to}`, keepLast);
export function useTransactions(month) {
  const { from, to } = monthRange(month);
  return useFinance(`transactions?from=${from}&to=${to}`, keepLast);
}
export const useCategories = () => useFinance('categories');
export const useBudgets = (month) => useFinance(`budgets?month=${month}`, keepLast);
export const useSavingsGoals = () => useFinance('savings-goals');

export const useSaveTransaction = (transaction) =>
  useChange(save('/finance/transactions', transaction), 'finance');
export const useDeleteTransaction = (transaction) =>
  useChange(() => api(`/finance/transactions/${transaction.id}`, { method: 'DELETE' }), 'finance');
export const useSaveCategory = (category) =>
  useChange(save('/finance/categories', category), 'finance');
export const useSaveSavingsGoal = (goal) =>
  useChange(save('/finance/savings-goals', goal), 'finance');
export const useSaveStartingBalance = () =>
  useChange((body) => api('/me', { method: 'PATCH', body }), 'finance', 'me');

const budgetPath = (month, categoryId) => `/finance/budgets/${month}/${categoryId}`;

export const useSaveBudget = (month) =>
  useChange(
    ({ categoryId, limit }) =>
      api(budgetPath(month, categoryId), { method: 'PUT', body: { limit } }),
    'finance',
  );
export const useDeleteBudget = (month, budget) =>
  useChange(() => api(budgetPath(month, budget.categoryId), { method: 'DELETE' }), 'finance');

/** Sets the same limits as another month. Repeating it does no harm. */
export const useCopyBudgets = (month) =>
  useChange(
    (budgets) =>
      Promise.all(
        budgets.map(({ categoryId, limit }) =>
          api(budgetPath(month, categoryId), { method: 'PUT', body: { limit } }),
        ),
      ),
    'finance',
  );
