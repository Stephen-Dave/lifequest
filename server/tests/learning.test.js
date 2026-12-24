import { describe, expect, it } from 'vitest';
import { fromPlainText } from '../src/lib/richText.js';
import { LearningItem } from '../src/modules/learning/models.js';
import { useSignedInPeople } from './helpers.js';

const people = useSignedInPeople('learning');
const url = '/api/learning';
const write = fromPlainText;
const read = (body) => body.map(({ runs }) => runs.map((run) => run.text).join('')).join('\n');
const wednesday = '2027-03-03';

const add = async (path, body) =>
  (await people.one.post(`${url}/${path}`).send(body).expect(201)).body;
const get = async (path, person = people.one) => (await person.get(`${url}/${path}`)).body;
const addBook = (values) => add('items', { type: 'book', title: 'A book', ...values });
const log = (item, date, minutes) => add('sessions', { itemId: item.id, date, minutes });

describe('learning items', () => {
  it('starts planned, with no time and no progress', async () => {
    await addBook({ creator: 'An Author' });
    expect(await get('items')).toMatchObject([
      { creator: 'An Author', status: 'planned', progress: null, totalMinutes: 0, noteCount: 0 },
    ]);
  });

  it('updates only the fields that are sent', async () => {
    const book = await addBook({ status: 'active', progress: 40 });
    const { body } = await people.one.patch(`${url}/items/${book.id}`).send({ status: 'done' });
    expect(body).toMatchObject({ title: 'A book', status: 'done', progress: 40 });
  });

  it.each([
    ['title', { title: ' ' }],
    ['type', { type: 'game' }],
    ['progress', { progress: 101 }],
    ['progress', { progress: 1.5 }],
  ])('rejects a bad %s', async (field, values) => {
    const body = { type: 'book', title: 'A book', ...values };
    const res = await people.one.post(`${url}/items`).send(body).expect(400);
    expect(Object.keys(res.body.error.fields)).toEqual([field]);
  });

  it('lists what was worked on or added most recently first', async () => {
    const old = await addBook({ title: 'Worked on long ago' });
    const recent = await addBook({ title: 'Worked on last' });
    await addBook({ title: 'Just added' });
    await log(old, '2020-01-01', 10);
    await log(recent, '2099-01-01', 10);
    expect((await get('items')).map((item) => item.title)).toEqual([
      'Worked on last',
      'Just added',
      'Worked on long ago',
    ]);
  });

  it('deletes an item with its sessions, and nothing else', async () => {
    const book = await addBook();
    const other = await addBook({ title: 'Other' });
    await log(book, wednesday, 30);
    await log(other, wednesday, 5);
    await people.one.delete(`${url}/items/${book.id}`).expect(204);
    await people.one.get(`${url}/items/${book.id}`).expect(404);
    expect(await get(`sessions?week=${wednesday}`)).toMatchObject({
      minutes: 5,
      sessions: [{ itemTitle: 'Other' }],
    });
  });
});

