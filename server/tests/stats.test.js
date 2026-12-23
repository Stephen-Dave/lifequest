import { describe, expect, it } from 'vitest';
import { goalProgress } from '../src/modules/goals/service.js';
import { habitStats } from '../src/modules/habits/stats.js';
import { nextDueDate } from '../src/modules/tasks/repeat.js';

// A zone whose clocks change, to prove that date arithmetic does not slip by a day.
process.env.TZ = 'America/New_York';

const everyDay = [0, 1, 2, 3, 4, 5, 6];
const daily = { frequency: 'daily', daysOfWeek: everyDay, startDate: '2027-03-01' };
const weekly = { frequency: 'weekly', timesPerPeriod: 2, startDate: '2027-03-01' }; // a Monday
const monthly = { frequency: 'monthly', timesPerPeriod: 1, startDate: '2027-01-01' };

describe('daily habits', () => {
  it('starts with nothing to judge', () => {
    expect(habitStats(daily, [], '2027-03-01')).toEqual({
      streak: 0,
      bestStreak: 0,
      consistency: null,
      doneThisPeriod: 0,
    });
  });

  it('keeps the streak while today is still open', () => {
    const stats = habitStats(daily, ['2027-03-01', '2027-03-02'], '2027-03-03');
    expect(stats).toMatchObject({ streak: 2, consistency: 100, doneThisPeriod: 0 });
  });

  it('ends the streak after a missed day but remembers the best one', () => {
    const dates = ['2027-03-01', '2027-03-02', '2027-03-04'];
    expect(habitStats(daily, dates, '2027-03-04')).toMatchObject({
      streak: 1,
      bestStreak: 2,
      consistency: 75,
    });
  });

  it('skips days that are not scheduled', () => {
    const weekdays = { ...daily, daysOfWeek: [1, 2, 3, 4, 5] };
    // Friday, then Monday.
    expect(habitStats(weekdays, ['2027-03-05', '2027-03-08'], '2027-03-08').streak).toBe(2);
  });

  it.each([
    [
      'clocks going forward',
      '2027-03-12',
      ['2027-03-12', '2027-03-13', '2027-03-14', '2027-03-15'],
    ],
    ['clocks going back', '2027-11-05', ['2027-11-05', '2027-11-06', '2027-11-07', '2027-11-08']],
    ['a leap day', '2028-02-28', ['2028-02-28', '2028-02-29', '2028-03-01']],
  ])('counts every day across %s', (_, startDate, dates) => {
    const stats = habitStats({ ...daily, startDate }, dates, dates.at(-1));
    expect(stats).toMatchObject({ streak: dates.length, consistency: 100 });
  });

  it('includes days recorded before the habit was created', () => {
    const dates = ['2027-02-27', '2027-02-28', '2027-03-01'];
    expect(habitStats(daily, dates, '2027-03-01').streak).toBe(3);
  });

  it('ignores days after today', () => {
    expect(habitStats(daily, ['2027-03-05'], '2027-03-01').bestStreak).toBe(0);
  });

  it('judges only the last 30 scheduled days', () => {
    const old = habitStats({ ...daily, startDate: '2026-01-01' }, [], '2027-03-01');
    expect(old.consistency).toBe(0);
    const recent = Array.from(
      { length: 30 },
      (_, i) => `2027-04-${String(i + 1).padStart(2, '0')}`,
    );
    expect(habitStats(daily, recent, '2027-04-30').consistency).toBe(100);
  });
});

describe('weekly and monthly habits', () => {
  it('counts weeks that reach the target, from Monday to Sunday', () => {
    const dates = ['2027-03-01', '2027-03-07', '2027-03-08', '2027-03-09'];
    expect(habitStats(weekly, dates, '2027-03-15')).toMatchObject({ streak: 2, consistency: 100 });
  });

  it('shows progress in the current week without ending the streak', () => {
    const dates = ['2027-03-01', '2027-03-02', '2027-03-08'];
    expect(habitStats(weekly, dates, '2027-03-10')).toMatchObject({ streak: 1, doneThisPeriod: 1 });
  });

  it('does not count a first week that began before the habit did', () => {
    const lateStart = { ...weekly, startDate: '2027-03-06' };
    const dates = ['2027-03-08', '2027-03-09'];
    expect(habitStats(lateStart, dates, '2027-03-15').consistency).toBe(100);
  });

  it('counts months', () => {
    const dates = ['2027-01-31', '2027-02-28', '2027-03-01'];
    expect(habitStats(monthly, dates, '2027-03-31').streak).toBe(3);
  });
});

describe('repeating tasks', () => {
  const task = (repeat, repeatFrom, dueDate = repeatFrom) => ({ repeat, repeatFrom, dueDate });

  it.each([
    ['daily, on time', task('daily', '2027-03-13'), '2027-03-13', '2027-03-14'],
    ['daily, five days late', task('daily', '2027-03-01'), '2027-03-06', '2027-03-07'],
    ['weekly, done early', task('weekly', '2027-03-05'), '2027-03-03', '2027-03-12'],
    [
      'weekly, keeps its weekday when late',
      task('weekly', '2027-03-05'),
      '2027-03-20',
      '2027-03-26',
    ],
    ['monthly, into a short month', task('monthly', '2027-01-31'), '2027-01-31', '2027-02-28'],
    [
      'monthly, back to the 31st',
      task('monthly', '2027-01-31', '2027-02-28'),
      '2027-02-28',
      '2027-03-31',
    ],
  ])('%s', (_, input, today, expected) => {
    expect(nextDueDate(input, today)).toBe(expected);
  });
});

describe('goal progress', () => {
  const goal = { status: 'active', target: null, current: 0, milestones: [] };
  const milestones = [{ done: true }, { done: false }, { done: false }];

  it.each([
    ['nothing to measure', {}, null],
    ['a target', { target: 50, current: 12.5 }, 25],
    ['a target that was passed', { target: 50, current: 80 }, 100],
    ['almost there, never rounded up to done', { target: 1000, current: 999 }, 99],
    ['milestones', { milestones }, 33],
    ['a target before milestones', { target: 10, current: 5, milestones }, 50],
    ['marked as done', { status: 'done', target: 10 }, 100],
  ])('%s', (_, values, expected) => {
    expect(goalProgress({ ...goal, ...values })).toBe(expected);
  });
});
