import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { connectDatabase } from './database.js';

try {
  const config = loadConfig();
  const mongoClient = await connectDatabase(config.mongodbUri);
  createApp({ config, mongoClient }).listen(config.port, (err) => {
    if (err) throw err;
    console.log(`API ready on http://localhost:${config.port}`);
  });
} catch (err) {
  console.error(`The API could not start. ${err.message}`);
  process.exit(1);
}
