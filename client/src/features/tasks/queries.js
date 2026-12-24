import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';

/** A change that refreshes the named lists, and stays pending until they are up to date. */
function useChange(mutationFn, ...lists) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(
        // The dashboard is drawn from every list.
        [...lists, 'dashboard'].map((list) => queryClient.invalidateQueries({ queryKey: [list] })),
      ),
  });
}

/** Creates a record, or updates it when it already has an ID. */
const save = (path, record) => (body) =>
  record
    ? api(`${path}/${record.id}`, { method: 'PATCH', body })
    : api(path, { method: 'POST', body });

export const useTasks = (status) =>
  useQuery({ queryKey: ['tasks', status], queryFn: () => api(`/tasks?status=${status}`) });
export const useSaveTask = (task) => useChange(save('/tasks', task), 'tasks');
export const useDeleteTask = (task) =>
  useChange(() => api(`/tasks/${task.id}`, { method: 'DELETE' }), 'tasks');
export const useToggleTask = (task) =>
  useChange(
    (today) =>
      task.status === 'open'
        ? api(`/tasks/${task.id}/complete`, { method: 'POST', body: { today } })
        : api(`/tasks/${task.id}/reopen`, { method: 'POST' }),
    'tasks',
  );

export const useHabits = (today) =>
  useQuery({
    queryKey: ['habits', today],
    queryFn: () => api(`/habits?today=${today}`),
    // Keep yesterday's list on screen while a new day loads.
    placeholderData: (previous) => previous,
  });
/** The routine names in use, in the order they were created. */
export const listRoutines = (habits) => [
  ...new Set(habits.filter((h) => h.routine && !h.archived).map((h) => h.routine)),
];
export const useSaveHabit = (habit) => useChange(save('/habits', habit), 'habits');
export const useLogHabit = (habit) =>
  useChange(
    ({ date, done }) =>
      api(`/habits/${habit.id}/logs/${date}`, { method: done ? 'PUT' : 'DELETE' }),
    'habits',
  );

export const useGoals = () => useQuery({ queryKey: ['goals'], queryFn: () => api('/goals') });
export const useSaveGoal = (goal) => useChange(save('/goals', goal), 'goals');
export const useDeleteGoal = (goal) =>
  useChange(() => api(`/goals/${goal.id}`, { method: 'DELETE' }), 'goals', 'tasks');
