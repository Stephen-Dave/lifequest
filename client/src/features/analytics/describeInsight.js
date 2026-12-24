import { BookOpen, Dumbbell, Moon, Repeat, Wallet } from 'lucide-react';
import { formatMinutes } from '../../lib/minutes.js';
import { formatKsh } from '../../lib/money.js';

const moodText = (start, { mood, otherMood, days, otherDays }) => ({
  title: `${start} go with a ${mood > otherMood ? 'better' : 'lower'} mood for you`,
  detail: `${mood} of 5 across ${days} days, against ${otherMood} across the other ${otherDays}. From the last eight weeks.`,
});

const kinds = {
  habitsUp: ({ share, before }) => ({
    icon: Repeat,
    title: 'Your habits are holding up well',
    detail: `${share}% of planned habits done, up from ${before}%.`,
  }),
  learningUp: ({ minutes, more }) => ({
    icon: BookOpen,
    title: 'You made more time to learn',
    detail: `${formatMinutes(minutes)}, which is ${formatMinutes(more)} more than before.`,
  }),
  sleepAndMood: (insight) => ({
    icon: Moon,
    ...moodText('Nights of 7 hours or more', insight),
  }),
  exerciseAndMood: (insight) => ({ icon: Dumbbell, ...moodText('Days with exercise', insight) }),
  spending: ({ expenses, change }) => ({
    icon: Wallet,
    title: change < 0 ? 'You spent less' : 'You spent more',
    detail: `${formatKsh(expenses)}, which is ${formatKsh(Math.abs(change))} ${change < 0 ? 'less' : 'more'} than before.`,
  }),
};

/** Puts one of the server's insights into words, with an icon. */
export const describeInsight = (insight) => kinds[insight.kind](insight);
