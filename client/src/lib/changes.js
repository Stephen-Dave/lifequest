import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api.js';

/** A change that refreshes the named lists, and stays pending until they are up to date. */
export function useChange(mutationFn, ...lists) {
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
export const save = (path, record) => (body) =>
  record
    ? api(`${path}/${record.id}`, { method: 'PATCH', body })
    : api(path, { method: 'POST', body });
