import mongoose from 'mongoose';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { cleanJpeg } from '../src/modules/circle/jpeg.js';
import { Invite, Message, Picture, Share } from '../src/modules/circle/models.js';
import { useSignedInPeople } from './helpers.js';

const people = useSignedInPeople('circle');
const today = '2027-03-03';
const url = '/api/circle';
const absent = 'a'.repeat(24);

const invite = async (person = people.one) =>
  (await person.post(`${url}/invites`).expect(201)).body.token;
const accept = (person, token) => person.post(`${url}/invites/${token}/accept`);
const list = async (person) => (await person.get(url).expect(200)).body;

/** Connects `one` and `two`, and returns the path both use for each other. */
async function connect() {
  const { body } = await accept(people.two, await invite()).expect(200);
  return `${url}/friends/${body.id}`;
}

async function addStranger() {
  const stranger = request.agent(people.app);
  await stranger
    .post('/api/auth/register')
    .send({ name: 'three', email: 'three@example.com', password: 'a long password' })
    .expect(201);
  return stranger;
}

const segment = (marker, ...bytes) => [0xff, marker, 0, bytes.length + 2, ...bytes];
const text = (value) => [...Buffer.from(value)];
const sizeOf = (width, height) =>
  segment(0xc0, 8, height >> 8, height & 255, width >> 8, width & 255, 1, 1, 0x11, 0);
const scan = [...segment(0xda, 1, 1, 0, 0, 63, 0), 1, 2, 0xff, 0x00, 3, 0xff, 0xd0, 4];
const end = [0xff, 0xd9];
const jpeg = (...parts) => Buffer.from([0xff, 0xd8, ...parts.flat()]);
const photo = jpeg(
  segment(0xe1, ...text('Exif GPS here')),
  segment(0xfe, ...text('a comment')),
  sizeOf(640, 480),
  scan,
  end,
  text('hidden after the end'),
);
const cleanPhoto = jpeg(sizeOf(640, 480), scan, end);

describe('pictures', () => {
  it('keeps only what is needed to draw the picture', () => {
    expect(cleanJpeg(photo)).toEqual({ width: 640, height: 480, data: cleanPhoto });
  });

  it('keeps every scan of a picture that loads in steps', () => {
    const steps = jpeg(sizeOf(10, 10), scan, segment(0xc4, 1, 2), scan, end);
    expect(cleanJpeg(steps).data).toEqual(steps);
  });

  it.each([
    ['nothing', Buffer.alloc(0)],
    ['another format', Buffer.from('<svg onload="alert(1)">')],
    ['one cut short', photo.subarray(0, 30)],
    ['one with no end', jpeg(sizeOf(10, 10), scan)],
    ['one with no picture', jpeg(sizeOf(10, 10), end)],
    ['a very large one', jpeg(sizeOf(20000, 10), scan, end)],
    ['no body', undefined],
  ])('refuses %s', (_, data) => {
    expect(cleanJpeg(data)).toBeNull();
  });
});

