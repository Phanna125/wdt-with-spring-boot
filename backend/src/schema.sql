-- SQLite schema for Wedding Platform
-- Equivalent to V1__init_schema.sql adapted for SQLite

-- Users table (couples/admins)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'COUPLE',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Weddings table
CREATE TABLE IF NOT EXISTS weddings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    wedding_date TEXT,
    venue TEXT,
    description TEXT,
    budget_cap REAL DEFAULT 0,
    cover_image_url TEXT,
    groom_name TEXT,
    bride_name TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Guests table
CREATE TABLE IF NOT EXISTS guests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wedding_id INTEGER NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    dietary_restrictions TEXT,
    access_token TEXT NOT NULL UNIQUE,
    group_name TEXT,
    table_number TEXT,
    plus_one_allowed INTEGER DEFAULT 0,
    notes TEXT,
    checked_in_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

-- Events table (sub-events within a wedding)
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wedding_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    location TEXT,
    address TEXT,
    start_time TEXT,
    end_time TEXT,
    event_order INTEGER DEFAULT 0,
    latitude REAL,
    longitude REAL,
    icon TEXT DEFAULT 'calendar',
    color TEXT DEFAULT '#D4A373',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

-- Guest-Event bridge table (controls which guests see which events - "Grandma Filter")
CREATE TABLE IF NOT EXISTS guest_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guest_id INTEGER NOT NULL,
    event_id INTEGER NOT NULL,
    FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    UNIQUE (guest_id, event_id)
);

-- RSVPs table
CREATE TABLE IF NOT EXISTS rsvps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guest_id INTEGER NOT NULL,
    event_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING',
    plus_one_count INTEGER DEFAULT 0,
    notes TEXT,
    responded_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    UNIQUE (guest_id, event_id)
);

-- Budget Items table
CREATE TABLE IF NOT EXISTS budget_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wedding_id INTEGER NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    vendor_name TEXT,
    estimated_cost REAL DEFAULT 0,
    actual_cost REAL DEFAULT 0,
    paid_status TEXT NOT NULL DEFAULT 'UNPAID',
    due_date TEXT,
    contributor TEXT,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

-- Seating Tables
CREATE TABLE IF NOT EXISTS seating_tables (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wedding_id INTEGER NOT NULL,
    table_name TEXT NOT NULL,
    capacity INTEGER DEFAULT 10,
    position_x REAL DEFAULT 0,
    position_y REAL DEFAULT 0,
    shape TEXT DEFAULT 'ROUND',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

-- Audio Guestbook entries
CREATE TABLE IF NOT EXISTS audio_guestbook (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wedding_id INTEGER NOT NULL,
    guest_id INTEGER,
    guest_name TEXT,
    file_url TEXT NOT NULL,
    duration_seconds INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE,
    FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE SET NULL
);

-- Media uploads (photos/videos from guests)
CREATE TABLE IF NOT EXISTS media_uploads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wedding_id INTEGER NOT NULL,
    guest_id INTEGER,
    guest_name TEXT,
    file_url TEXT NOT NULL,
    file_type TEXT,
    file_size INTEGER DEFAULT 0,
    caption TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE,
    FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE SET NULL
);

-- Announcements
CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wedding_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    channel TEXT DEFAULT 'ALL',
    is_pinned INTEGER DEFAULT 0,
    sent_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

-- Payment QR Codes (Ang Pao)
CREATE TABLE IF NOT EXISTS payment_qr_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wedding_id INTEGER NOT NULL,
    bank_name TEXT NOT NULL,
    account_name TEXT NOT NULL,
    account_number TEXT,
    qr_image_url TEXT,
    description TEXT,
    is_primary INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

-- Cash Ledger for Financial Reciprocity
CREATE TABLE IF NOT EXISTS cash_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wedding_id INTEGER NOT NULL,
    guest_id INTEGER,
    guest_name TEXT,
    amount REAL NOT NULL,
    gift_type TEXT NOT NULL DEFAULT 'ENVELOPE',
    recorded_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE,
    FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE SET NULL
);
