import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import { useChange } from '../../lib/changes.js';

const userKey = ['me'];

/** The signed-in user, or null when signed out. */
export function useUser() {
  return useQuery({
    queryKey: userKey,
    queryFn: async () => {
      try {
        return await api('/me');
      } catch (err) {
        if (err.status === 401) return null;
        throw err;
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}

/** `extra` is sent along with what was typed. */
function useSignIn(path, extra) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (details) => api(path, { method: 'POST', body: { ...details, ...extra } }),
    onSuccess: (user) => queryClient.setQueryData(userKey, user),
  });
}

export const useLogin = () => useSignIn('/auth/login');
export const useRegister = (invite) => useSignIn('/auth/register', invite && { invite });

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api('/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      // Remove everything, so the next person on this browser sees none of it.
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== userKey[0] });
      queryClient.setQueryData(userKey, null);
    },
  });
}

export const useSaveProfile = () =>
  useChange((body) => api('/me', { method: 'PATCH', body }), userKey[0]);
export const useChangePassword = () =>
  useMutation({ mutationFn: (body) => api('/me/password', { method: 'PUT', body }) });
