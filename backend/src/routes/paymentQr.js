const express = require('express');
const { queryAll, queryOne, execute } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/weddings/:weddingId/payment-qr
router.post('/:weddingId/payment-qr', authenticate, (req, res, next) => {
  try {
    const q = req.body;
    const result = execute(`
      INSERT INTO payment_qr_codes (wedding_id, bank_name, account_name, account_number, qr_image_url, description, is_primary)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      Number(req.params.weddingId), q.bankName, q.accountName,
      q.accountNumber || null, q.qrImageUrl || null,
      q.description || null, q.isPrimary ? 1 : 0
    ]);
    const qr = queryOne('SELECT * FROM payment_qr_codes WHERE id = ?', [result.lastInsertRowid]);
    res.json(formatPaymentQr(qr));
  } catch (err) { next(err); }
});

// GET /api/weddings/:weddingId/payment-qr
router.get('/:weddingId/payment-qr', authenticate, (req, res, next) => {
  try {
    const qrs = queryAll('SELECT * FROM payment_qr_codes WHERE wedding_id = ?', [Number(req.params.weddingId)]);
    res.json(qrs.map(formatPaymentQr));
  } catch (err) { next(err); }
});

// PUT /api/weddings/:weddingId/payment-qr/:id
router.put('/:weddingId/payment-qr/:id', authenticate, (req, res, next) => {
  try {
    const q = req.body;
    execute(`
      UPDATE payment_qr_codes SET bank_name = ?, account_name = ?, account_number = ?,
        qr_image_url = ?, description = ?, is_primary = ?
      WHERE id = ?
    `, [
      q.bankName, q.accountName, q.accountNumber || null,
      q.qrImageUrl || null, q.description || null, q.isPrimary ? 1 : 0,
      Number(req.params.id)
    ]);
    const qr = queryOne('SELECT * FROM payment_qr_codes WHERE id = ?', [Number(req.params.id)]);
    res.json(formatPaymentQr(qr));
  } catch (err) { next(err); }
});

// DELETE /api/weddings/:weddingId/payment-qr/:id
router.delete('/:weddingId/payment-qr/:id', authenticate, (req, res, next) => {
  try {
    execute('DELETE FROM payment_qr_codes WHERE id = ?', [Number(req.params.id)]);
    res.status(204).send();
  } catch (err) { next(err); }
});

function formatPaymentQr(row) {
  if (!row) return null;
  return {
    id: row.id,
    weddingId: row.wedding_id,
    bankName: row.bank_name,
    accountName: row.account_name,
    accountNumber: row.account_number,
    qrImageUrl: row.qr_image_url,
    description: row.description,
    isPrimary: !!row.is_primary,
    createdAt: row.created_at,
  };
}

module.exports = router;
