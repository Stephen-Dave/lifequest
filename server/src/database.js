import mongoose from 'mongoose';

// Turns query operators such as $ne inside user input into plain values.
mongoose.set('sanitizeFilter', true);

/** Connects, builds indexes, and returns the client so sessions can share the connection. */
export async function connectDatabase(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  return mongoose.connection.getClient();
}
