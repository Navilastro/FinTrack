import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import { pool } from '../db/pool.js';
import { requireAuth, sanitizeUser } from '../middleware/auth.js';

const router = express.Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let dummyPasswordHash = '';

export async function initDummyHash() {
  dummyPasswordHash = await bcrypt.hash('fintrack-dummy-timing-guard', config.bcryptCost);
}

export function validatePassword(password) {
  if (typeof password !== 'string') {
    return 'Password must be a string';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (Buffer.byteLength(password, 'utf8') > 72) {
    return 'Password must be at most 72 bytes long';
  }
  const hasLower = /\p{Ll}/u.test(password);
  const hasUpper = /\p{Lu}/u.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[^\p{L}\p{N}\s]/u.test(password);
  if (!hasLower || !hasUpper || !hasDigit || !hasSpecial) {
    return 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character';
  }
  return null;
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

router.post('/register', async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ error: 'Request body must be a JSON object' });
  }

  const rawFullName = req.body.full_name !== undefined ? req.body.full_name : req.body.fullName;
  const { email, password } = req.body;

  if (typeof rawFullName !== 'string' || rawFullName.trim().length < 2 || rawFullName.trim().length > 120) {
    return res.status(400).json({ error: 'full_name must be between 2 and 120 characters' });
  }

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'email and password must be strings' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || normalizedEmail.length > 255 || !EMAIL_PATTERN.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address' });
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    return res.status(400).json({ error: passwordError });
  }

  const passwordHash = await bcrypt.hash(password, config.bcryptCost);
  const result = await pool.query(
    'INSERT INTO users (full_name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, full_name, email, created_at',
    [rawFullName.trim(), normalizedEmail, passwordHash]
  );

  return res.status(201).json(sanitizeUser(result.rows[0]));
});

router.post('/login', async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ error: 'Request body must be a JSON object' });
  }

  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const result = await pool.query(
    'SELECT id, full_name, email, password_hash, created_at FROM users WHERE email = $1',
    [normalizedEmail]
  );

  const userRow = result.rows[0] || null;
  const hashToCompare = userRow ? userRow.password_hash : dummyPasswordHash;
  const matches = await bcrypt.compare(password, hashToCompare);

  if (!userRow || !matches) {
    return res.status(401).set('WWW-Authenticate', 'Bearer').json({ error: 'Invalid email or password' });
  }

  const token = jwt.sign({}, config.jwtSecret, {
    algorithm: 'HS256',
    subject: String(userRow.id),
    expiresIn: config.jwtExpiresIn,
  });

  return res.status(200).json({
    token,
    user: sanitizeUser(userRow),
  });
});

export function meHandler(req, res) {
  return res.status(200).json(req.user);
}

router.get('/me', requireAuth, meHandler);

export default router;
