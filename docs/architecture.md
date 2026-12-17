# System Architecture — Public Overview

This document provides a **high-level, non-sensitive overview** of the architecture used in the real RateMyHouse application.  
All production persistence, cryptographic authentication, file upload storage, and payment integrations have been intentionally omitted from this public demo.

---

## Core Components (Conceptual)

### 1. Mobile-First Frontend (`public/`)
Handles:
- Collapsible sidebar navigation across Guestbook Wall, Review Form, House Wishlist, and QR Preview
- Interactive 5-star category ratings with live average computation
- Stay-period selection (`day`, `1 night`, `multi-night`)
- Printable A4/A5 QR sign view (`print-qr.html`)

### 2. Mocked API Layer (`server/index.js`)
In the public demo, Express serves static assets and exposes lightweight in-memory routes backed by `server/mockData.js`:
- `GET /api/health` — Server status
- `GET /api/reviews` & `GET /api/reviews/stats` — Sample guestbook entries and aggregate metrics
- `POST /api/reviews` — Session-only review submission (no file uploads, no database writes)
- `GET /api/wishlist` & `POST /api/wishlist/:id/vote` — Sample wishlist items and in-memory voting
- `GET /api/qr` — Generates a non-sensitive demo QR code image

### 3. Production Layers (Private / Omitted)
Not included in this public repository:
- Dual-mode persistence layer (`PostgreSQL` via `pg` in production / `node:sqlite` locally)
- Role-based cryptographic authentication (`HMAC-SHA256` signed viewer cookies, QR access token verification, and admin sessions)
- Admin management dashboard (moderation, QR token rotation, settings)
- `multer` multipart photo upload pipeline and storage
- PayPal SDK / payment verification workflows

---

## Security & Privacy Notes

- No real guest data, photos, or database files are included
- No file or document upload endpoints exist
- No PayPal credentials, links, or payment flows are included
- No admin credentials or token-signing secrets are present
