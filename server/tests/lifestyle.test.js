import { describe, expect, it } from 'vitest';
import { fromPlainText } from '../src/lib/richText.js';
import { DailyLog } from '../src/modules/lifestyle/models.js';
import { useSignedInPeople } from './helpers.js';

const people = useSignedInPeople('lifestyle');
const url = '/api/lifestyle';
const wednesday = '2027-03-03';
const march = 'from=2027-03-01&to=2027-03-31';

const get = async (path, person = people.one) =>
  (await person.get(`${url}/${path}`).expect(200)).body;
const add = async (path, body) =>
  (await people.one.post(`${url}/${path}`).send(body).expect(201)).body;
const checkIn = (date, values) => people.one.put(`${url}/days/${date}`).send(values).expect(200);
const slept = (bedTime, wakeTime) => ({ bedTime, wakeTime });
const nothing = {
  mood: null,
  energy: null,
  bedTime: null,
  wakeTime: null,
  sleepMinutes: null,
  sleepQuality: null,
  screenMinutes: null,
};

describe('daily check-ins', () => {
  it('changes only what is sent, keeps one per day, and can clear a part', async () => {
    await checkIn(wednesday, { mood: 4 });
    await checkIn(wednesday, { ...slept('23:15', '06:45'), screenMinutes: 0 });
    const day = {
      ...nothing,
      date: wednesday,
      mood: 4,
      ...slept('23:15', '06:45'),
      sleepMinutes: 450,
      screenMinutes: 0,
    };
    expect(await get(`days?${march}`)).toEqual([day]);
    await checkIn(wednesday, { mood: null });
    expect(await get(`days?${march}`)).toEqual([{ ...day, mood: null }]);
  });

  it('keeps one check-in when saved twice at once', async () => {
    await Promise.all([checkIn(wednesday, { mood: 4 }), checkIn(wednesday, { energy: 2 })]);
    expect(await get(`days?${march}`)).toMatchObject([{ mood: 4, energy: 2 }]);
  });

  it.each([
    { mood: 0 },
    { mood: 6 },
    { energy: 2.5 },
    { screenMinutes: 1441 },
    { sleepMinutes: 480 },
    { bedTime: '24:00', wakeTime: '07:00' },
    { weight: 1 },
  ])('refuses %o', async (values) => {
    await people.one.put(`${url}/days/${wednesday}`).send(values).expect(400);
  });

  it.each([
    [slept('23:00', null), 'wakeTime'],
    [slept(null, '07:00'), 'bedTime'],
    [slept('07:00', '07:00'), 'wakeTime'],
    [{ bedTime: '23:00' }, 'wakeTime'],
  ])('needs both sleep times, and different ones: %o', async (values, field) => {
    const res = await people.one.put(`${url}/days/${wednesday}`).send(values).expect(400);
    expect(Object.keys(res.body.error.fields)).toEqual([field]);
  });

  it('keeps sleep recorded in hours until times replace it', async () => {
    await checkIn(wednesday, { mood: 3 });
    await DailyLog.updateOne({ date: wednesday }, { sleepMinutes: 400 });
    expect(await get(`days?${march}`)).toMatchObject([{ sleepMinutes: 400, bedTime: null }]);
    await checkIn(wednesday, slept('22:00', '06:00'));
    expect(await get(`days?${march}`)).toMatchObject([{ sleepMinutes: 480 }]);
  });

  it('refuses a day that does not exist', async () => {
    await people.one.put(`${url}/days/2027-02-30`).send({ mood: 3 }).expect(400);
  });

  it('averages a week over the days that were recorded', async () => {
    await checkIn('2027-02-28', { mood: 1, ...slept('01:00', '01:01') }); // the Sunday before
    await checkIn('2027-03-01', { mood: 4, ...slept('00:10', '07:10') });
    await checkIn('2027-03-02', { mood: 3 });
    await checkIn('2027-03-07', { mood: 4, ...slept('22:30', '06:35'), screenMinutes: 0 });
    const activity = { name: 'Run', kind: 'exercise', minutes: 30 };
    await add('activities', { ...activity, date: '2027-03-01' });
    await add('activities', { ...activity, date: '2027-03-07' });
    await add('activities', { ...activity, kind: 'recreation', date: wednesday });
    await add('activities', { ...activity, date: '2027-03-08' }); // the Monday after

    const week = await get(`week?date=${wednesday}`);
    // Mood is 11 ÷ 3 = 3.67. Sleep is 905 ÷ 2 = 452.5.
    expect(week).toMatchObject({
      start: '2027-03-01',
      averages: { mood: 3.7, energy: null, sleepMinutes: 452.5, screenMinutes: 0 },
      exerciseMinutes: 60,
      recreationMinutes: 30,
    });
    expect(week.days.map((day) => day.mood)).toEqual([4, 3, null, null, null, null, 4]);
  });

  it('appears on the dashboard', async () => {
    const day = async () =>
      (await people.one.get(`/api/dashboard?date=${wednesday}`).expect(200)).body.checkIn;
    expect(await day()).toEqual({ ...nothing, date: wednesday });
    await checkIn(wednesday, { mood: 5 });
    expect(await day()).toMatchObject({ mood: 5 });
  });
});

