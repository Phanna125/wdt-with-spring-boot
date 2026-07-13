const express = require('express');
const { queryAll, queryOne, execute } = require('../db');

const router = express.Router();

/**
 * GET /api/rsvp/:token — Get all guest portal data for a specific access token.
 * Public endpoint — no authentication required.
 */
router.get('/:token', (req, res, next) => {
  try {
    const guest = queryOne('SELECT * FROM guests WHERE access_token = ?', [req.params.token]);
    if (!guest) return res.status(404).json({ message: 'Invalid access token' });

    const wedding = queryOne('SELECT * FROM weddings WHERE id = ?', [guest.wedding_id]);

    // Get events for this guest (Grandma Filter)
    const guestEvents = queryAll('SELECT * FROM guest_events WHERE guest_id = ?', [guest.id]);
    let events;
    if (guestEvents.length > 0) {
      const eventIds = guestEvents.map(ge => ge.event_id);
      const placeholders = eventIds.map(() => '?').join(',');
      events = queryAll(`SELECT * FROM events WHERE id IN (${placeholders}) ORDER BY event_order ASC`, eventIds);
    } else {
      // If no specific assignments, show all events
      events = queryAll('SELECT * FROM events WHERE wedding_id = ? ORDER BY event_order ASC', [guest.wedding_id]);
    }

    const rsvps = queryAll('SELECT * FROM rsvps WHERE guest_id = ?', [guest.id]);
    const paymentQrCodes = queryAll('SELECT * FROM payment_qr_codes WHERE wedding_id = ?', [wedding.id]);
    const announcements = queryAll('SELECT * FROM announcements WHERE wedding_id = ? ORDER BY created_at DESC', [wedding.id]);
    const seatingTables = queryAll('SELECT * FROM seating_tables WHERE wedding_id = ?', [wedding.id]);

    res.json({
      wedding: formatWedding(wedding),
      guest: formatGuest(guest),
      events: events.map(formatEvent),
      rsvps: rsvps.map(formatRsvp),
      paymentQrCodes: paymentQrCodes.map(formatPaymentQr),
      announcements: announcements.map(formatAnnouncement),
      seatingTables: seatingTables.map(formatSeatingTable),
    });
  } catch (err) { next(err); }
});

/**
 * POST /api/rsvp/:token — Submit RSVP responses for multiple events at once.
 * Public endpoint — no authentication required.
 */
router.post('/:token', (req, res, next) => {
  try {
    const guest = queryOne('SELECT * FROM guests WHERE access_token = ?', [req.params.token]);
    if (!guest) return res.status(404).json({ message: 'Invalid access token' });

    const { dietaryRestrictions, notes, eventRsvps } = req.body;

    // Update guest dietary restrictions if provided
    if (dietaryRestrictions !== undefined) {
      execute('UPDATE guests SET dietary_restrictions = ? WHERE id = ?', [dietaryRestrictions, guest.id]);
    }

    const savedRsvps = [];

    for (const eventRsvp of eventRsvps) {
      const existing = queryOne('SELECT * FROM rsvps WHERE guest_id = ? AND event_id = ?', [guest.id, eventRsvp.eventId]);

      if (existing) {
        execute(`
          UPDATE rsvps SET status = ?, plus_one_count = ?, notes = ?, responded_at = datetime('now')
          WHERE id = ?
        `, [
          eventRsvp.status,
          eventRsvp.plusOneCount || 0,
          notes || null,
          existing.id
        ]);
        const updated = queryOne('SELECT * FROM rsvps WHERE id = ?', [existing.id]);
        savedRsvps.push(formatRsvp(updated));
      } else {
        const result = execute(`
          INSERT INTO rsvps (guest_id, event_id, status, plus_one_count, notes, responded_at)
          VALUES (?, ?, ?, ?, ?, datetime('now'))
        `, [
          guest.id, eventRsvp.eventId, eventRsvp.status,
          eventRsvp.plusOneCount || 0, notes || null
        ]);
        const newRsvp = queryOne('SELECT * FROM rsvps WHERE id = ?', [result.lastInsertRowid]);
        savedRsvps.push(formatRsvp(newRsvp));
      }
    }

    res.json(savedRsvps);
  } catch (err) { next(err); }
});

// ==================== Formatters ====================

function formatWedding(row) {
  if (!row) return null;
  return {
    id: row.id, userId: row.user_id, title: row.title,
    weddingDate: row.wedding_date, venue: row.venue, description: row.description,
    budgetCap: row.budget_cap, coverImageUrl: row.cover_image_url,
    groomName: row.groom_name, brideName: row.bride_name,
    createdAt: row.created_at, updatedAt: row.updated_at,
  };
}

function formatGuest(row) {
  if (!row) return null;
  return {
    id: row.id, weddingId: row.wedding_id, fullName: row.full_name,
    phone: row.phone, email: row.email, dietaryRestrictions: row.dietary_restrictions,
    accessToken: row.access_token, groupName: row.group_name,
    tableNumber: row.table_number, plusOneAllowed: !!row.plus_one_allowed,
    notes: row.notes, createdAt: row.created_at,
  };
}

function formatEvent(row) {
  if (!row) return null;
  return {
    id: row.id, weddingId: row.wedding_id, name: row.name,
    description: row.description, location: row.location, address: row.address,
    startTime: row.start_time, endTime: row.end_time, eventOrder: row.event_order,
    latitude: row.latitude, longitude: row.longitude, icon: row.icon,
    color: row.color, createdAt: row.created_at,
  };
}

function formatRsvp(row) {
  if (!row) return null;
  return {
    id: row.id, guestId: row.guest_id, eventId: row.event_id,
    status: row.status, plusOneCount: row.plus_one_count,
    notes: row.notes, respondedAt: row.responded_at, createdAt: row.created_at,
  };
}

function formatPaymentQr(row) {
  if (!row) return null;
  return {
    id: row.id, weddingId: row.wedding_id, bankName: row.bank_name,
    accountName: row.account_name, accountNumber: row.account_number,
    qrImageUrl: row.qr_image_url, description: row.description,
    isPrimary: !!row.is_primary, createdAt: row.created_at,
  };
}

function formatAnnouncement(row) {
  if (!row) return null;
  return {
    id: row.id, weddingId: row.wedding_id, title: row.title,
    message: row.message, channel: row.channel, isPinned: !!row.is_pinned,
    sentAt: row.sent_at, createdAt: row.created_at,
  };
}

function formatSeatingTable(row) {
  if (!row) return null;
  return {
    id: row.id, weddingId: row.wedding_id, tableName: row.table_name,
    capacity: row.capacity, positionX: row.position_x, positionY: row.position_y,
    shape: row.shape, createdAt: row.created_at,
  };
}

module.exports = router;
