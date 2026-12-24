import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/database.js';

// Tests erase their database, so its name is set here and never read from MONGODB_URI.
const server = process.env.TEST_MONGODB_SERVER ?? 'mongodb://127.0.0.1:27017';
const config = { sessionSecret: 'x'.repeat(32), allowRegistration: true, isProduction: false };

/** Gives a test file its own empty database and two signed-in people, `one` and `two`. */
export function useSignedInPeople(name) {
  const people = {};
  beforeAll(async () => {
    const mongoClient = await connectDatabase(`${server}/lifequest_test_${name}`);
    people.app = createApp({ config, mongoClient });
  });
  beforeEach(async () => {
    await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany()));
    for (const key of ['one', 'two']) {
      people[key] = request.agent(people.app);
      await people[key]
        .post('/api/auth/register')
        .send({ name: key, email: `${key}@example.com`, password: 'a long password' })
        .expect(201);
    }
  });
  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  return people;
}