describe('invites', () => {
  it('connects two people, once', async () => {
    await people.two.patch('/api/me').send({ avatar: 'fox' }).expect(200);
    const token = await invite();
    expect(await list(people.one)).toEqual({ friends: [], inviteCount: 1 });
    const { body } = await people.two.get(`${url}/invites/${token}`).expect(200);
    expect(body).toEqual({ name: 'one', avatar: null, friendId: null });

    const { id } = (await accept(people.two, token).expect(200)).body;
    expect(await list(people.one)).toEqual({
      friends: [{ id, name: 'two', avatar: 'fox', unread: 0 }],
      inviteCount: 0,
    });
    expect((await list(people.two)).friends).toEqual([
      { id, name: 'one', avatar: null, unread: 0 },
    ]);
    await accept(await addStranger(), token).expect(404);
  });

  it('lets only one of two people use the same link', async () => {
    const stranger = await addStranger();
    const token = await invite();
    const results = await Promise.all([accept(people.two, token), accept(stranger, token)]);
    expect(results.map((res) => res.status).sort()).toEqual([200, 404]);
    expect((await list(people.one)).friends).toHaveLength(1);
  });

  it('refuses your own link, and leaves it working', async () => {
    const token = await invite();
    await accept(people.one, token).expect(400);
    await accept(people.two, token).expect(200);
  });

  it('does not connect the same two people twice', async () => {
    const path = await connect();
    const id = path.split('/').at(-1);
    const { body } = await accept(people.one, await invite(people.two)).expect(200);
    expect(body.id).toBe(id);
    expect((await list(people.one)).friends).toHaveLength(1);
  });

  it('stops working when cancelled or out of date', async () => {
    const cancelled = await invite();
    await people.one.delete(`${url}/invites`).expect(204);
    await accept(people.two, cancelled).expect(404);
    const old = await invite();
    await Invite.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
    await accept(people.two, old).expect(404);
  });

  it('never stores the link', async () => {
    const token = await invite();
    expect(JSON.stringify(await Invite.find())).not.toContain(token);
  });

  it('allows ten unused links', async () => {
    await Promise.all(Array.from({ length: 10 }, () => invite()));
    await people.one.post(`${url}/invites`).expect(400);
  });

  it('lets an invited person sign up when new accounts are off', async () => {
    const app = createApp({
      config: { sessionSecret: 'x'.repeat(32), allowRegistration: false, isProduction: false },
      mongoClient: mongoose.connection.getClient(),
    });
    const signUp = (values) =>
      request(app)
        .post('/api/auth/register')
        .send({ name: 'new', email: 'new@example.com', password: 'a long password', ...values });
    await signUp({}).expect(403);
    await signUp({ invite: 'made-up' }).expect(403);
    await signUp({ invite: await invite() }).expect(201);
  });
});

