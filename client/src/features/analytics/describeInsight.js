import { Dumbbell, Moon } from 'lucide-react';

const moodText = (start, { mood, otherMood, days, otherDays }) => ({
  title: `${start} go with a ${mood > otherMood ? 'better' : 'lower'} mood for you`,
  detail: `${mood} of 5 across ${days} days, against ${otherMood} across the other ${otherDays}. From the last eight weeks.`,
});

const kinds = {
  sleepAndMood: (insight) => ({
    icon: Moon,
    ...moodText('Nights of 7 hours or more', insight),
  }),
  exerciseAndMood: (insight) => ({ icon: Dumbbell, ...moodText('Days with exercise', insight) }),
};

/** Puts one of the server's insights into words, with an icon. */
export const describeInsight = (insight) => kinds[insight.kind](insight);