describe('progress', () => {
  it('is worked out from pages or minutes', async () => {
    const book = await addBook({ total: 300, completed: 100 });
    expect(book).toMatchObject({ progress: 33, total: 300, completed: 100 });
    const podcast = await add('items', { type: 'podcast', title: 'A show', total: 90 });
    expect(podcast.progress).toBe(0);
    const { body } = await people.one
      .patch(`${url}/items/${podcast.id}`)
      .send({ completed: 90 })
      .expect(200);
    expect(body.progress).toBe(100);
  });

  it.each(['chapters', 'modules', 'classes'])('can count %s instead', async (measure) => {
    const item = await add('items', {
      type: 'course',
      title: 'C',
      measure,
      total: 8,
      completed: 2,
    });
    expect(item).toMatchObject({ measure, progress: 25 });
  });

  it('keeps a percentage entered by hand until there is a total', async () => {
    const book = await addBook({ progress: 40 });
    expect(book.progress).toBe(40);
    const { body } = await people.one.patch(`${url}/items/${book.id}`).send({ total: 200 });
    expect(body.progress).toBe(0);
  });

  it('cannot go past the end, even when only the total changes', async () => {
    const book = await addBook({ total: 300, completed: 200 });
    const res = await people.one.patch(`${url}/items/${book.id}`).send({ total: 100 }).expect(400);
    expect(Object.keys(res.body.error.fields)).toEqual(['completed']);
    expect(await get(`items/${book.id}`)).toMatchObject({ total: 300 });
  });

  it('can move on when time is logged, and saves neither if it is wrong', async () => {
    const video = await add('items', { type: 'video', title: 'A talk', total: 60 });
    const session = { itemId: video.id, date: wednesday, minutes: 30 };
    await people.one
      .post(`${url}/sessions`)
      .send({ ...session, completed: 61 })
      .expect(400);
    expect(await get(`items/${video.id}`)).toMatchObject({ sessionCount: 0, status: 'planned' });
    await add('sessions', { ...session, completed: 30 });
    expect(await get(`items/${video.id}`)).toMatchObject({
      progress: 50,
      totalMinutes: 30,
      status: 'active',
    });
    await add('sessions', session);
    expect(await get(`items/${video.id}`)).toMatchObject({ progress: 50, totalMinutes: 60 });
  });
});

describe('notes', () => {
  it('adds, edits and deletes, showing the newest first', async () => {
    const book = await addBook();
    const path = `items/${book.id}/notes`;
    const first = await add(path, { body: write('First'), date: '2027-03-01' });
    await add(path, { body: write('Second'), date: '2027-03-02' });
    await add(path, { body: write('Later that day'), date: '2027-03-02' });
    await people.one
      .patch(`${url}/${path}/${first.id}`)
      .send({ body: write('Edited') })
      .expect(200);
    const texts = async () => (await get(`items/${book.id}`)).notes.map((note) => read(note.body));
    expect(await texts()).toEqual(['Later that day', 'Second', 'Edited']);
    await people.one.delete(`${url}/${path}/${first.id}`).expect(204);
    await people.one.delete(`${url}/${path}/${first.id}`).expect(404);
    expect(await texts()).toEqual(['Later that day', 'Second']);
  });

  it('keeps formatting, and refuses anything else', async () => {
    const book = await addBook();
    const path = `items/${book.id}/notes`;
    const body = [
      { type: 'paragraph', align: 'justify', runs: [{ text: 'Plain', bold: false }] },
      { type: 'bullet', align: 'left', runs: [{ text: '<b>Bold</b>', bold: true }] },
      { type: 'number', align: 'center', runs: [] },
    ];
    expect((await add(path, { body, date: wednesday })).body).toEqual(body);
    for (const bad of [
      'text',
      [{ ...body[0], type: 'script' }],
      [{ ...body[0], onclick: 'x' }],
      [{ ...body[0], align: 'left;color:red' }],
      write('x'.repeat(20_001)),
    ]) {
      const note = { body: bad, date: wednesday };
      await people.one.post(`${url}/${path}`).send(note).expect(400);
    }
  });

  it('still shows notes written before formatting', async () => {
    const book = await addBook();
    const old = { text: 'One\nTwo', date: wednesday };
    await LearningItem.updateOne({ _id: book.id }, { $push: { notes: old } });
    const [note] = (await get(`items/${book.id}`)).notes;
    expect(read(note.body)).toBe('One\nTwo');
    const path = `items/${book.id}/notes/${note.id}`;
    await people.one
      .patch(`${url}/${path}`)
      .send({ body: write('Three') })
      .expect(200);
    expect(read((await get(`items/${book.id}`)).notes[0].body)).toBe('Three');
  });

  it('needs some text', async () => {
    const book = await addBook();
    const note = { body: write(' '), date: wednesday };
    await people.one.post(`${url}/items/${book.id}/notes`).send(note).expect(400);
  });
});

