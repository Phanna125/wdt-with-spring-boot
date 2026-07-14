const express = require('express');
const router = express.Router();
const { queryAll, queryOne, execute } = require('../db');
const { authenticate } = require('../middleware/auth');

// GET /api/weddings/:id/ledger - Get all ledger entries for a wedding
router.get('/:id/ledger', authenticate, (req, res) => {
  const weddingId = parseInt(req.params.id);

  // Verify ownership
  const wedding = queryOne('SELECT id FROM weddings WHERE id = ? AND user_id = ?', [weddingId, req.user.id]);
  if (!wedding) {
    return res.status(404).json({ message: 'Wedding not found or unauthorized' });
  }

  const entries = queryAll(`
    SELECT * FROM cash_ledger 
    WHERE wedding_id = ?
    ORDER BY recorded_at DESC
  `, [weddingId]);

  res.json(entries);
});

// POST /api/weddings/:id/ledger - Add a new cash entry
router.post('/:id/ledger', authenticate, (req, res) => {
  const weddingId = parseInt(req.params.id);
  const { guest_id, guest_name, amount, gift_type } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: 'Valid amount is required' });
  }

  if (!['CHONG_DAI', 'ENVELOPE'].includes(gift_type)) {
    return res.status(400).json({ message: 'Invalid gift type. Must be CHONG_DAI or ENVELOPE' });
  }

  // Verify ownership
  const wedding = queryOne('SELECT id FROM weddings WHERE id = ? AND user_id = ?', [weddingId, req.user.id]);
  if (!wedding) {
    return res.status(404).json({ message: 'Wedding not found or unauthorized' });
  }

  const { lastInsertRowid } = execute(`
    INSERT INTO cash_ledger (wedding_id, guest_id, guest_name, amount, gift_type)
    VALUES (?, ?, ?, ?, ?)
  `, [weddingId, guest_id || null, guest_name || null, amount, gift_type]);

  const newEntry = queryOne('SELECT * FROM cash_ledger WHERE id = ?', [lastInsertRowid]);
  res.status(201).json(newEntry);
});

module.exports = router;
