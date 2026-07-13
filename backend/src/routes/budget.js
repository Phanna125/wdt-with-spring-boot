const express = require('express');
const { queryAll, queryOne, execute } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/weddings/:weddingId/budget
router.post('/:weddingId/budget', authenticate, (req, res, next) => {
  try {
    const b = req.body;
    const result = execute(`
      INSERT INTO budget_items (wedding_id, category, description, vendor_name, estimated_cost, actual_cost, paid_status, due_date, contributor, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      Number(req.params.weddingId), b.category, b.description || null, b.vendorName || null,
      b.estimatedCost || 0, b.actualCost || 0, b.paidStatus || 'UNPAID',
      b.dueDate || null, b.contributor || null, b.notes || null
    ]);
    const item = queryOne('SELECT * FROM budget_items WHERE id = ?', [result.lastInsertRowid]);
    res.json(formatBudgetItem(item));
  } catch (err) { next(err); }
});

// GET /api/weddings/:weddingId/budget
router.get('/:weddingId/budget', authenticate, (req, res, next) => {
  try {
    const items = queryAll('SELECT * FROM budget_items WHERE wedding_id = ?', [Number(req.params.weddingId)]);
    res.json(items.map(formatBudgetItem));
  } catch (err) { next(err); }
});

// PUT /api/weddings/:weddingId/budget/:id
router.put('/:weddingId/budget/:id', authenticate, (req, res, next) => {
  try {
    const b = req.body;
    execute(`
      UPDATE budget_items SET category = ?, description = ?, vendor_name = ?,
        estimated_cost = ?, actual_cost = ?, paid_status = ?, due_date = ?,
        contributor = ?, notes = ?
      WHERE id = ?
    `, [
      b.category, b.description || null, b.vendorName || null,
      b.estimatedCost || 0, b.actualCost || 0, b.paidStatus || 'UNPAID',
      b.dueDate || null, b.contributor || null, b.notes || null,
      Number(req.params.id)
    ]);
    const item = queryOne('SELECT * FROM budget_items WHERE id = ?', [Number(req.params.id)]);
    res.json(formatBudgetItem(item));
  } catch (err) { next(err); }
});

// DELETE /api/weddings/:weddingId/budget/:id
router.delete('/:weddingId/budget/:id', authenticate, (req, res, next) => {
  try {
    execute('DELETE FROM budget_items WHERE id = ?', [Number(req.params.id)]);
    res.status(204).send();
  } catch (err) { next(err); }
});

function formatBudgetItem(row) {
  if (!row) return null;
  return {
    id: row.id,
    weddingId: row.wedding_id,
    category: row.category,
    description: row.description,
    vendorName: row.vendor_name,
    estimatedCost: row.estimated_cost,
    actualCost: row.actual_cost,
    paidStatus: row.paid_status,
    dueDate: row.due_date,
    contributor: row.contributor,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

module.exports = router;
