import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import { pool } from '../db/pool.js';

export function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    created_at: row.created_at,
  };
}

function unauthorized(res, message = 'Authentication required') {
  return res.status(401).set('WWW-Authenticate', 'Bearer').json({ error: message });
}

export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return unauthorized(res);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return unauthorized(res);
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret, {
      algorithms: ['HS256'],
    });
  } catch (_err) {
    return unauthorized(res, 'Invalid or expired token');
  }

  const userId = Number(payload?.sub);
  if (!Number.isInteger(userId) || userId <= 0) {
    return unauthorized(res, 'Invalid or expired token');
  }

  try {
    const result = await pool.query(
      'SELECT id, full_name, email, created_at FROM users WHERE id = $1',
      [userId]
    );
    if (result.rowCount === 0) {
      return unauthorized(res);
    }
    req.user = sanitizeUser(result.rows[0]);
    return next();
  } catch (err) {
    return next(err);
  }
}
