import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/database.js';
import { User } from '../src/modules/auth/models.js';

// Tests erase their database, so the name is fixed here and never read from MONGODB_URI.
const server = process.env.TEST_MONGODB_SERVER ?? 'mongodb://127.0.0.1:27017';
const config = { sessionSecret: 'x'.repeat(32), allowRegistration: true, isProduction: false };
const person = { name: 'Test Person', email: 'test@example.com', password: 'a long password' };

let mongoClient;
const makeApp = (options = {}) =>
  createApp({
    config: { ...config, ...options.config },
    mongoClient,
    maxFailedAttempts: options.maxFailedAttempts ?? 1000,
  });

beforeAll(async () => {
  mongoClient = await connectDatabase(`${server}/lifequest_test_auth`);
});
beforeEach(async () => {
  await User.deleteMany();
  await mongoose.connection.collection('sessions').deleteMany();
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('register', () => {
  it('creates an account and signs in', async () => {
    const agent = request.agent(makeApp());
    const res = await agent.post('/api/auth/register').send(person).expect(201);
    expect(res.body).toEqual({
      id: expect.any(String),
      name: person.name,
      email: person.email,
      avatar: null,
      startingBalance: 0,
    });
    await agent.get('/api/me').expect(200);
  });

  it('stores a hash, never the password', async () => {
    await request(makeApp()).post('/api/auth/register').send(person);
    const user = await User.findOne({ email: person.email });
    expect(user.passwordHash).toMatch(/^\$2/);
    expect(JSON.stringify(user)).not.toContain(person.password);
  });

  it('refuses an email that is already used, whatever its letter case', async () => {
    const app = makeApp();
    await request(app).post('/api/auth/register').send(person);
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...person, email: 'TEST@Example.com' })
      .expect(409);
    expect(res.body.error.fields.email).toBeTruthy();
  });

  it.each([
    ['name', ' '],
    ['email', 'not-an-email'],
    ['password', 'too short'],
    ['password', 'é'.repeat(37)],
  ])('explains a bad %s', async (field, value) => {
    const res = await request(makeApp())
      .post('/api/auth/register')
      .send({ ...person, [field]: value })
      .expect(400);
    expect(Object.keys(res.body.error.fields)).toEqual([field]);
  });

  it('can be turned off', async () => {
    const app = makeApp({ config: { allowRegistration: false } });
    await request(app).post('/api/auth/register').send(person).expect(403);
    expect(await User.countDocuments()).toBe(0);
  });
});

