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

/** Deletes an item from Learning or Entertainment, whose queries share the same keys. */
export function useDeleteItemOf(area, item) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api(`/${area}/items/${item.id}`, { method: 'DELETE' }),
    onSuccess: () => {
      // The list is shown next, so the item leaves it before it is refreshed.
      queryClient.setQueryData([area, 'items'], (items) =>
        items?.filter(({ id }) => id !== item.id),
      );
      return queryClient.invalidateQueries({
        // The deleted item's own page is still open, and must not ask for it again.
        predicate: ({ queryKey: [list, , id] }) =>
          list === 'dashboard' || (list === area && id !== item.id),
      });
    },
  });
}
