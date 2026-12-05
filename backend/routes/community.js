const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.get('/posts', async (req, res) => {
  const { tag } = req.query;
  const result = await db.query(
    `SELECT * FROM community_posts
     WHERE ($1::text IS NULL OR tag = $1)
     ORDER BY upvotes DESC, created_at DESC LIMIT 50`,
    [tag && tag !== '#All' ? tag : null]
  );
  res.json(result.rows);
});

router.post('/posts', requireAuth, async (req, res) => {
  const { author_alias, tag, title, body } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'Title and body required.' });

  const result = await db.query(
    `INSERT INTO community_posts (user_id, author_alias, tag, title, body)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [req.user.id, author_alias || 'HiveMember', tag || '#General', title.slice(0, 200), body.slice(0, 2000)]
  );
  res.status(201).json(result.rows[0]);
});

router.post('/posts/:id/upvote', requireAuth, async (req, res) => {
  const result = await db.query(
    'UPDATE community_posts SET upvotes = upvotes + 1 WHERE id = $1 RETURNING id, upvotes',
    [req.params.id]
  );
  res.json(result.rows[0]);
});

module.exports = router;
