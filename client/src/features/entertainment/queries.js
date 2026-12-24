import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import { save, useChange, useDeleteItemOf } from '../../lib/changes.js';

const path = '/entertainment/items';

export const useItems = () =>
  useQuery({ queryKey: ['entertainment', 'items'], queryFn: () => api(path) });
export const useItem = (id) =>
  useQuery({ queryKey: ['entertainment', 'item', id], queryFn: () => api(`${path}/${id}`) });

export const useSaveItem = (item) => useChange(save(path, item), 'entertainment');
export const useDeleteItem = (item) => useDeleteItemOf('entertainment', item);
export const useSaveNote = (item, note) =>
  useChange(save(`${path}/${item.id}/notes`, note), 'entertainment');
export const useDeleteNote = (item, note) =>
  useChange(
    () => api(`${path}/${item.id}/notes/${note.id}`, { method: 'DELETE' }),
    'entertainment',
  );
