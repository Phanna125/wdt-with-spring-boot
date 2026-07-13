# 💒 WedPlan — Next-Gen Wedding Platform

A premium, full-stack wedding SaaS ecosystem built with **Spring Boot 3.4** + **React 19** + **Vite**.

## Quick Start

### Prerequisites
- **Java 21+** (for backend)
- **Node.js 18+** (for frontend)
- No PostgreSQL needed for development (uses H2 in-memory DB)

### 1. Start the Backend
```bash
cd backend
./mvnw spring-boot:run
```
Backend runs on **http://localhost:8080**
- H2 Console: http://localhost:8080/h2-console (JDBC URL: `jdbc:h2:mem:weddingdb`)

### 2. Start the Frontend
```bash
cd frontend
npm install   # first time only
npm run dev
```
Frontend runs on **http://localhost:5173**

### 3. Open in Browser
Navigate to http://localhost:5173 — you'll see the login page.

---

## Architecture

```
[ React / Vite Frontend ]  →  Port 5173
         │
         ▼ (Vite Proxy → /api/*)
[ Spring Boot Backend ]    →  Port 8080
         │
    ┌────┴────┐
    ▼         ▼
[ H2 DB ]  [ Local FS ]
(Dev)      (Uploads)
```

## Features

### 🎊 Guest Portal (`/invite/:token`)
- **Animated Hero** with couple names, countdown timer, venue
- **Dynamic Multi-Event Timeline** — vertical scrollable schedule
- **Segmented RSVP** ("Grandma Filter") — guests only see their invited events
- **Ang Pao Gateway** — banking QR codes with copy-to-clipboard
- **Audio Guestbook** — in-browser voice recorder
- **Media Hub** — drag-and-drop photo/video upload
- **Interactive Map** — OpenStreetMap embed with Google Maps & Grab deep links
- **Seating Finder** — personal table assignment lookup

### 📊 Couple's Dashboard (`/dashboard`)
- **RSVP-Linked Budget Calculator** — real-time per-head cost as guests RSVP
- **Who-Paid-What Tracker** — contributor progress bars
- **Guest Manager** — CRUD, search, unique invite link generation
- **Event Manager** — multi-event scheduling with GPS, ordering, colors
- **Budget Tracker** — categories, vendor tracking, payment status
- **Interactive Seating Chart** — drag-and-drop table builder
- **Live Announcement Board** — push updates to guests
- **Media Gallery** — photos grid, audio guestbook playback
- **Payment Setup** — Ang Pao QR code management

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, Framer Motion, Zustand, Lucide Icons |
| Backend | Spring Boot 3.4, Java 21, Spring Security (JWT) |
| Database | H2 (dev) / PostgreSQL (prod), Flyway migrations |
| Auth | JWT tokens, stateless REST |
| Design | Custom CSS, Glassmorphism, Rose Gold palette, Dark Mode |

## Database Schema (12 Tables)
`users` → `weddings` → `guests` → `events` → `guest_events` → `rsvps` → `budget_items` → `seating_tables` → `audio_guestbook` → `media_uploads` → `announcements` → `payment_qr_codes`

## API Endpoints
| Module | Endpoint | Auth |
|--------|----------|------|
| Auth | `POST /api/auth/register`, `/login` | Public |
| Weddings | `/api/weddings/*` | JWT |
| Guests | `/api/weddings/{id}/guests/*` | JWT |
| Events | `/api/weddings/{id}/events/*` | JWT |
| RSVP | `/api/rsvp/{token}` | Token (public) |
| Budget | `/api/weddings/{id}/budget/*` | JWT |
| Seating | `/api/weddings/{id}/seating/*` | JWT |
| Media | `/api/weddings/{id}/media/*`, `/audio` | Public |
| Announcements | `/api/weddings/{id}/announcements/*` | JWT |
| Payments | `/api/weddings/{id}/payment-qr/*` | JWT |

## Production Deployment
1. Set `spring.profiles.active=prod` for PostgreSQL
2. Configure `DATABASE_URL`, `JWT_SECRET` environment variables
3. Build frontend: `cd frontend && npm run build`
4. Serve `dist/` from Vercel/Nginx
5. Deploy backend JAR to AWS/Render
# wdt-with-spring-boot