describe('sharing', () => {
  /** One of everything that can be shared, with private details that must not leak. */
  async function record() {
    const post = async (path, body) =>
      (await people.one.post(`/api/${path}`).send(body).expect(201)).body.id;
    const ids = {
      learning: await post('learning/items', {
        type: 'book',
        title: 'A Book',
        creator: 'An Author',
        status: 'active',
        total: 200,
        completed: 50,
      }),
      habit: await post('habits', { name: 'Stretch', frequency: 'daily', startDate: today }),
      goal: await post('goals', {
        title: 'Run far',
        area: 'personal',
        target: 987654,
        current: 493827,
        unit: 'secret-unit',
      }),
      savings: await post('finance/savings-goals', { name: 'A Bike', target: 1234500 }),
      entertainment: await post('entertainment/items', {
        type: 'movie',
        title: 'A Film',
        status: 'done',
        rating: 4,
      }),
    };
    await people.one.put(`/api/habits/${ids.habit}/logs/${today}`).expect(204);
    await post('finance/transactions', {
      type: 'saving',
      amount: 617250,
      date: today,
      savingsGoalId: ids.savings,
    });
    return ids;
  }

  const share = (path, kind, id, person = people.one) =>
    person.put(`${path}/choices/${kind}/${id}?today=${today}`);
  const shared = async (path, person = people.two) =>
    (await person.get(`${path}/shared?today=${today}`).expect(200)).body;

  it('shares nothing until asked, then only that', async () => {
    const ids = await record();
    const path = await connect();
    expect(await shared(path)).toEqual([]);
    const choices = (await people.one.get(`${path}/choices?today=${today}`).expect(200)).body;
    expect(choices.map(({ kind, isShared }) => [kind, isShared])).toEqual([
      ['learning', false],
      ['habit', false],
      ['goal', false],
      ['savings', false],
      ['entertainment', false],
    ]);

    await share(path, 'learning', ids.learning).expect(204);
    await share(path, 'learning', ids.learning).expect(204);
    expect(await shared(path)).toEqual([
      {
        kind: 'learning',
        id: ids.learning,
        title: 'A Book',
        creator: 'An Author',
        status: 'active',
        progress: 25,
      },
    ]);
    // Sharing goes one way.
    expect(await shared(path, people.one)).toEqual([]);

    await people.one.delete(`${path}/choices/learning/${ids.learning}?today=${today}`).expect(204);
    expect(await shared(path)).toEqual([]);
  });

  it('never includes amounts or other details', async () => {
    const ids = await record();
    const path = await connect();
    for (const [kind, id] of Object.entries(ids)) await share(path, kind, id).expect(204);
    const seen = await shared(path);
    expect(seen.slice(1)).toEqual([
      { kind: 'habit', id: ids.habit, title: 'Stretch', frequency: 'daily', streak: 1 },
      { kind: 'goal', id: ids.goal, title: 'Run far', status: 'active', progress: 50 },
      { kind: 'savings', id: ids.savings, title: 'A Bike', progress: 50 },
      {
        kind: 'entertainment',
        id: ids.entertainment,
        title: 'A Film',
        creator: '',
        status: 'done',
        progress: null,
        rating: 4,
      },
    ]);
  });

  it('follows changes, and drops what is deleted or archived', async () => {
    const ids = await record();
    const path = await connect();
    await share(path, 'learning', ids.learning).expect(204);
    await share(path, 'savings', ids.savings).expect(204);
    await people.one
      .patch(`/api/learning/items/${ids.learning}`)
      .send({ completed: 100 })
      .expect(200);
    expect((await shared(path))[0].progress).toBe(50);
    await people.one.delete(`/api/learning/items/${ids.learning}`).expect(204);
    await people.one
      .patch(`/api/finance/savings-goals/${ids.savings}`)
      .send({ archived: true })
      .expect(200);
    expect(await shared(path)).toEqual([]);
  });

  it('refuses things that are not yours, and private kinds', async () => {
    const ids = await record();
    const path = await connect();
    await share(path, 'learning', ids.learning, people.two).expect(404);
    await share(path, 'learning', absent).expect(404);
    for (const kind of ['journal', 'mood', 'transactions', '__proto__']) {
      await share(path, kind, ids.learning).expect(400);
    }
  });

  it('shares with one friend and not another', async () => {
    const ids = await record();
    const path = await connect();
    const stranger = await addStranger();
    const { body } = await accept(stranger, await invite()).expect(200);
    await share(path, 'goal', ids.goal).expect(204);
    expect(await shared(path)).toHaveLength(1);
    expect(await shared(`${url}/friends/${body.id}`, stranger)).toEqual([]);
  });
});

