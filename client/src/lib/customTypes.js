import { useQuery } from '@tanstack/react-query';
import { api } from './api.js';
import { save, useChange } from './changes.js';

/** Types people add for themselves in Settings. `area` is 'learning' or 'entertainment'. */
export const useCustomTypes = () =>
  useQuery({ queryKey: ['types'], queryFn: () => api('/types'), staleTime: 5 * 60 * 1000 });
export const useSaveCustomType = (type) => useChange(save('/types', type), 'types');

/**
 * The built-in kinds of an area followed by the person's own, which all behave like `customKind`.
 * `kindOf` looks one up. `kindChoices` lists those to offer, keeping `current` if it is archived.
 */
export function useKindsOf(area, builtIn, customKind) {
  const { data = [] } = useCustomTypes();
  const own = data
    .filter((type) => type.area === area)
    .map(({ id, name, archived }) => [id, { ...customKind, label: name, plural: name, archived }]);
  const kinds = { ...builtIn, ...Object.fromEntries(own) };
  return {
    // The person's own types may still be loading.
    kindOf: (type) => kinds[type] ?? { ...customKind, label: 'Other', plural: 'Other' },
    kindChoices: (current) =>
      Object.entries(kinds).filter(([value, kind]) => !kind.archived || value === current),
  };
}
