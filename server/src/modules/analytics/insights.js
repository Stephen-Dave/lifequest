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

function habitsUp(now, before) {
  if (now.habitShare === null || before.habitShare === null) return null;
  if (now.habitShare - before.habitShare < 10) return null;
  return { kind: 'habitsUp', share: now.habitShare, before: before.habitShare };
}

function learningUp(now, before) {
  const more = now.learningMinutes - before.learningMinutes;
  if (before.learningMinutes === 0 || more < 30) return null;
  return { kind: 'learningUp', minutes: now.learningMinutes, more };
}

function spendingChange(now, before) {
  if (now.expenses === 0 || before.expenses === 0) return null;
  const change = now.expenses - before.expenses;
  if (Math.abs(change) / before.expenses < 0.15) return null;
  return { kind: 'spending', expenses: now.expenses, change };
}

/** `recent` is several weeks of days, since patterns need more than one week to show. */
export function findInsights(now, before, recent) {
  const withMood = recent.filter((day) => day.mood !== null);
  return [
    habitsUp(now, before),
    learningUp(now, before),
    moodPattern(
      'sleepAndMood',
      withMood.filter((day) => day.sleepMinutes !== null),
      (day) => day.sleepMinutes >= LONG_SLEEP,
    ),
    moodPattern('exerciseAndMood', withMood, (day) => day.exerciseMinutes > 0),
    spendingChange(now, before),
  ].filter(Boolean);
}
