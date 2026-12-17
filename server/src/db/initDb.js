import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { pool } from './pool.js';

export async function initDb() {
  const sqlPath = path.resolve(import.meta.dirname, '../../db/init.sql');
  const sql = await readFile(sqlPath, 'utf8');
  await pool.query(sql);
}
