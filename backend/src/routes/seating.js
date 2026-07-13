const express = require('express');
const { queryAll, queryOne, execute } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/weddings/:weddingId/seating
router.post('/:weddingId/seating', authenticate, (req, res, next) => {
  try {
    const t = req.body;
    const result = execute(`
      INSERT INTO seating_tables (wedding_id, table_name, capacity, position_x, position_y, shape)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      Number(req.params.weddingId), t.tableName, t.capacity || 10,
      t.positionX || 0, t.positionY || 0, t.shape || 'ROUND'
    ]);
    const table = queryOne('SELECT * FROM seating_tables WHERE id = ?', [result.lastInsertRowid]);
    res.json(formatSeatingTable(table));
  } catch (err) { next(err); }
});

// GET /api/weddings/:weddingId/seating
router.get('/:weddingId/seating', authenticate, (req, res, next) => {
  try {
    const tables = queryAll('SELECT * FROM seating_tables WHERE wedding_id = ?', [Number(req.params.weddingId)]);
    res.json(tables.map(formatSeatingTable));
  } catch (err) { next(err); }
});

// PUT /api/weddings/:weddingId/seating/:id
router.put('/:weddingId/seating/:id', authenticate, (req, res, next) => {
  try {
    const t = req.body;
    execute(`
      UPDATE seating_tables SET table_name = ?, capacity = ?, position_x = ?, position_y = ?, shape = ?
      WHERE id = ?
    `, [
      t.tableName, t.capacity || 10, t.positionX || 0, t.positionY || 0,
      t.shape || 'ROUND', Number(req.params.id)
    ]);
    const table = queryOne('SELECT * FROM seating_tables WHERE id = ?', [Number(req.params.id)]);
    res.json(formatSeatingTable(table));
  } catch (err) { next(err); }
});

// DELETE /api/weddings/:weddingId/seating/:id
router.delete('/:weddingId/seating/:id', authenticate, (req, res, next) => {
  try {
    execute('DELETE FROM seating_tables WHERE id = ?', [Number(req.params.id)]);
    res.status(204).send();
  } catch (err) { next(err); }
});

function formatSeatingTable(row) {
  if (!row) return null;
  return {
    id: row.id,
    weddingId: row.wedding_id,
    tableName: row.table_name,
    capacity: row.capacity,
    positionX: row.position_x,
    positionY: row.position_y,
    shape: row.shape,
    createdAt: row.created_at,
  };
}

module.exports = router;
