const express = require('express');
const { queryAll, queryOne, execute } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// POST /api/weddings
router.post('/', authenticate, (req, res, next) => {
  try {
    const w = req.body;
    const result = execute(`
      INSERT INTO weddings (user_id, title, wedding_date, venue, description, budget_cap, cover_image_url, groom_name, bride_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      req.user.id, w.title, w.weddingDate || null, w.venue || null,
      w.description || null, w.budgetCap || 0, w.coverImageUrl || null,
      w.groomName || null, w.brideName || null
    ]);
    const wedding = queryOne('SELECT * FROM weddings WHERE id = ?', [result.lastInsertRowid]);
    res.json(formatWedding(wedding));
  } catch (err) { next(err); }
});

// GET /api/weddings
router.get('/', authenticate, (req, res, next) => {
  try {
    const weddings = queryAll('SELECT * FROM weddings WHERE user_id = ?', [req.user.id]);
    res.json(weddings.map(formatWedding));
  } catch (err) { next(err); }
});

// GET /api/weddings/:id
router.get('/:id', authenticate, (req, res, next) => {
  try {
    const wedding = queryOne('SELECT * FROM weddings WHERE id = ?', [Number(req.params.id)]);
    if (!wedding) return res.status(404).json({ message: 'Wedding not found' });
    res.json(formatWedding(wedding));
  } catch (err) { next(err); }
});

// PUT /api/weddings/:id
router.put('/:id', authenticate, (req, res, next) => {
  try {
    const w = req.body;
    execute(`
      UPDATE weddings SET title = ?, wedding_date = ?, venue = ?, description = ?,
        budget_cap = ?, cover_image_url = ?, groom_name = ?, bride_name = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `, [
      w.title, w.weddingDate || null, w.venue || null, w.description || null,
      w.budgetCap || 0, w.coverImageUrl || null, w.groomName || null,
      w.brideName || null, Number(req.params.id)
    ]);
    const wedding = queryOne('SELECT * FROM weddings WHERE id = ?', [Number(req.params.id)]);
    res.json(formatWedding(wedding));
  } catch (err) { next(err); }
});

// DELETE /api/weddings/:id
router.delete('/:id', authenticate, (req, res, next) => {
  try {
    execute('DELETE FROM weddings WHERE id = ?', [Number(req.params.id)]);
    res.status(204).send();
  } catch (err) { next(err); }
});

// GET /api/weddings/:id/stats
router.get('/:id/stats', authenticate, (req, res, next) => {
  try {
    const weddingId = Number(req.params.id);
    const wedding = queryOne('SELECT * FROM weddings WHERE id = ?', [weddingId]);
    if (!wedding) return res.status(404).json({ message: 'Wedding not found' });

    const guests = queryAll('SELECT * FROM guests WHERE wedding_id = ?', [weddingId]);
    const events = queryAll('SELECT * FROM events WHERE wedding_id = ? ORDER BY event_order ASC', [weddingId]);
    const budgetItems = queryAll('SELECT * FROM budget_items WHERE wedding_id = ?', [weddingId]);

    let totalAttending = 0, totalDeclined = 0, totalPending = 0;
    const eventStats = [];

    for (const event of events) {
      const attending = queryOne("SELECT COUNT(*) as cnt FROM rsvps WHERE event_id = ? AND status = 'ATTENDING'", [event.id]).cnt;
      const declined = queryOne("SELECT COUNT(*) as cnt FROM rsvps WHERE event_id = ? AND status = 'DECLINED'", [event.id]).cnt;
      const pending = queryOne("SELECT COUNT(*) as cnt FROM rsvps WHERE event_id = ? AND status = 'PENDING'", [event.id]).cnt;

      totalAttending += attending;
      totalDeclined += declined;
      totalPending += pending;

      eventStats.push({
        eventId: event.id,
        eventName: event.name,
        attending,
        declined,
        pending,
      });
    }

    // Count plus-ones from attending RSVPs
    let totalPlusOnes = 0;
    for (const guest of guests) {
      const rsvps = queryAll("SELECT * FROM rsvps WHERE guest_id = ? AND status = 'ATTENDING'", [guest.id]);
      for (const rsvp of rsvps) {
        totalPlusOnes += rsvp.plus_one_count || 0;
      }
    }

    // Budget aggregation
    let totalEstimatedBudget = 0, totalActualSpent = 0;
    const contributorTotals = {};
    for (const item of budgetItems) {
      totalEstimatedBudget += item.estimated_cost || 0;
      totalActualSpent += item.actual_cost || 0;
      if (item.contributor) {
        contributorTotals[item.contributor] = (contributorTotals[item.contributor] || 0) + (item.actual_cost || 0);
      }
    }

    // Per-head cost
    const totalHeads = totalAttending + totalPlusOnes;
    const perHeadCost = totalHeads > 0 && totalEstimatedBudget > 0
      ? Math.round((totalEstimatedBudget / totalHeads) * 100) / 100
      : 0;

    // Media counts
    const mediaCount = queryOne('SELECT COUNT(*) as cnt FROM media_uploads WHERE wedding_id = ?', [weddingId]).cnt;
    const audioCount = queryOne('SELECT COUNT(*) as cnt FROM audio_guestbook WHERE wedding_id = ?', [weddingId]).cnt;

    res.json({
      totalGuests: guests.length,
      totalAttending,
      totalDeclined,
      totalPending,
      totalPlusOnes,
      totalEstimatedBudget,
      totalActualSpent,
      budgetCap: wedding.budget_cap || 0,
      perHeadCost,
      mediaCount,
      audioCount,
      eventStats,
      contributorTotals,
    });
  } catch (err) { next(err); }
});

function formatWedding(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    weddingDate: row.wedding_date,
    venue: row.venue,
    description: row.description,
    budgetCap: row.budget_cap,
    coverImageUrl: row.cover_image_url,
    groomName: row.groom_name,
    brideName: row.bride_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

module.exports = router;
