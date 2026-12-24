import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import { useToday } from '../../lib/dates.js';
import { shrinkPicture } from './shrinkPicture.js';

const CHECK_CHAT_EVERY = 4000;
const CHECK_CIRCLE_EVERY = 30_000;
const circleKey = ['circle', 'list'];
const friendPath = (id) => `/circle/friends/${id}`;

/** Friends, their unread messages, and unused invite links. Checked while the app is on screen. */
export const useCircle = () =>
  useQuery({
    queryKey: circleKey,
    queryFn: () => api('/circle'),
    refetchInterval: CHECK_CIRCLE_EVERY,
  });

export function useUnreadCount() {
  const { data } = useCircle();
  return (data?.friends ?? []).reduce((sum, { unread }) => sum + unread, 0);
}

/** A change that refreshes the list of friends. */
function useCircleChange(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: circleKey }),
  });
}

export const useCreateInvite = () =>
  useCircleChange(() => api('/circle/invites', { method: 'POST' }));
export const useCancelInvites = () =>
  useCircleChange(() => api('/circle/invites', { method: 'DELETE' }));
export const useInvite = (token) =>
  useQuery({
    queryKey: ['circle', 'invite', token],
    queryFn: () => api(`/circle/invites/${token}`),
    retry: false,
    // Accepting uses the invite up, so it must not be asked for again.
    staleTime: Infinity,
  });
export const useAcceptInvite = (token) =>
  useCircleChange(() => api(`/circle/invites/${token}/accept`, { method: 'POST' }));

/** Removes a friend, and everything this browser holds from them. */
export function useRemoveFriend(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api(friendPath(id), { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.setQueryData(circleKey, (circle) => ({
        ...circle,
        friends: circle.friends.filter((friend) => friend.id !== id),
      }));
      queryClient.removeQueries({ queryKey: ['circle', id] });
    },
  });
}

/* Sharing */

export function useSharedWithMe(id) {
  const today = useToday();
  return useQuery({
    queryKey: ['circle', id, 'shared', today],
    queryFn: () => api(`${friendPath(id)}/shared?today=${today}`),
  });
}

export function useChoices(id) {
  const today = useToday();
  return useQuery({
    queryKey: ['circle', id, 'choices', today],
    queryFn: () => api(`${friendPath(id)}/choices?today=${today}`),
  });
}

/** Starts or stops sharing one thing. The switch only moves once the change is saved. */
export function useSetShared(friendId, { kind, id }) {
  const queryClient = useQueryClient();
  const today = useToday();
  return useMutation({
    mutationFn: (isShared) =>
      api(`${friendPath(friendId)}/choices/${kind}/${id}?today=${today}`, {
        method: isShared ? 'PUT' : 'DELETE',
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['circle', friendId, 'choices'] }),
  });
}

/* Chat */

const chatKey = (id) => ['circle', id, 'messages'];

/** Pages of messages, newest first. Asks for new ones every few seconds while on screen. */
export const useMessages = (id) =>
  useInfiniteQuery({
    queryKey: chatKey(id),
    queryFn: ({ pageParam }) =>
      api(`${friendPath(id)}/messages${pageParam ? `?before=${pageParam}` : ''}`),
    initialPageParam: null,
    getNextPageParam: (page) => (page.hasEarlier ? page.messages.at(-1).id : undefined),
    refetchInterval: (query) => (query.state.error?.status === 404 ? false : CHECK_CHAT_EVERY),
  });

function useSend(id, mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKey(id) }),
  });
}
export const useSendMessage = (id) =>
  useSend(id, (text) => api(`${friendPath(id)}/messages`, { method: 'POST', body: { text } }));
export const useSendPicture = (id) =>
  useSend(id, async (file) =>
    api(`${friendPath(id)}/pictures`, { method: 'POST', file: await shrinkPicture(file) }),
  );
export const pictureUrl = (id, messageId) => `/api${friendPath(id)}/pictures/${messageId}`;

export const useMarkSeen = (id) =>
  useCircleChange((messageId) =>
    api(`${friendPath(id)}/seen`, { method: 'PUT', body: { messageId } }),
  );
