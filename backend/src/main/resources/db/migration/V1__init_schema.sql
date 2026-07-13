-- V1: Initial Schema for Wedding Platform
-- ==========================================

-- Users table (couples/admins)
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'COUPLE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Weddings table
CREATE TABLE weddings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    wedding_date DATE,
    venue VARCHAR(500),
    description TEXT,
    budget_cap DECIMAL(15, 2) DEFAULT 0,
    cover_image_url VARCHAR(1000),
    groom_name VARCHAR(255),
    bride_name VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Guests table
CREATE TABLE guests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    wedding_id BIGINT NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255),
    dietary_restrictions VARCHAR(500),
    access_token VARCHAR(100) NOT NULL UNIQUE,
    group_name VARCHAR(100),
    table_number VARCHAR(50),
    plus_one_allowed BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

-- Events table (sub-events within a wedding)
CREATE TABLE events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    wedding_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    location VARCHAR(500),
    address VARCHAR(500),
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    event_order INT DEFAULT 0,
    latitude DOUBLE,
    longitude DOUBLE,
    icon VARCHAR(100) DEFAULT 'calendar',
    color VARCHAR(50) DEFAULT '#D4A373',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

-- Guest-Event bridge table (controls which guests see which events - "Grandma Filter")
CREATE TABLE guest_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    guest_id BIGINT NOT NULL,
    event_id BIGINT NOT NULL,
    FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    UNIQUE (guest_id, event_id)
);

-- RSVPs table
CREATE TABLE rsvps (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    guest_id BIGINT NOT NULL,
    event_id BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    plus_one_count INT DEFAULT 0,
    notes TEXT,
    responded_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    UNIQUE (guest_id, event_id)
);

-- Budget Items table
CREATE TABLE budget_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    wedding_id BIGINT NOT NULL,
    category VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    vendor_name VARCHAR(255),
    estimated_cost DECIMAL(15, 2) DEFAULT 0,
    actual_cost DECIMAL(15, 2) DEFAULT 0,
    paid_status VARCHAR(50) NOT NULL DEFAULT 'UNPAID',
    due_date DATE,
    contributor VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

-- Seating Tables
CREATE TABLE seating_tables (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    wedding_id BIGINT NOT NULL,
    table_name VARCHAR(100) NOT NULL,
    capacity INT DEFAULT 10,
    position_x DOUBLE DEFAULT 0,
    position_y DOUBLE DEFAULT 0,
    shape VARCHAR(50) DEFAULT 'ROUND',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

-- Audio Guestbook entries
CREATE TABLE audio_guestbook (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    wedding_id BIGINT NOT NULL,
    guest_id BIGINT,
    guest_name VARCHAR(255),
    file_url VARCHAR(1000) NOT NULL,
    duration_seconds INT DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE,
    FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE SET NULL
);

-- Media uploads (photos/videos from guests)
CREATE TABLE media_uploads (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    wedding_id BIGINT NOT NULL,
    guest_id BIGINT,
    guest_name VARCHAR(255),
    file_url VARCHAR(1000) NOT NULL,
    file_type VARCHAR(50),
    file_size BIGINT DEFAULT 0,
    caption TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE,
    FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE SET NULL
);

-- Announcements
CREATE TABLE announcements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    wedding_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    channel VARCHAR(50) DEFAULT 'ALL',
    is_pinned BOOLEAN DEFAULT FALSE,
    sent_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);

-- Payment QR Codes (Ang Pao)
CREATE TABLE payment_qr_codes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    wedding_id BIGINT NOT NULL,
    bank_name VARCHAR(255) NOT NULL,
    account_name VARCHAR(255) NOT NULL,
    account_number VARCHAR(100),
    qr_image_url VARCHAR(1000),
    description VARCHAR(500),
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wedding_id) REFERENCES weddings(id) ON DELETE CASCADE
);