describe('chat', () => {
  const say = async (path, person, words) =>
    (await person.post(`${path}/messages`).send({ text: words }).expect(201)).body;
  const read = async (path, person, query = '') =>
    (await person.get(`${path}/messages${query}`).expect(200)).body;
  const sendPhoto = (path, person, data = photo) =>
    person.post(`${path}/pictures`).set('Content-Type', 'image/jpeg').send(data);

  it('shows both sides, newest first, and counts what is unread', async () => {
    const path = await connect();
    await say(path, people.one, ' Hello ');
    const reply = await say(path, people.two, '<b>Hi</b>');
    const { messages, hasEarlier } = await read(path, people.one);
    expect(messages).toMatchObject([
      { text: '<b>Hi</b>', isMine: false, image: null },
      { text: 'Hello', isMine: true },
    ]);
    expect(hasEarlier).toBe(false);

    const unread = async (person) => (await list(person)).friends[0].unread;
    expect([await unread(people.one), await unread(people.two)]).toEqual([1, 1]);
    const seen = (messageId) => people.one.put(`${path}/seen`).send({ messageId });
    await seen(reply.id).expect(204);
    await seen(messages[1].id).expect(204); // An older one does not undo it.
    await seen(absent).expect(404);
    expect([await unread(people.one), await unread(people.two)]).toEqual([0, 1]);
  });

  it('gives fifty at a time', async () => {
    const path = await connect();
    const friendshipId = path.split('/').at(-1);
    const { id: userId } = (await people.one.get('/api/me').expect(200)).body;
    await Message.insertMany(
      Array.from({ length: 51 }, (_, i) => ({ friendshipId, userId, text: `Message ${i}` })),
    );
    const latest = await read(path, people.two);
    expect([latest.messages.length, latest.hasEarlier]).toEqual([50, true]);
    const earlier = await read(path, people.two, `?before=${latest.messages.at(-1).id}`);
    expect(earlier.messages.map((message) => message.text)).toEqual(['Message 0']);
    expect(earlier.hasEarlier).toBe(false);
  });

  it('sends a picture without its hidden details', async () => {
    const path = await connect();
    const { body } = await sendPhoto(path, people.one).expect(201);
    expect(body).toMatchObject({ text: '', image: { width: 640, height: 480 } });
    const res = await people.two.get(`${path}/pictures/${body.id}`).expect(200);
    expect(res.headers['content-type']).toBe('image/jpeg');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.body).toEqual(cleanPhoto);
  });

  it('refuses empty messages, other files and large ones', async () => {
    const path = await connect();
    await people.one.post(`${path}/messages`).send({ text: '  ' }).expect(400);
    await people.one
      .post(`${path}/messages`)
      .send({ text: 'x'.repeat(2001) })
      .expect(400);
    await sendPhoto(path, people.one, Buffer.from('not a picture')).expect(400);
    await people.one
      .post(`${path}/pictures`)
      .set('Content-Type', 'text/html')
      .send('<p>')
      .expect(400);
    await sendPhoto(path, people.one, Buffer.alloc(3 * 1024 * 1024)).expect(413);
  });

  it('keeps everyone else out', async () => {
    const path = await connect();
    const { body: picture } = await sendPhoto(path, people.one).expect(201);
    const stranger = await addStranger();
    const { body: other } = await accept(stranger, await invite()).expect(200);
    const attempts = [
      ['get', `/messages`],
      ['post', `/messages`, { text: 'Hello' }],
      ['get', `/pictures/${picture.id}`],
      ['get', `/shared?today=${today}`],
      ['get', `/choices?today=${today}`],
      ['put', `/choices/goal/${absent}?today=${today}`],
      ['put', `/seen`, { messageId: picture.id }],
      ['delete', ''],
    ];
    for (const [method, end, body] of attempts) {
      await stranger[method](path + end)
        .send(body)
        .expect(404);
    }
    await sendPhoto(path, stranger).expect(404);
    // Nor can a picture be reached through a friendship of their own.
    await stranger.get(`${url}/friends/${other.id}/pictures/${picture.id}`).expect(404);
    await request(people.app).get(`${path}/messages`).expect(401);
  });

  it('ends for both when either leaves, and keeps nothing', async () => {
    const path = await connect();
    await say(path, people.one, 'Hello');
    await sendPhoto(path, people.one).expect(201);
    const goal = await people.one
      .post('/api/goals')
      .send({ title: 'Run', area: 'personal' })
      .expect(201);
    await people.one.put(`${path}/choices/goal/${goal.body.id}?today=${today}`).expect(204);

    await people.two.delete(path).expect(204);
    await people.one.get(`${path}/messages`).expect(404);
    expect((await list(people.one)).friends).toEqual([]);
    const left = [Message, Picture, Share].map((model) => model.countDocuments());
    expect(await Promise.all(left)).toEqual([0, 0, 0]);
    // The goal itself is untouched.
    expect((await people.one.get('/api/goals').expect(200)).body).toHaveLength(1);
  });
});

beforeEach(() => Promise.all([Invite, Share].map((model) => model.init())));
