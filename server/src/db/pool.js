import pg from 'pg';
import config from '../config/env.js';

const { Pool } = pg;

export const pool = new Pool({
  ...config.db,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error(`PostgreSQL pool idle client error: ${err.message}`);
});
