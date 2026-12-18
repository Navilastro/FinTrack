import bcrypt from 'bcrypt';
import config from './config/env.js';
import { pool } from './db/pool.js';
import { initDb } from './db/initDb.js';
import { validatePassword } from './routes/auth.js';

async function seedDatabase() {
  const passwordError = validatePassword(config.seedPassword);
  if (passwordError) {
    console.error(`SEED_PASSWORD invalid: ${passwordError}`);
    process.exit(1);
  }

  try {
    await initDb();
    const passwordHash = await bcrypt.hash(config.seedPassword, config.bcryptCost);

    await pool.query('BEGIN');

    const usersResult = await pool.query(
      'INSERT INTO users (full_name, email, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name, password_hash = EXCLUDED.password_hash RETURNING id, full_name, email',
      ['FinTrack Demo', 'fintrack@mail.com', passwordHash]
    );

    const demoUserId = usersResult.rows[0].id;

    await pool.query('DELETE FROM portfolio_assets WHERE user_id = $1', [demoUserId]);

    await pool.query(
      'INSERT INTO portfolio_assets (user_id, asset_type, symbol, asset_name, quantity, avg_buy_price) VALUES ($1, $2, $3, $4, $5, $6), ($7, $8, $9, $10, $11, $12), ($13, $14, $15, $16, $17, $18)',
      [
        demoUserId, 'crypto', 'BTC', 'Bitcoin', 0.085, 78200,
        demoUserId, 'crypto', 'ETH', 'Ethereum', 0.9, 3150,
        demoUserId, 'forex', 'EUR', 'Euro', 2000, 1.02,
      ]
    );

    await pool.query('COMMIT');
    console.log('Seed completed for fintrack@mail.com');
  } catch (err) {
    await pool.query('ROLLBACK').catch(() => {});
    console.error(`Seed failed: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedDatabase();