describe('activities', () => {
  it('lists a period with totals, and follows corrections', async () => {
    const walk = await add('activities', {
      date: wednesday,
      kind: 'exercise',
      name: 'Walk',
      minutes: 40,
    });
    const game = { date: '2027-03-05', kind: 'recreation', name: 'Board game', minutes: 90 };
    await add('activities', game);
    await add('activities', { ...game, date: '2027-04-01' });
    expect(await get(`activities?${march}`)).toMatchObject({
      exerciseMinutes: 40,
      recreationMinutes: 90,
      activities: [{ name: 'Board game' }, { name: 'Walk' }],
    });
    await people.one.patch(`${url}/activities/${walk.id}`).send({ minutes: 50 }).expect(200);
    expect(await get(`activities?${march}`)).toMatchObject({ exerciseMinutes: 50 });
    await people.one.delete(`${url}/activities/${walk.id}`).expect(204);
    expect(await get(`activities?${march}`)).toMatchObject({ exerciseMinutes: 0 });
  });

  it('needs a name and a length', async () => {
    const body = { date: wednesday, kind: 'exercise', name: ' ', minutes: 0 };
    const res = await people.one.post(`${url}/activities`).send(body).expect(400);
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['minutes', 'name']);
  });
});

describe('journal', () => {
  it('writes, edits and deletes entries', async () => {
    const body = fromPlainText('A quiet day.');
    const entry = await add('journal', { date: wednesday, body });
    expect(entry).toMatchObject({ title: '', body });
    await people.one.patch(`${url}/journal/${entry.id}`).send({ title: 'Rest' }).expect(200);
    expect(await get(`journal?${march}`)).toMatchObject([{ title: 'Rest', body }]);
    await people.one.delete(`${url}/journal/${entry.id}`).expect(204);
    expect(await get(`journal?${march}`)).toEqual([]);
  });

  it('needs some text', async () => {
    const entry = { date: wednesday, title: 'Only a title', body: fromPlainText(' ') };
    const res = await people.one.post(`${url}/journal`).send(entry).expect(400);
    expect(res.body.error.fields).toEqual({ body: 'Write something first.' });
  });
});

describe('privacy', () => {
  it('hides everything from other people', async () => {
    await checkIn(wednesday, { mood: 2 });
    const activity = { date: wednesday, kind: 'exercise', name: 'Walk', minutes: 40 };
    const { id: activityId } = await add('activities', activity);
    const body = fromPlainText('Private');
    const { id: entryId } = await add('journal', { date: wednesday, body });

    const other = people.two;
    expect(await get(`days?${march}`, other)).toEqual([]);
    expect((await get(`activities?${march}`, other)).activities).toEqual([]);
    expect(await get(`journal?${march}`, other)).toEqual([]);
    await other.put(`${url}/days/${wednesday}`).send({ mood: 5 }).expect(200);
    await other.patch(`${url}/activities/${activityId}`).send({ minutes: 1 }).expect(404);
    await other.delete(`${url}/activities/${activityId}`).expect(404);
    await other.patch(`${url}/journal/${entryId}`).send({ title: 'Mine' }).expect(404);
    await other.delete(`${url}/journal/${entryId}`).expect(404);
    expect(await get(`days?${march}`)).toMatchObject([{ mood: 2 }]);
  });

  it('needs sign-in', async () => {
    await people.one.post('/api/auth/logout').expect(204);
    await people.one.get(`${url}/journal?${march}`).expect(401);
  });
});
