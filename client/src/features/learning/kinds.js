import {
  BookOpen,
  CirclePlay,
  Dumbbell,
  FileText,
  GraduationCap,
  Headphones,
  Music,
  Shapes,
} from 'lucide-react';
import { useKindsOf } from '../../lib/customTypes.js';
import { formatMinutes } from '../../lib/minutes.js';

/**
 * What can be learned. `creator` labels the person behind it, where there is one. `measures` are
 * the ways progress can be tracked, the usual one first. Kinds with no end have none.
 */
const kinds = {
  book: {
    label: 'Book',
    plural: 'Books',
    icon: BookOpen,
    creator: 'Author',
    measures: ['pages', 'chapters'],
  },
  article: {
    label: 'Article',
    plural: 'Articles',
    icon: FileText,
    creator: 'Author',
    measures: ['percent'],
  },
  podcast: {
    label: 'Podcast',
    plural: 'Podcasts',
    icon: Headphones,
    creator: 'Show or host',
    measures: ['time'],
  },
  video: {
    label: 'Video',
    plural: 'Videos',
    icon: CirclePlay,
    creator: 'Channel or creator',
    measures: ['time'],
  },
  course: {
    label: 'Course',
    plural: 'Courses',
    icon: GraduationCap,
    creator: 'Teacher or provider',
    measures: ['percent', 'modules', 'classes'],
  },
  skill: { label: 'Skill', plural: 'Skills', icon: Dumbbell },
  music: { label: 'Music practice', plural: 'Music', icon: Music, creator: 'Composer or artist' },
};

/** In the order the library lists them. */
export const statuses = { active: 'In progress', planned: 'Up next', done: 'Finished' };

/** The ways to track progress. All but a percentage count towards a total. */
export const measures = {
  pages: {
    name: 'Pages',
    noun: 'pages',
    totalLabel: 'Total pages',
    completedLabel: 'Page reached',
  },
  chapters: {
    name: 'Chapters',
    noun: 'chapters',
    totalLabel: 'Total chapters',
    completedLabel: 'Chapters finished',
  },
  modules: {
    name: 'Modules',
    noun: 'modules',
    totalLabel: 'Total modules',
    completedLabel: 'Modules completed',
  },
  classes: {
    name: 'Classes',
    noun: 'classes',
    totalLabel: 'Classes enrolled for',
    completedLabel: 'Classes completed',
  },
  time: {
    name: 'Time',
    noun: 'run time',
    totalLabel: 'Run time',
    completedLabel: 'Reached so far',
  },
  percent: { name: 'Percentage', completedLabel: 'Progress, in percent' },
};

const customKind = {
  icon: Shapes,
  creator: 'Creator',
  measures: ['percent', 'pages', 'chapters', 'modules', 'classes', 'time'],
};

export const builtInNames = Object.values(kinds).map(({ label }) => label);
export const useKinds = () => useKindsOf('learning', kinds, customKind);

/** How an item is measured: its own choice if its type allows it, otherwise the usual one. */
export function measureOf({ type, measure }) {
  const allowed = (kinds[type] ?? customKind).measures ?? [];
  return allowed.includes(measure) ? measure : allowed[0];
}

export const showsProgress = (item) =>
  item.status === 'active' && item.progress !== null && Boolean(measureOf(item));

/** "120 of 300 pages", "40 min of 1 h 30 min", or just "Progress" for a percentage. */
export function describeProgress(item) {
  const { total, completed } = item;
  const measure = measureOf(item);
  if (!total) return 'Progress';
  if (measure === 'time') return `${formatMinutes(completed)} of ${formatMinutes(total)}`;
  return `${completed} of ${total} ${measures[measure].noun}`;
}