describe('learning time', () => {
  it('totals each item, and follows corrections', async () => {
    const book = await addBook();
    const session = await log(book, '2027-03-01', 30);
    await log(book, wednesday, 45);
    expect(await get('items')).toMatchObject([
      { totalMinutes: 75, sessionCount: 2, lastSessionOn: wednesday },
    ]);
    await people.one.patch(`${url}/sessions/${session.id}`).send({ minutes: 20 }).expect(200);
    expect(await get(`items/${book.id}`)).toMatchObject({ totalMinutes: 65 });
    await people.one.delete(`${url}/sessions/${session.id}`).expect(204);
    expect(await get(`items/${book.id}`)).toMatchObject({ totalMinutes: 45, sessionCount: 1 });
  });

  it('totals a Monday-to-Sunday week by day and by type', async () => {
    const book = await addBook();
    const piano = await add('items', { type: 'music', title: 'Piano' });
    await log(book, '2027-02-28', 500); // the Sunday before
    await log(book, '2027-03-01', 30);
    await log(piano, '2027-03-01', 15);
    await log(piano, '2027-03-07', 60);
    await log(book, '2027-03-08', 500); // the Monday after
    const week = await get(`sessions?week=${wednesday}`);
    expect(week).toMatchObject({ start: '2027-03-01', minutes: 105 });
    expect(week.days.map((day) => day.minutes)).toEqual([45, 0, 0, 0, 0, 0, 60]);
    expect(week.types).toEqual([
      { type: 'book', minutes: 30 },
      { type: 'music', minutes: 75 },
    ]);
    expect(week.sessions).toHaveLength(3);
    expect(week.sessions[0]).toMatchObject({ itemTitle: 'Piano', date: '2027-03-07' });
  });

  it('makes a planned item active, but leaves a finished one alone', async () => {
    const planned = await addBook();
    const done = await addBook({ status: 'done' });
    await log(planned, wednesday, 10);
    await log(done, wednesday, 10);
    expect(await get(`items/${planned.id}`)).toMatchObject({ status: 'active' });
    expect(await get(`items/${done.id}`)).toMatchObject({ status: 'done' });
  });

  it.each([0, 1441, 1.5, '30'])('rejects %s minutes', async (minutes) => {
    const book = await addBook();
    const body = { itemId: book.id, date: wednesday, minutes };
    const res = await people.one.post(`${url}/sessions`).send(body).expect(400);
    expect(Object.keys(res.body.error.fields)).toEqual(['minutes']);
  });

  it('appears on the dashboard', async () => {
    const book = await addBook();
    await addBook({ title: 'Not started' });
    await log(book, '2027-03-01', 30);
    const { body } = await people.one.get(`/api/dashboard?date=${wednesday}`).expect(200);
    expect(body.learning).toMatchObject({ weekMinutes: 30, active: [{ title: 'A book' }] });
  });
});

describe('privacy', () => {
  it('hides everything from other people', async () => {
    const book = await addBook();
    const session = await log(book, wednesday, 30);
    const note = await add(`items/${book.id}/notes`, { body: write('Private'), date: wednesday });
    const other = people.two;
    expect(await get('items', other)).toEqual([]);
    expect(await get(`sessions?week=${wednesday}`, other)).toMatchObject({ sessions: [] });

    const item = `${url}/items/${book.id}`;
    await other.get(item).expect(404);
    await other.patch(item).send({ title: 'Mine' }).expect(404);
    await other.delete(item).expect(404);
    await other
      .post(`${item}/notes`)
      .send({ body: write('Hi'), date: wednesday })
      .expect(404);
    await other
      .patch(`${item}/notes/${note.id}`)
      .send({ body: write('Hi') })
      .expect(404);
    await other.delete(`${item}/notes/${note.id}`).expect(404);
    await other.patch(`${url}/sessions/${session.id}`).send({ minutes: 1 }).expect(404);
    await other.delete(`${url}/sessions/${session.id}`).expect(404);
    const body = { itemId: book.id, date: wednesday, minutes: 5 };
    await other.post(`${url}/sessions`).send(body).expect(400);

    expect(await get(`items/${book.id}`)).toMatchObject({ totalMinutes: 30, noteCount: 1 });
  });
});
