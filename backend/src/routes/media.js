const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { queryOne, execute } = require('../db');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const subDir = req.uploadSubDir || 'misc';
    const uploadPath = path.join(__dirname, '..', '..', 'uploads', subDir, req.params.weddingId);
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

// ==================== Audio Guestbook ====================

// POST /api/weddings/:weddingId/audio (Public)
router.post('/:weddingId/audio', (req, res, next) => {
  req.uploadSubDir = 'audio';
  next();
}, upload.single('file'), (req, res, next) => {
  try {
    const fileUrl = `/uploads/audio/${req.params.weddingId}/${req.file.filename}`;

    const result = execute(`
      INSERT INTO audio_guestbook (wedding_id, guest_id, guest_name, file_url, duration_seconds)
      VALUES (?, ?, ?, ?, ?)
    `, [
      Number(req.params.weddingId),
      req.body.guestId ? Number(req.body.guestId) : null,
      req.body.guestName || null,
      fileUrl,
      req.body.duration ? Number(req.body.duration) : 0
    ]);

    const audio = queryOne('SELECT * FROM audio_guestbook WHERE id = ?', [result.lastInsertRowid]);
    res.json(formatAudio(audio));
  } catch (err) { next(err); }
});

// GET /api/weddings/:weddingId/audio
router.get('/:weddingId/audio', (req, res, next) => {
  try {
    const { queryAll } = require('../db');
    const audios = queryAll('SELECT * FROM audio_guestbook WHERE wedding_id = ? ORDER BY created_at DESC', [Number(req.params.weddingId)]);
    res.json(audios.map(formatAudio));
  } catch (err) { next(err); }
});

// ==================== Media Uploads ====================

// POST /api/weddings/:weddingId/media (Public)
router.post('/:weddingId/media', (req, res, next) => {
  req.uploadSubDir = 'media';
  next();
}, upload.single('file'), (req, res, next) => {
  try {
    const fileUrl = `/uploads/media/${req.params.weddingId}/${req.file.filename}`;

    const result = execute(`
      INSERT INTO media_uploads (wedding_id, guest_id, guest_name, file_url, file_type, file_size, caption)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      Number(req.params.weddingId),
      req.body.guestId ? Number(req.body.guestId) : null,
      req.body.guestName || null,
      fileUrl,
      req.file.mimetype,
      req.file.size,
      req.body.caption || null
    ]);

    const media = queryOne('SELECT * FROM media_uploads WHERE id = ?', [result.lastInsertRowid]);
    res.json(formatMedia(media));
  } catch (err) { next(err); }
});

// GET /api/weddings/:weddingId/media
router.get('/:weddingId/media', (req, res, next) => {
  try {
    const { queryAll } = require('../db');
    const medias = queryAll('SELECT * FROM media_uploads WHERE wedding_id = ? ORDER BY created_at DESC', [Number(req.params.weddingId)]);
    res.json(medias.map(formatMedia));
  } catch (err) { next(err); }
});

// ==================== Formatters ====================

function formatAudio(row) {
  if (!row) return null;
  return {
    id: row.id,
    weddingId: row.wedding_id,
    guestId: row.guest_id,
    guestName: row.guest_name,
    fileUrl: row.file_url,
    durationSeconds: row.duration_seconds,
    createdAt: row.created_at,
  };
}

function formatMedia(row) {
  if (!row) return null;
  return {
    id: row.id,
    weddingId: row.wedding_id,
    guestId: row.guest_id,
    guestName: row.guest_name,
    fileUrl: row.file_url,
    fileType: row.file_type,
    fileSize: row.file_size,
    caption: row.caption,
    createdAt: row.created_at,
  };
}

module.exports = router;
