const express = require('express');
const { queryAll, queryOne, execute } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/weddings/:weddingId/events
router.post('/:weddingId/events', authenticate, (req, res, next) => {
  try {
    const e = req.body;
    const result = execute(`
      INSERT INTO events (wedding_id, name, description, location, address, start_time, end_time, event_order, latitude, longitude, icon, color)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      Number(req.params.weddingId), e.name, e.description || null, e.location || null,
      e.address || null, e.startTime || null, e.endTime || null,
      e.eventOrder || 0, e.latitude || null, e.longitude || null,
      e.icon || 'calendar', e.color || '#D4A373'
    ]);
    const event = queryOne('SELECT * FROM events WHERE id = ?', [result.lastInsertRowid]);
    res.json(formatEvent(event));
  } catch (err) { next(err); }
});

// GET /api/weddings/:weddingId/events (Public — no auth required)
router.get('/:weddingId/events', (req, res, next) => {
  try {
    const events = queryAll('SELECT * FROM events WHERE wedding_id = ? ORDER BY event_order ASC', [Number(req.params.weddingId)]);
    res.json(events.map(formatEvent));
  } catch (err) { next(err); }
});

// PUT /api/weddings/:weddingId/events/:id
router.put('/:weddingId/events/:id', authenticate, (req, res, next) => {
  try {
    const e = req.body;
    execute(`
      UPDATE events SET name = ?, description = ?, location = ?, address = ?,
        start_time = ?, end_time = ?, event_order = ?, latitude = ?, longitude = ?,
        icon = ?, color = ?
      WHERE id = ?
    `, [
      e.name, e.description || null, e.location || null, e.address || null,
      e.startTime || null, e.endTime || null, e.eventOrder || 0,
      e.latitude || null, e.longitude || null, e.icon || 'calendar',
      e.color || '#D4A373', Number(req.params.id)
    ]);
    const event = queryOne('SELECT * FROM events WHERE id = ?', [Number(req.params.id)]);
    res.json(formatEvent(event));
  } catch (err) { next(err); }
});

// DELETE /api/weddings/:weddingId/events/:id
router.delete('/:weddingId/events/:id', authenticate, (req, res, next) => {
  try {
    execute('DELETE FROM events WHERE id = ?', [Number(req.params.id)]);
    res.status(204).send();
  } catch (err) { next(err); }
});

function formatEvent(row) {
  if (!row) return null;
  return {
    id: row.id,
    weddingId: row.wedding_id,
    name: row.name,
    description: row.description,
    location: row.location,
    address: row.address,
    startTime: row.start_time,
    endTime: row.end_time,
    eventOrder: row.event_order,
    latitude: row.latitude,
    longitude: row.longitude,
    icon: row.icon,
    color: row.color,
    createdAt: row.created_at,
  };
}

module.exports = router;
module.exports.formatEvent = formatEvent;
