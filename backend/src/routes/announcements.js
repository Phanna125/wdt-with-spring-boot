const express = require('express');
const { queryAll, queryOne, execute } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/weddings/:weddingId/announcements
router.post('/:weddingId/announcements', authenticate, (req, res, next) => {
  try {
    const a = req.body;
    const result = execute(`
      INSERT INTO announcements (wedding_id, title, message, channel, is_pinned, sent_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
    `, [
      Number(req.params.weddingId), a.title, a.message, a.channel || 'ALL',
      a.isPinned ? 1 : 0
    ]);
    const announcement = queryOne('SELECT * FROM announcements WHERE id = ?', [result.lastInsertRowid]);
    res.json(formatAnnouncement(announcement));
  } catch (err) { next(err); }
});

// GET /api/weddings/:weddingId/announcements
router.get('/:weddingId/announcements', authenticate, (req, res, next) => {
  try {
    const announcements = queryAll('SELECT * FROM announcements WHERE wedding_id = ? ORDER BY created_at DESC', [Number(req.params.weddingId)]);
    res.json(announcements.map(formatAnnouncement));
  } catch (err) { next(err); }
});

// DELETE /api/weddings/:weddingId/announcements/:id
router.delete('/:weddingId/announcements/:id', authenticate, (req, res, next) => {
  try {
    execute('DELETE FROM announcements WHERE id = ?', [Number(req.params.id)]);
    res.status(204).send();
  } catch (err) { next(err); }
});

function formatAnnouncement(row) {
  if (!row) return null;
  return {
    id: row.id,
    weddingId: row.wedding_id,
    title: row.title,
    message: row.message,
    channel: row.channel,
    isPinned: !!row.is_pinned,
    sentAt: row.sent_at,
    createdAt: row.created_at,
  };
}

module.exports = router;
