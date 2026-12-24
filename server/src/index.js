import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { connectDatabase } from './database.js';

try {
  const config = loadConfig();
  const mongoClient = await connectDatabase(config.mongodbUri);
  // While developing, Vite serves the app instead.
  const clientFolder = config.isProduction
    ? fileURLToPath(new URL('../../client/dist', import.meta.url))
    : undefined;
  createApp({ config, mongoClient, clientFolder }).listen(config.port, (err) => {
    if (err) throw err;
    console.log(`LifeQuest is ready on http://localhost:${config.port}`);
  });
} catch (err) {
  console.error(`The API could not start. ${err.message}`);
  process.exit(1);
}
