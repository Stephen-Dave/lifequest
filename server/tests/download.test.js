import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { useSignedInPeople } from './helpers.js';

const people = useSignedInPeople('download');

describe('download', () => {
  it("holds one person's records, without the password or anyone else's", async () => {
    await people.one.patch('/api/me').send({ avatar: 'owl' }).expect(200);
    await people.one.post('/api/tasks').send({ title: 'My task' }).expect(201);
    await people.two.post('/api/tasks').send({ title: 'Their task' }).expect(201);
    const res = await people.one.get('/api/download').expect(200);
    expect(res.headers['content-disposition']).toContain('lifequest-data.json');
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.profile).toEqual({
      name: 'one',
      email: 'one@example.com',
      avatar: 'owl',
      startingBalance: 0,
    });
    expect(res.body.tasks).toMatchObject([{ title: 'My task' }]);
    expect(res.text).not.toMatch(/Their task|password|userId/);
  });

  it('includes every kind of record that belongs to a person', async () => {
    const { body } = await people.one.get('/api/download').expect(200);
    // Links and shares are about access. They are not something a person recorded.
    const leftOut = ['Invite', 'Share'];
    const owned = Object.values(mongoose.models).filter(
      (model) => model.schema.path('userId') && !leftOut.includes(model.modelName),
    );
    const lists = Object.values(body).filter(Array.isArray);
    expect(lists).toHaveLength(owned.length);
  });

  it('needs sign-in', async () => {
    await request(people.app).get('/api/download').expect(401);
  });

  it('refuses a picture that is not one of the designs', async () => {
    await people.one.patch('/api/me').send({ avatar: 'https://example.com/a.png' }).expect(400);
    await people.one.patch('/api/me').send({ avatar: null }).expect(200);
  });
});

describe('serving the built app', () => {
  let folder;
  let app;
  beforeAll(async () => {
    folder = await mkdtemp(path.join(tmpdir(), 'lifequest-'));
    await mkdir(path.join(folder, 'assets'));
    await writeFile(path.join(folder, 'index.html'), '<title>LifeQuest</title>');
    await writeFile(path.join(folder, 'assets', 'a-1.js'), '1');
    app = createApp({
      config: { sessionSecret: 'x'.repeat(32), allowRegistration: false, isProduction: true },
      mongoClient: mongoose.connection.getClient(),
      clientFolder: folder,
    });
  });
  afterAll(() => rm(folder, { recursive: true }));

  it.each(['/', '/finance/savings', '/circle/join/abc'])('opens the app at %s', async (url) => {
    const res = await request(app).get(url).expect(200);
    expect(res.text).toContain('LifeQuest');
    expect(res.headers['cache-control']).toBe('no-cache');
  });

  it('keeps files whose names change with their contents', async () => {
    const res = await request(app).get('/assets/a-1.js').expect(200);
    expect(res.headers['cache-control']).toContain('immutable');
    await request(app).get('/assets/old.js').expect(404);
  });

  it('leaves the API alone', async () => {
    await request(app).get('/api/health').expect(200, { ok: true });
    await request(app).get('/api/me').expect(401);
    await request(app).get('/api/unknown').expect(404);
  });
});
