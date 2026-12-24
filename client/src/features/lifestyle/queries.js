import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import { save, useChange } from '../../lib/changes.js';
import { monthRange } from '../../lib/dates.js';

const useLifestyle = (path, options) =>
  useQuery({ queryKey: ['lifestyle', path], queryFn: () => api(`/lifestyle/${path}`), ...options });

// Keeps the last month on screen while another loads.
const keepLast = { placeholderData: (previous) => previous };

function useMonthOf(list, month) {
  const { from, to } = monthRange(month);
  return useLifestyle(`${list}?from=${from}&to=${to}`, keepLast);
}

export const useWeek = (date) => useLifestyle(`week?date=${date}`);
export const useActivities = (month) => useMonthOf('activities', month);
export const useJournal = (month) => useMonthOf('journal', month);

export const useSaveDay = (date) =>
  useChange((body) => api(`/lifestyle/days/${date}`, { method: 'PUT', body }), 'lifestyle');

const remove = (path, record) => () => api(`${path}/${record.id}`, { method: 'DELETE' });

export const useSaveActivity = (activity) =>
  useChange(save('/lifestyle/activities', activity), 'lifestyle');
export const useDeleteActivity = (activity) =>
  useChange(remove('/lifestyle/activities', activity), 'lifestyle');
export const useSaveEntry = (entry) => useChange(save('/lifestyle/journal', entry), 'lifestyle');
export const useDeleteEntry = (entry) =>
  useChange(remove('/lifestyle/journal', entry), 'lifestyle');
