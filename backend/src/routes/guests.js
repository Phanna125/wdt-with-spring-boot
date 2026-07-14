const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { queryAll, queryOne, execute } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/weddings/:weddingId/guests
router.post('/:weddingId/guests', authenticate, (req, res, next) => {
  try {
    const g = req.body;
    const accessToken = g.accessToken || uuidv4().replace(/-/g, '').substring(0, 12);

    const result = execute(`
      INSERT INTO guests (wedding_id, full_name, phone, email, dietary_restrictions, access_token, group_name, table_number, plus_one_allowed, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      Number(req.params.weddingId), g.fullName, g.phone || null, g.email || null,
      g.dietaryRestrictions || null, accessToken, g.groupName || null,
      g.tableNumber || null, g.plusOneAllowed ? 1 : 0, g.notes || null
    ]);

    const guest = queryOne('SELECT * FROM guests WHERE id = ?', [result.lastInsertRowid]);
    res.json(formatGuest(guest));
  } catch (err) { next(err); }
});

// GET /api/weddings/:weddingId/guests
router.get('/:weddingId/guests', authenticate, (req, res, next) => {
  try {
    const guests = queryAll('SELECT * FROM guests WHERE wedding_id = ?', [Number(req.params.weddingId)]);
    res.json(guests.map(formatGuest));
  } catch (err) { next(err); }
});

// GET /api/weddings/:weddingId/guests/:id
router.get('/:weddingId/guests/:id', authenticate, (req, res, next) => {
  try {
    const guest = queryOne('SELECT * FROM guests WHERE id = ?', [Number(req.params.id)]);
    if (!guest) return res.status(404).json({ message: 'Guest not found' });
    res.json(formatGuest(guest));
  } catch (err) { next(err); }
});

// PUT /api/weddings/:weddingId/guests/:id
router.put('/:weddingId/guests/:id', authenticate, (req, res, next) => {
  try {
    const g = req.body;
    execute(`
      UPDATE guests SET full_name = ?, phone = ?, email = ?, dietary_restrictions = ?,
        group_name = ?, table_number = ?, plus_one_allowed = ?, notes = ?
      WHERE id = ?
    `, [
      g.fullName, g.phone || null, g.email || null, g.dietaryRestrictions || null,
      g.groupName || null, g.tableNumber || null, g.plusOneAllowed ? 1 : 0,
      g.notes || null, Number(req.params.id)
    ]);
    const guest = queryOne('SELECT * FROM guests WHERE id = ?', [Number(req.params.id)]);
    res.json(formatGuest(guest));
  } catch (err) { next(err); }
});

// DELETE /api/weddings/:weddingId/guests/:id
router.delete('/:weddingId/guests/:id', authenticate, (req, res, next) => {
  try {
    execute('DELETE FROM guests WHERE id = ?', [Number(req.params.id)]);
    res.status(204).send();
  } catch (err) { next(err); }
});

// POST /api/weddings/:weddingId/guests/:id/events — assign events to guest
router.post('/:weddingId/guests/:id/events', authenticate, (req, res, next) => {
  try {
    const guestId = Number(req.params.id);
    const { eventIds } = req.body;

    execute('DELETE FROM guest_events WHERE guest_id = ?', [guestId]);
    for (const eventId of eventIds) {
      execute('INSERT INTO guest_events (guest_id, event_id) VALUES (?, ?)', [guestId, eventId]);
    }

    res.json(null);
  } catch (err) { next(err); }
});

// PATCH /api/weddings/:weddingId/guests/:id/checkin
router.patch('/:weddingId/guests/:id/checkin', authenticate, (req, res, next) => {
  try {
    const guestId = Number(req.params.id);
    const { tableNumber } = req.body; // Optional table assignment during check-in

    let query = 'UPDATE guests SET checked_in_at = datetime("now")';
    const params = [];

    if (tableNumber !== undefined) {
      query += ', table_number = ?';
      params.push(tableNumber);
    }
    
    query += ' WHERE id = ?';
    params.push(guestId);

    execute(query, params);
    
    const guest = queryOne('SELECT * FROM guests WHERE id = ?', [guestId]);
    res.json(formatGuest(guest));
  } catch (err) { next(err); }
});

function formatGuest(row) {
  if (!row) return null;
  return {
    id: row.id,
    weddingId: row.wedding_id,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email,
    dietaryRestrictions: row.dietary_restrictions,
    accessToken: row.access_token,
    groupName: row.group_name,
    tableNumber: row.table_number,
    plusOneAllowed: !!row.plus_one_allowed,
    notes: row.notes,
    checkedInAt: row.checked_in_at,
    createdAt: row.created_at,
  };
}

module.exports = router;
module.exports.formatGuest = formatGuest;
