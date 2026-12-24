import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import { save, useChange } from '../../lib/changes.js';

export const useItems = () =>
  useQuery({ queryKey: ['learning', 'items'], queryFn: () => api('/learning/items') });
export const useItem = (id) =>
  useQuery({ queryKey: ['learning', 'item', id], queryFn: () => api(`/learning/items/${id}`) });
export const useWeek = (date) =>
  useQuery({
    queryKey: ['learning', 'week', date],
    queryFn: () => api(`/learning/sessions?week=${date}`),
    // Keep the last week on screen while another loads.
    placeholderData: (previous) => previous,
  });

export const useSaveItem = (item) => useChange(save('/learning/items', item), 'learning');
export const useSaveSession = (session) =>
  useChange(save('/learning/sessions', session), 'learning');
export const useDeleteSession = (session) =>
  useChange(() => api(`/learning/sessions/${session.id}`, { method: 'DELETE' }), 'learning');
export const useSaveNote = (item, note) =>
  useChange(save(`/learning/items/${item.id}/notes`, note), 'learning');
export const useDeleteNote = (item, note) =>
  useChange(
    () => api(`/learning/items/${item.id}/notes/${note.id}`, { method: 'DELETE' }),
    'learning',
  );

export function useDeleteItem(item) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api(`/learning/items/${item.id}`, { method: 'DELETE' }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        // The deleted item's own page is still open, and must not ask for it again.
        predicate: ({ queryKey: [area, , id] }) =>
          area === 'dashboard' || (area === 'learning' && id !== item.id),
      }),
  });
}
