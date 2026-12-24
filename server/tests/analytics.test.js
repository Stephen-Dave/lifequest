import { describe, expect, it } from 'vitest';
import { findInsights } from '../src/modules/analytics/insights.js';
import { findPeriod } from '../src/modules/analytics/periods.js';
import { useSignedInPeople } from './helpers.js';

const people = useSignedInPeople('analytics');
const post = async (path, body) =>
  (await people.one.post(`/api/${path}`).send(body).expect(201)).body;
const report = async (period, date, today = date, person = people.one) =>
  (
    await person
      .get(`/api/analytics/report?period=${period}&date=${date}&today=${today}`)
      .expect(200)
  ).body;

describe('periods', () => {
  it('compares a finished period with the whole one before', () => {
    expect(findPeriod('week', '2027-03-03', '2027-04-01')).toEqual({
      from: '2027-03-01',
      to: '2027-03-07',
      end: '2027-03-07',
      isPartial: false,
      previous: { from: '2027-02-22', to: '2027-02-28' },
    });
    expect(findPeriod('month', '2027-02-10', '2027-04-01').previous).toEqual({
      from: '2027-01-01',
      to: '2027-01-31',
    });
    expect(findPeriod('day', '2027-03-01', '2027-03-01')).toMatchObject({
      isPartial: false,
      previous: { from: '2027-02-28', to: '2027-02-28' },
    });
  });

  it('compares an unfinished one with the same number of days', () => {
    expect(findPeriod('week', '2027-03-03', '2027-03-03')).toMatchObject({
      to: '2027-03-03',
      isPartial: true,
      previous: { from: '2027-02-22', to: '2027-02-24' },
    });
    // 30 March has no match in February, so the whole month is used.
    expect(findPeriod('month', '2027-03-30', '2027-03-30').previous.to).toBe('2027-02-28');
  });
});

