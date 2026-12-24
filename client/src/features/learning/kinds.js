import {
  BookOpen,
  CirclePlay,
  Dumbbell,
  FileText,
  GraduationCap,
  Headphones,
  Music,
} from 'lucide-react';
import { formatMinutes } from '../../lib/minutes.js';

/**
 * What can be learned. `creator` labels the person behind it, where there is one. `measure` is
 * how progress is tracked: in pages, in time, or as a percentage. Kinds with no end have none.
 */
export const kinds = {
  book: { label: 'Book', plural: 'Books', icon: BookOpen, creator: 'Author', measure: 'pages' },
  article: {
    label: 'Article',
    plural: 'Articles',
    icon: FileText,
    creator: 'Author',
    measure: 'percent',
  },
  podcast: {
    label: 'Podcast',
    plural: 'Podcasts',
    icon: Headphones,
    creator: 'Show or host',
    measure: 'time',
  },
  video: {
    label: 'Video',
    plural: 'Videos',
    icon: CirclePlay,
    creator: 'Channel or creator',
    measure: 'time',
  },
  course: {
    label: 'Course',
    plural: 'Courses',
    icon: GraduationCap,
    creator: 'Teacher or provider',
    measure: 'percent',
  },
  skill: { label: 'Skill', plural: 'Skills', icon: Dumbbell },
  music: { label: 'Music practice', plural: 'Music', icon: Music, creator: 'Composer or artist' },
};

/** In the order the library lists them. */
export const statuses = { active: 'In progress', planned: 'Up next', done: 'Finished' };

export const showsProgress = (item) =>
  item.status === 'active' && item.progress !== null && Boolean(kinds[item.type].measure);

/** "120 of 300 pages", "40 min of 1 h 30 min", or just "Progress" for a percentage. */
export function describeProgress({ type, total, completed }) {
  if (!total) return 'Progress';
  if (kinds[type].measure === 'time')
    return `${formatMinutes(completed)} of ${formatMinutes(total)}`;
  return `${completed} of ${total} pages`;
}
