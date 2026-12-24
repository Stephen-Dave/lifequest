import { describe, expect, it } from 'vitest';
import { fromPlainText } from '../src/lib/richText.js';
import { useSignedInPeople } from './helpers.js';

const people = useSignedInPeople('entertainment');
const url = '/api/entertainment/items';
const day = '2027-03-03';

const add = async (values) =>
  (
    await people.one
      .post(url)
      .send({ type: 'movie', title: 'A Film', ...values })
      .expect(201)
  ).body;
const list = async (person = people.one) => (await person.get(url).expect(200)).body;
const change = async (id, values) =>
  (await people.one.patch(`${url}/${id}`).send(values).expect(200)).body;

describe('entertainment', () => {
  it('starts on the list with nothing filled in', async () => {
    expect(await add()).toEqual({
      id: expect.any(String),
      type: 'movie',
      title: 'A Film',
      creator: '',
      status: 'planned',
      total: null,
      completed: 0,
      progress: null,
      rating: null,
      favourite: false,
      finishedOn: null,
      noteCount: 0,
    });
  });

  it('keeps a finish date only while finished', async () => {
    const { id } = await add();
    const done = { status: 'done', finishedOn: day, rating: 4, favourite: true };
    expect(await change(id, done)).toMatchObject(done);
    expect(await change(id, { status: 'active' })).toMatchObject({ finishedOn: null, rating: 4 });
    expect(await change(id, { finishedOn: day })).toMatchObject({ finishedOn: null });
    expect(await change(id, { status: 'done' })).toMatchObject({ finishedOn: null });
  });

  it('works out progress through a series, with or without a total', async () => {
    const { id } = await add({ type: 'series', completed: 3 });
    expect((await list())[0]).toMatchObject({ completed: 3, progress: null });
    expect(await change(id, { total: 8 })).toMatchObject({ progress: 37 });
    const res = await people.one.patch(`${url}/${id}`).send({ completed: 9 }).expect(400);
    expect(res.body.error.fields).toHaveProperty('completed');
  });

  it('lists the most recently finished first', async () => {
    await add({ title: 'Older', status: 'done', finishedOn: '2020-01-01' });
    await add({ title: 'Newer', status: 'done', finishedOn: '2020-02-01' });
    expect((await list()).map((item) => item.title)).toEqual(['Newer', 'Older']);
  });

  it.each([
    { title: ' ' },
    { type: 'book' },
    { rating: 0 },
    { rating: 6 },
    { rating: 2.5 },
    { total: 0 },
    { completed: -1 },
    { finishedOn: '2027-02-30' },
    { link: 'x' },
  ])('refuses %o', async (values) => {
    await people.one
      .post(url)
      .send({ type: 'movie', title: 'A Film', ...values })
      .expect(400);
  });

  it('keeps notes with the item, and removes them with it', async () => {
    const { id } = await add();
    const body = fromPlainText('Loved the ending');
    const note = (await people.one.post(`${url}/${id}/notes`).send({ body, date: day }).expect(201))
      .body;
    const path = `${url}/${id}/notes/${note.id}`;
    await people.one
      .patch(path)
      .send({ body: fromPlainText('Better') })
      .expect(200);
    const read = async () => (await people.one.get(`${url}/${id}`).expect(200)).body;
    expect((await read()).notes).toEqual([
      { id: note.id, date: day, body: fromPlainText('Better') },
    ]);
    await people.one.delete(path).expect(204);
    expect((await read()).notes).toEqual([]);
    await people.one.delete(`${url}/${id}`).expect(204);
    await people.one.get(`${url}/${id}`).expect(404);
  });

  it('appears on the dashboard', async () => {
    await add();
    await add({ title: 'Now', status: 'active' });
    const res = await people.one.get(`/api/dashboard?date=${day}`).expect(200);
    expect(res.body.entertainment).toMatchObject({ active: [{ title: 'Now' }], plannedCount: 1 });
  });

  it('is private, and needs sign-in', async () => {
    const { id } = await add();
    expect(await list(people.two)).toEqual([]);
    await people.two.get(`${url}/${id}`).expect(404);
    await people.two.patch(`${url}/${id}`).send({ rating: 1 }).expect(404);
    await people.two.delete(`${url}/${id}`).expect(404);
    const note = { body: fromPlainText('Hi'), date: day };
    await people.two.post(`${url}/${id}/notes`).send(note).expect(404);
    await people.two.post('/api/auth/logout').expect(204);
    await people.two.get(url).expect(401);
  });
});
