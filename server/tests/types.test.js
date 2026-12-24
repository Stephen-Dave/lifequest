import { describe, expect, it } from 'vitest';
import { useSignedInPeople } from './helpers.js';

const people = useSignedInPeople('types');
const url = '/api/types';
const addType = async (area, name, person = people.one) =>
  (await person.post(url).send({ area, name }).expect(201)).body;
const list = async (person = people.one) => (await person.get(url).expect(200)).body;

describe('own types', () => {
  it('adds, renames, archives and restores', async () => {
    const type = await addType('learning', ' Magazine ');
    expect(type).toEqual({
      id: expect.any(String),
      area: 'learning',
      name: 'Magazine',
      archived: false,
    });
    const change = (values) => people.one.patch(`${url}/${type.id}`).send(values).expect(200);
    await change({ name: 'Magazines' });
    await change({ archived: true });
    expect(await list()).toEqual([{ ...type, name: 'Magazines', archived: true }]);
    await change({ archived: false });
    expect(await list()).toMatchObject([{ archived: false }]);
  });

  it('refuses a repeat in the same area only', async () => {
    await addType('learning', 'Comedy');
    const repeat = { area: 'learning', name: 'comedy' };
    const res = await people.one.post(url).send(repeat).expect(400);
    expect(res.body.error.fields).toEqual({ name: 'You already have this type.' });
    await addType('entertainment', 'Comedy');
  });

  it.each([{ name: ' ' }, { name: 'x'.repeat(41) }, { area: 'finance' }])(
    'refuses %o',
    async (values) => {
      await people.one
        .post(url)
        .send({ area: 'learning', name: 'Ok', ...values })
        .expect(400);
    },
  );

  it.each(['learning', 'entertainment'])('can be used in %s, by its owner only', async (area) => {
    const items = `/api/${area}/items`;
    const [mine, theirs] = [await addType(area, 'Mine'), await addType(area, 'Theirs', people.two)];
    const wrongArea = await addType(area === 'learning' ? 'entertainment' : 'learning', 'Wrong');
    const send = (type) => people.one.post(items).send({ type, title: 'Something' });
    const item = (await send(mine.id).expect(201)).body;
    expect(item.type).toBe(mine.id);
    for (const type of [theirs.id, wrongArea.id, 'f'.repeat(24), 'nonsense']) {
      const res = await send(type).expect(400);
      expect(res.body.error.fields).toEqual({ type: 'Choose a type.' });
      await people.one.patch(`${items}/${item.id}`).send({ type }).expect(400);
    }
    // Archiving a type leaves what already uses it alone.
    await people.one.patch(`${url}/${mine.id}`).send({ archived: true }).expect(200);
    const edit = { type: mine.id, title: 'Renamed' };
    await people.one.patch(`${items}/${item.id}`).send(edit).expect(200);
  });

  it('counts learning time under its own type', async () => {
    const { id: type } = await addType('learning', 'Magazine');
    const res = await people.one
      .post('/api/learning/items')
      .send({ type, title: 'Issue one' })
      .expect(201);
    const session = { itemId: res.body.id, date: '2027-03-03', minutes: 20 };
    await people.one.post('/api/learning/sessions').send(session).expect(201);
    const week = await people.one.get('/api/learning/sessions?week=2027-03-03').expect(200);
    expect(week.body.types).toEqual([{ type, minutes: 20 }]);
  });

  it('is private, and needs sign-in', async () => {
    const { id } = await addType('learning', 'Magazine');
    expect(await list(people.two)).toEqual([]);
    await people.two.patch(`${url}/${id}`).send({ name: 'Taken' }).expect(404);
    await people.two.post('/api/auth/logout').expect(204);
    await people.two.get(url).expect(401);
  });
});
