import config from './config/env.js';
import app from './app.js';
import { initDb } from './db/initDb.js';
import { initDummyHash } from './routes/auth.js';

async function startServer() {
  try {
    await initDummyHash();
    await initDb();
    const server = app.listen(config.port, () => {
      console.log(`FinTrack server listening on http://localhost:${config.port}`);
    });
    server.keepAliveTimeout = 65000;
    server.headersTimeout = 66000;
  } catch (err) {
    console.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
}

startServer();
