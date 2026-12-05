const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const db = require('../db');

const router = express.Router();

const registerSchema = z.object({
  full_name: z.string().min(2).max(120),
  email: z.string().email().max(160),
  phone: z.string().max(30).optional(),
  password: z.string().min(8).max(128),
  age: z.number().int().min(12).max(100),
  status: z.string().min(2).max(60),
  city: z.string().min(2).max(100),
  latitude: z.number().optional(),
  longitude: z.number().optional()
});

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { full_name, email, phone, password, age, status, city, latitude, longitude } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const result = await db.query(
      `INSERT INTO users (full_name, email, phone, password_hash, age, status, city, latitude, longitude)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, full_name, email, age, status, city`,
      [full_name, email.toLowerCase(), phone || null, passwordHash, age, status, city, latitude || null, longitude || null]
    );
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ user, token });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already registered.' });
    res.status(500).json({ error: 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });

  const result = await db.query('SELECT * FROM users WHERE email = $1', [String(email).toLowerCase()]);
  const user = result.rows[0];

  if (!user || !(await bcrypt.compare(String(password), user.password_hash))) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
  delete user.password_hash;
  res.json({ user, token });
});

module.exports = router;