describe('report', () => {
  /** One worked example: Monday 1 to Wednesday 3 March, and Monday 22 February before it. */
  async function record() {
    const { id: itemId } = await post('learning/items', { type: 'book', title: 'A Book' });
    for (const [date, minutes] of [
      ['2027-02-22', 20],
      ['2027-02-25', 500], // after the matching days
      ['2027-03-01', 45],
      ['2027-03-03', 30],
    ]) {
      await post('learning/sessions', { itemId, date, minutes });
    }
    const habit = await post('habits', {
      name: 'Stretch',
      frequency: 'daily',
      startDate: '2027-02-01',
    });
    for (const date of ['2027-02-22', '2027-03-01', '2027-03-02']) {
      await people.one.put(`/api/habits/${habit.id}/logs/${date}`).expect(204);
    }
    const task = await post('tasks', { title: 'A task' });
    await people.one
      .post(`/api/tasks/${task.id}/complete`)
      .send({ today: '2027-03-02' })
      .expect(200);
    const categories = (await people.one.get('/api/finance/categories').expect(200)).body;
    const spend = (type, amount, date) =>
      post('finance/transactions', {
        type,
        amount,
        date,
        categoryId: categories.find((category) => category.type === type).id,
      });
    await spend('expense', 100050, '2027-02-24');
    await spend('expense', 50025, '2027-03-01');
    await spend('expense', 10000, '2027-03-02');
    await spend('income', 900000, '2027-03-02');
    const day = (date, values) =>
      people.one.put(`/api/lifestyle/days/${date}`).send(values).expect(200);
    await day('2027-03-01', { mood: 4, bedTime: '23:00', wakeTime: '06:00' });
    await day('2027-03-03', { mood: 5, bedTime: '22:00', wakeTime: '06:00' });
    await post('lifestyle/activities', {
      date: '2027-03-03',
      kind: 'exercise',
      name: 'Walk',
      minutes: 40,
    });
    await post('entertainment/items', {
      type: 'movie',
      title: 'A Film',
      status: 'done',
      finishedOn: '2027-03-02',
    });
  }

  it('matches the example worked out by hand', async () => {
    await record();
    const week = await report('week', '2027-03-03');
    expect(week).toMatchObject({ from: '2027-03-01', to: '2027-03-03', hasRecords: true });
    expect(week.now).toEqual({
      tasksDone: 1,
      habitsPlanned: 3,
      habitsDone: 2,
      habitShare: 67,
      learningMinutes: 75,
      income: 900000,
      expenses: 60025,
      saved: 0,
      exerciseMinutes: 40,
      recreationMinutes: 0,
      finished: 1,
      mood: 4.5,
      energy: null,
      sleepMinutes: 450,
      screenMinutes: null,
    });
    expect(week.before).toMatchObject({
      learningMinutes: 20,
      habitShare: 33,
      expenses: 100050,
      mood: null,
    });
    expect(week.days.map((day) => day.learningMinutes)).toEqual([45, 0, 30]);
    expect(week.insights).toEqual([
      { kind: 'habitsUp', share: 67, before: 33 },
      { kind: 'learningUp', minutes: 75, more: 55 },
      { kind: 'spending', expenses: 60025, change: -40025 },
    ]);
  });

  it('agrees with the figures each module gives', async () => {
    await record();
    const get = async (path) => (await people.one.get(`/api/${path}`).expect(200)).body;
    const { now } = await report('month', '2027-03-03', '2027-04-01');
    const finance = await get('finance/summary?month=2027-03');
    expect([now.income, now.expenses, now.saved]).toEqual([
      finance.income,
      finance.expenses,
      finance.saved,
    ]);
    const week = await report('week', '2027-02-25', '2027-04-01');
    expect(week.now.learningMinutes).toBe((await get('learning/sessions?week=2027-02-25')).minutes);
    const lifestyle = await get('lifestyle/week?date=2027-03-03');
    expect((await report('week', '2027-03-03', '2027-04-01')).now).toMatchObject({
      mood: lifestyle.averages.mood,
      sleepMinutes: lifestyle.averages.sleepMinutes,
      exerciseMinutes: lifestyle.exerciseMinutes,
    });
  });

  it('gives twelve weeks of trends ending today', async () => {
    await record();
    const res = await people.one.get('/api/analytics/trends?today=2027-03-03').expect(200);
    expect(res.body).toHaveLength(12);
    expect(res.body[0].start).toBe('2026-12-14');
    expect(res.body.slice(-2)).toMatchObject([
      { start: '2027-02-22', learningMinutes: 520 },
      { start: '2027-03-01', learningMinutes: 75, mood: 4.5 },
    ]);
  });

  it('is empty for someone else, and for a period with nothing in it', async () => {
    await record();
    const other = await report('week', '2027-03-03', '2027-03-03', people.two);
    expect(other).toMatchObject({ hasRecords: false, insights: [] });
    expect((await report('day', '2026-01-01')).hasRecords).toBe(false);
  });

  it.each([
    'period=year&date=2027-03-03&today=2027-03-03',
    'period=week&date=2027-03-04&today=2027-03-03',
    'period=week&date=2027-02-30&today=2027-03-03',
  ])('refuses %s', async (query) => {
    await people.one.get(`/api/analytics/report?${query}`).expect(400);
  });

  it('needs sign-in', async () => {
    await people.one.post('/api/auth/logout').expect(204);
    await people.one.get('/api/analytics/trends?today=2027-03-03').expect(401);
  });
});

describe('patterns', () => {
  const quiet = { habitShare: null, learningMinutes: 0, expenses: 0 };
  const day = (mood, sleepMinutes, exerciseMinutes = 0) => ({
    mood,
    sleepMinutes,
    exerciseMinutes,
  });
  const find = (days) => findInsights(quiet, quiet, days);

  it('needs enough days on both sides', () => {
    const good = Array(4).fill(day(5, 480));
    expect(find([...good, ...Array(3).fill(day(3, 300))])).toEqual([]);
    expect(find([...good, ...Array(4).fill(day(3, 300))])).toEqual([
      { kind: 'sleepAndMood', mood: 5, otherMood: 3, days: 4, otherDays: 4 },
    ]);
  });

  it('leaves out small gaps and days without a mood', () => {
    const same = [...Array(4).fill(day(4, 480)), ...Array(4).fill(day(4, 300))];
    expect(find(same)).toEqual([]);
    expect(find([...Array(4).fill(day(5, 480)), ...Array(4).fill(day(null, 300))])).toEqual([]);
  });
});
