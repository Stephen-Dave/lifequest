import { describe, expect, it } from 'vitest';
import { useSignedInPeople } from './helpers.js';

const people = useSignedInPeople('planning');
const today = '2027-03-03';

const add = async (path, body) =>
  (await people.one.post(`/api/${path}`).send(body).expect(201)).body;
const list = async (path) => (await people.one.get(`/api/${path}`).expect(200)).body;

const newHabit = { name: 'Read', frequency: 'daily', startDate: '2027-03-01' };
const newGoal = { title: 'Read 12 books', area: 'learning', target: 12, unit: 'books' };

describe('tasks', () => {
  it('can be added, changed, listed by due date and deleted', async () => {
    const later = await add('tasks', { title: 'Later', dueDate: '2027-03-09' });
    await add('tasks', { title: 'Sooner', dueDate: '2027-03-04' });
    expect((await list('tasks')).map((t) => t.title)).toEqual(['Sooner', 'Later']);

    const changes = { title: 'Renamed', dueDate: null, priority: 'high' };
    const res = await people.one.patch(`/api/tasks/${later.id}`).send(changes).expect(200);
    expect(res.body).toMatchObject(changes);

    await people.one.delete(`/api/tasks/${later.id}`).expect(204);
    expect(await list('tasks')).toHaveLength(1);
  });

  it('creates one next copy when a repeating task is completed, even on a double tap', async () => {
    const task = await add('tasks', { title: 'Water plants', dueDate: today, repeat: 'daily' });
    const complete = () => people.one.post(`/api/tasks/${task.id}/complete`).send({ today });
    await Promise.all([complete(), complete()]);

    const open = await list('tasks');
    expect(open).toHaveLength(1);
    expect(open[0]).toMatchObject({ title: 'Water plants', dueDate: '2027-03-04' });
    expect((await list('tasks?status=done'))[0].completedOn).toBe(today);
  });

  it('removes the next copy when a completion is undone', async () => {
    const task = await add('tasks', { title: 'Water plants', dueDate: today, repeat: 'daily' });
    await people.one.post(`/api/tasks/${task.id}/complete`).send({ today }).expect(200);
    await people.one.post(`/api/tasks/${task.id}/reopen`).expect(200);
    expect((await list('tasks')).map((t) => t.id)).toEqual([task.id]);
  });

  it('needs a due date to repeat, when added or changed', async () => {
    const bad = { title: 'Water plants', repeat: 'daily' };
    const res = await people.one.post('/api/tasks').send(bad).expect(400);
    expect(res.body.error.fields.dueDate).toBeTruthy();
    const task = await add('tasks', { ...bad, dueDate: today });
    await people.one.patch(`/api/tasks/${task.id}`).send({ dueDate: null }).expect(400);
  });

  it.each([
    [{ title: ' ' }, 'title'],
    [{ title: 'x', dueDate: '2027-02-30' }, 'dueDate'],
    [{ title: 'x', priority: 'urgent' }, 'priority'],
    [{ title: 'x', userId: 'someone' }, 'form'],
  ])('explains bad input %j', async (body, field) => {
    const res = await people.one.post('/api/tasks').send(body).expect(400);
    expect(res.body.error.fields).toHaveProperty(field);
  });
});

describe('habits', () => {
  it('records a day once, reports the streak and can be corrected', async () => {
    const { id } = await add('habits', newHabit);
    for (const day of ['2027-03-01', '2027-03-02', today, today]) {
      await people.one.put(`/api/habits/${id}/logs/${day}`).expect(204);
    }
    const [habit] = await list(`habits?today=${today}`);
    expect(habit).toMatchObject({ streak: 3, recentDates: ['2027-03-01', '2027-03-02', today] });

    await people.one.delete(`/api/habits/${id}/logs/2027-03-02`).expect(204);
    expect((await list(`habits?today=${today}`))[0].streak).toBe(1);
  });

  it('keeps history when archived', async () => {
    const { id } = await add('habits', newHabit);
    await people.one.put(`/api/habits/${id}/logs/${today}`).expect(204);
    await people.one.patch(`/api/habits/${id}`).send({ archived: true }).expect(200);
    const [habit] = await list(`habits?today=${today}`);
    expect(habit).toMatchObject({ archived: true, streak: 1 });
  });

  it('refuses impossible days', async () => {
    const { id } = await add('habits', newHabit);
    await people.one.put(`/api/habits/${id}/logs/2027-02-30`).expect(400);
    await people.one.get('/api/habits').expect(400);
  });
});

describe('goals', () => {
  it('tracks progress and can be finished', async () => {
    const { id } = await add('goals', newGoal);
    const update = (body) => people.one.patch(`/api/goals/${id}`).send(body).expect(200);
    expect((await update({ current: 3 })).body.progress).toBe(25);
    expect((await update({ status: 'done' })).body.progress).toBe(100);
  });

  it('leaves its tasks behind when deleted', async () => {
    const goal = await add('goals', newGoal);
    await add('tasks', { title: 'Choose a book', goalId: goal.id });
    await people.one.delete(`/api/goals/${goal.id}`).expect(204);
    expect(await list('tasks')).toMatchObject([{ title: 'Choose a book', goalId: null }]);
  });
});

describe('privacy', () => {
  it('hides every record from another person', async () => {
    const task = await add('tasks', { title: 'Private' });
    const habit = await add('habits', newHabit);
    const goal = await add('goals', newGoal);
    const { two } = people;

    for (const path of ['tasks', 'goals', `habits?today=${today}`]) {
      expect((await two.get(`/api/${path}`).expect(200)).body).toEqual([]);
    }
    await two.patch(`/api/tasks/${task.id}`).send({ title: 'Changed' }).expect(404);
    await two.post(`/api/tasks/${task.id}/complete`).send({ today }).expect(404);
    await two.post(`/api/tasks/${task.id}/reopen`).expect(404);
    await two.delete(`/api/tasks/${task.id}`).expect(404);
    await two.patch(`/api/habits/${habit.id}`).send({ name: 'Changed' }).expect(404);
    await two.put(`/api/habits/${habit.id}/logs/${today}`).expect(404);
    await two.delete(`/api/habits/${habit.id}/logs/${today}`).expect(404);
    await two.patch(`/api/goals/${goal.id}`).send({ title: 'Changed' }).expect(404);
    await two.delete(`/api/goals/${goal.id}`).expect(404);
    await two.post('/api/tasks').send({ title: 'x', goalId: goal.id }).expect(400);
    expect(await list('tasks')).toMatchObject([{ title: 'Private', status: 'open' }]);
  });

  it('refuses signed-out requests and malformed IDs', async () => {
    const { default: request } = await import('supertest');
    for (const path of ['tasks', 'habits', 'goals']) {
      await request(people.app).get(`/api/${path}`).expect(401);
    }
    await people.one.delete('/api/tasks/not-an-id').expect(404);
  });
});
