import { describe, expect, it } from 'vitest';
import { useSignedInPeople } from './helpers.js';

const people = useSignedInPeople('dashboard');
const today = '2027-03-03'; // a Wednesday

const add = async (path, body) =>
  (await people.one.post(`/api/${path}`).send(body).expect(201)).body;
const getDay = async (person = people.one, date = today) =>
  (await person.get(`/api/dashboard?date=${date}`).expect(200)).body;
const names = (list) => list.map((item) => item.title ?? item.name);
const log = (habit, day) => people.one.put(`/api/habits/${habit.id}/logs/${day}`).expect(204);

describe('dashboard', () => {
  it('is empty for a new account', async () => {
    const day = await getDay();
    expect(day).toMatchObject({ tasks: { today: [], upcoming: [] }, goals: [] });
    expect(day.habits.today).toEqual([]);
    expect(day.habits.week).toHaveLength(7);
  });

  it('sorts tasks into today and the coming week', async () => {
    await add('tasks', { title: 'Late', dueDate: '2027-03-01' });
    await add('tasks', { title: 'Today', dueDate: today });
    await add('tasks', { title: 'In a week', dueDate: '2027-03-10' });
    await add('tasks', { title: 'Too far off', dueDate: '2027-03-11' });
    await add('tasks', { title: 'Any time' });
    const { tasks } = await getDay();
    expect(names(tasks.today)).toEqual(['Late', 'Today']);
    expect(names(tasks.upcoming)).toEqual(['In a week']);
  });

  it('keeps tasks finished today on the list, but not those from other days', async () => {
    const task = await add('tasks', { title: 'Water plants', dueDate: today, repeat: 'daily' });
    await people.one.post(`/api/tasks/${task.id}/complete`).send({ today });
    const { tasks } = await getDay();
    expect(tasks.today).toMatchObject([{ title: 'Water plants', status: 'done' }]);
    expect(tasks.upcoming).toMatchObject([{ title: 'Water plants', dueDate: '2027-03-04' }]);
    expect((await getDay(people.one, '2027-03-04')).tasks.today).toMatchObject([
      { status: 'open' },
    ]);
  });

  it('lists only the habits that belong to today', async () => {
    const start = { startDate: '2027-03-01' };
    await add('habits', { ...start, name: 'Every day', frequency: 'daily' });
    await add('habits', { ...start, name: 'Mondays', frequency: 'daily', daysOfWeek: [1] });
    const weekly = { ...start, frequency: 'weekly', timesPerPeriod: 1 };
    await add('habits', { ...weekly, name: 'Weekly, to do' });
    const met = await add('habits', { ...weekly, name: 'Weekly, met on Monday' });
    const doneToday = await add('habits', { ...weekly, name: 'Weekly, met today' });
    const archived = await add('habits', { ...start, name: 'Archived', frequency: 'daily' });
    await log(met, '2027-03-01');
    await log(doneToday, today);
    await people.one.patch(`/api/habits/${archived.id}`).send({ archived: true });
    expect(names((await getDay()).habits.today)).toEqual([
      'Every day',
      'Weekly, to do',
      'Weekly, met today',
    ]);
  });

  it('counts planned habits for each day of the week, from when each one began', async () => {
    const one = await add('habits', { name: 'A', frequency: 'daily', startDate: '2027-03-01' });
    await add('habits', { name: 'B', frequency: 'daily', startDate: '2027-03-02' });
    await log(one, '2027-03-01');
    await log(one, '2027-03-02');
    expect((await getDay()).habits.week.slice(-4)).toEqual([
      { date: '2027-02-28', planned: 0, done: 0 },
      { date: '2027-03-01', planned: 1, done: 1 },
      { date: '2027-03-02', planned: 2, done: 1 },
      { date: '2027-03-03', planned: 2, done: 0 },
    ]);
  });

  it('shows active goals, nearest target date first', async () => {
    const goal = { area: 'personal' };
    await add('goals', { ...goal, title: 'No date' });
    await add('goals', { ...goal, title: 'Later', dueDate: '2027-12-01' });
    await add('goals', { ...goal, title: 'Sooner', dueDate: '2027-04-01' });
    const done = await add('goals', { ...goal, title: 'Achieved' });
    await people.one.patch(`/api/goals/${done.id}`).send({ status: 'done' });
    expect(names((await getDay()).goals)).toEqual(['Sooner', 'Later', 'No date']);
  });

  it('shows each person only their own day', async () => {
    await add('tasks', { title: 'Private', dueDate: today });
    await add('goals', { title: 'Private', area: 'personal' });
    await add('habits', { name: 'Private', frequency: 'daily', startDate: today });
    const day = await getDay(people.two);
    expect([day.tasks.today, day.habits.today, day.goals]).toEqual([[], [], []]);
  });

  it('needs a real date', async () => {
    await people.one.get('/api/dashboard').expect(400);
    await people.one.get('/api/dashboard?date=2027-02-30').expect(400);
  });
});
