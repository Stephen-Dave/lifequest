import { CalendarHeart, Clapperboard, Disc3, Gamepad2, Sparkles, Tv } from 'lucide-react';
import { useKindsOf } from '../../lib/customTypes.js';

/**
 * What can be enjoyed. `creator` labels who made it. Kinds with `parts` can be counted through,
 * such as the episodes of a series. The others are simply finished or not.
 */
const kinds = {
  movie: { label: 'Movie', plural: 'Movies', icon: Clapperboard, creator: 'Director' },
  series: {
    label: 'TV series',
    plural: 'TV series',
    icon: Tv,
    creator: 'Creator or network',
    parts: { one: 'episode', many: 'episodes', next: 'Watched another' },
  },
  album: { label: 'Album', plural: 'Albums', icon: Disc3, creator: 'Artist' },
  game: { label: 'Game', plural: 'Games', icon: Gamepad2, creator: 'Studio' },
  event: { label: 'Live event', plural: 'Live events', icon: CalendarHeart, creator: 'Venue' },
};

const customKind = {
  icon: Sparkles,
  creator: 'Creator',
  parts: { one: 'part', many: 'parts', next: 'Finished another' },
};

export const builtInNames = Object.values(kinds).map(({ label }) => label);
export const useKinds = () => useKindsOf('entertainment', kinds, customKind);

/** In the order the page lists them. */
export const statuses = { active: 'Enjoying now', planned: 'Want to enjoy', done: 'Finished' };

/** "3 of 8 episodes", or "3 episodes" when the total is not known. */
export function describeParts({ completed, total }, { one, many }) {
  if (total) return `${completed} of ${total} ${many}`;
  return `${completed} ${completed === 1 ? one : many}`;
}
