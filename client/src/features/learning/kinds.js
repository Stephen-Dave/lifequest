import { BookOpen, Dumbbell, FileText, GraduationCap, Music } from 'lucide-react';

/**
 * What can be learned. `creator` labels the person behind it, where there is one.
 * `finite` kinds have an end, so they can show a percentage.
 */
export const kinds = {
  book: { label: 'Book', plural: 'Books', icon: BookOpen, creator: 'Author', finite: true },
  article: {
    label: 'Article',
    plural: 'Articles',
    icon: FileText,
    creator: 'Author',
    finite: true,
  },
  course: {
    label: 'Course',
    plural: 'Courses',
    icon: GraduationCap,
    creator: 'Teacher or provider',
    finite: true,
  },
  skill: { label: 'Skill', plural: 'Skills', icon: Dumbbell },
  music: { label: 'Music practice', plural: 'Music', icon: Music, creator: 'Composer or artist' },
};

/** In the order the library lists them. */
export const statuses = { active: 'In progress', planned: 'Up next', done: 'Finished' };

export const showsProgress = (item) =>
  item.status === 'active' && item.progress !== null && Boolean(kinds[item.type].finite);