describe('login', () => {
  beforeEach(() => request(makeApp()).post('/api/auth/register').send(person));
  const login = (app, details) => request(app).post('/api/auth/login').send(details);

  it('accepts the right password and sets a protected cookie', async () => {
    const res = await login(makeApp(), { email: person.email, password: person.password });
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly.*SameSite=Lax/);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const app = makeApp();
    const wrong = await login(app, { email: person.email, password: 'wrong password' });
    const unknown = await login(app, { email: 'nobody@example.com', password: 'wrong password' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(unknown.body).toEqual(wrong.body);
  });

  it('refuses query operators in place of text', async () => {
    const res = await login(makeApp(), { email: { $ne: '' }, password: { $ne: '' } });
    expect(res.status).toBe(400);
  });

  it('gives a new session ID each time', async () => {
    const agent = request.agent(makeApp());
    const first = await agent.post('/api/auth/login').send({ ...person, name: undefined });
    const second = await agent.post('/api/auth/login').send({ ...person, name: undefined });
    const id = (res) => res.headers['set-cookie'][0].split(';')[0];
    expect(id(first)).not.toBe(id(second));
  });

  it('blocks repeated failures', async () => {
    const app = makeApp({ maxFailedAttempts: 2 });
    const wrong = { email: person.email, password: 'wrong password' };
    await login(app, wrong).expect(401);
    await login(app, wrong).expect(401);
    const res = await login(app, wrong).expect(429);
    expect(res.body.error.message).toMatch(/Too many attempts/);
  });
});

describe('sessions', () => {
  it('refuses signed-out requests', async () => {
    await request(makeApp()).get('/api/me').expect(401);
  });

  it('stops a copied cookie working after logout', async () => {
    const app = makeApp();
    const res = await request(app).post('/api/auth/register').send(person);
    const cookie = res.headers['set-cookie'][0].split(';')[0];
    await request(app).get('/api/me').set('Cookie', cookie).expect(200);
    await request(app).post('/api/auth/logout').set('Cookie', cookie).expect(204);
    await request(app).get('/api/me').set('Cookie', cookie).expect(401);
  });

  it('shows each person only their own account', async () => {
    const app = makeApp();
    const [one, two] = [request.agent(app), request.agent(app)];
    await one.post('/api/auth/register').send(person);
    await two.post('/api/auth/register').send({ ...person, email: 'other@example.com' });
    expect((await one.get('/api/me')).body.email).toBe(person.email);
    expect((await two.get('/api/me')).body.email).toBe('other@example.com');
  });
});

describe('settings', () => {
  it('changes the name on its own, and refuses an empty one', async () => {
    const agent = request.agent(makeApp());
    await agent.post('/api/auth/register').send(person).expect(201);
    const res = await agent.patch('/api/me').send({ name: ' New Name ' }).expect(200);
    expect(res.body).toMatchObject({ name: 'New Name', email: person.email, startingBalance: 0 });
    await agent.patch('/api/me').send({ name: ' ' }).expect(400);
    await agent.patch('/api/me').send({ email: 'other@example.com' }).expect(400);
    await agent.patch('/api/me').send({ passwordHash: 'x' }).expect(400);
  });

  it('changes the password and signs out other devices only', async () => {
    const app = makeApp();
    const [here, elsewhere, other] = [0, 1, 2].map(() => request.agent(app));
    await here.post('/api/auth/register').send(person).expect(201);
    const { email, password } = person;
    await elsewhere.post('/api/auth/login').send({ email, password }).expect(200);
    await other
      .post('/api/auth/register')
      .send({ ...person, email: 'other@example.com' })
      .expect(201);
    const change = { currentPassword: password, newPassword: 'another long one' };
    await here.put('/api/me/password').send(change).expect(204);
    await here.get('/api/me').expect(200);
    await elsewhere.get('/api/me').expect(401);
    await other.get('/api/me').expect(200);
    await elsewhere.post('/api/auth/login').send({ email, password }).expect(401);
    const login = { email, password: change.newPassword };
    await elsewhere.post('/api/auth/login').send(login).expect(200);
  });

  it('needs the current password, a long enough new one, and limits guesses', async () => {
    const agent = request.agent(makeApp({ maxFailedAttempts: 2 }));
    await agent.post('/api/auth/register').send(person).expect(201);
    const attempt = (currentPassword, newPassword) =>
      agent.put('/api/me/password').send({ currentPassword, newPassword });
    const wrong = await attempt('not the password', 'another long one').expect(400);
    expect(Object.keys(wrong.body.error.fields)).toEqual(['currentPassword']);
    const short = await attempt(person.password, 'short').expect(400);
    expect(Object.keys(short.body.error.fields)).toEqual(['newPassword']);
    await attempt(person.password, 'another long one').expect(429);
  });
});

describe('errors', () => {
  it('uses the same shape for unknown routes and unreadable requests', async () => {
    const app = makeApp();
    const missing = await request(app).get('/api/nothing').expect(404);
    const broken = await request(app)
      .post('/api/auth/login')
      .type('json')
      .send('{broken')
      .expect(400);
    expect(missing.body.error.message).toBeTruthy();
    expect(broken.body.error.message).toBeTruthy();
  });
});

describe('limit on attempts by address', () => {
  const wrong = { email: person.email, password: 'wrong password' };
  const tryFrom = (app, address) =>
    request(app).post('/api/auth/login').set('CF-Connecting-IP', address).send(wrong);

  it("counts by the visitor's address when the host passes it on", async () => {
    const app = makeApp({ maxFailedAttempts: 1, config: { clientIpHeader: 'cf-connecting-ip' } });
    await tryFrom(app, '203.0.113.1').expect(401);
    await tryFrom(app, '203.0.113.1').expect(429);
    await tryFrom(app, '203.0.113.2').expect(401);
  });

  it('ignores such a header unless the host is known to set it', async () => {
    const app = makeApp({ maxFailedAttempts: 1 });
    await tryFrom(app, '203.0.113.1').expect(401);
    await tryFrom(app, '203.0.113.2').expect(429);
  });
});
