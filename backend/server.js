const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./src/db');

// Route imports
const authRoutes = require('./src/routes/auth');
const weddingRoutes = require('./src/routes/weddings');
const guestRoutes = require('./src/routes/guests');
const eventRoutes = require('./src/routes/events');
const rsvpRoutes = require('./src/routes/rsvp');
const budgetRoutes = require('./src/routes/budget');
const seatingRoutes = require('./src/routes/seating');
const announcementRoutes = require('./src/routes/announcements');
const paymentQrRoutes = require('./src/routes/paymentQr');
const mediaRoutes = require('./src/routes/media');
const ledgerRoutes = require('./src/routes/ledger');

const app = express();
const PORT = process.env.PORT || 8080;

// ==================== Middleware ====================
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==================== Routes ====================
app.use('/api/auth', authRoutes);
app.use('/api/weddings', weddingRoutes);
app.use('/api/weddings', guestRoutes);
app.use('/api/weddings', eventRoutes);
app.use('/api/rsvp', rsvpRoutes);
app.use('/api/weddings', budgetRoutes);
app.use('/api/weddings', seatingRoutes);
app.use('/api/weddings', announcementRoutes);
app.use('/api/weddings', paymentQrRoutes);
app.use('/api/weddings', mediaRoutes);
app.use('/api/weddings', ledgerRoutes);

// ==================== Error Handler ====================
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Internal server error' });
});

// ==================== Start ====================
async function start() {
  await initDb();
  app.listen(PORT, () => {
    console.log(`🚀 Wedding Platform API running on http://localhost:${PORT}`);
  });
}

start().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

module.exports = app;
