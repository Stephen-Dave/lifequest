// Plain rules that point out something worth noticing. Each returns the figures behind it, for the
// app to put into words, or null. They describe patterns and never give advice.

import { average } from '../lifestyle/service.js';

const LONG_SLEEP = 7 * 60;
// Too few days, or too small a gap, would make a coincidence look like a pattern.
const FEWEST_DAYS = 4;
const SMALLEST_MOOD_GAP = 0.5;

/** Compares mood on days that match a test with mood on the other days. */
function moodPattern(kind, days, matches) {
  const groups = [days.filter(matches), days.filter((day) => !matches(day))];
  if (groups.some((group) => group.length < FEWEST_DAYS)) return null;
  const [mood, otherMood] = groups.map((group) => average(group, 'mood'));
  if (Math.abs(mood - otherMood) < SMALLEST_MOOD_GAP) return null;
  return { kind, mood, otherMood, days: groups[0].length, otherDays: groups[1].length };
}

/** `recent` is several weeks of days, since patterns need more than one week to show. */
export function findInsights(recent) {
  const withMood = recent.filter((day) => day.mood !== null);
  return [
    moodPattern(
      'sleepAndMood',
      withMood.filter((day) => day.sleepMinutes !== null),
      (day) => day.sleepMinutes >= LONG_SLEEP,
    ),
    moodPattern('exerciseAndMood', withMood, (day) => day.exerciseMinutes > 0),
  ].filter(Boolean);
}
