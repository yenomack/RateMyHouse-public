# RateMyHouse — Public Demo Version

This repository contains the **public, minimal demo version** of **RateMyHouse**, a mobile-first digital guestbook web application designed for home hospitality via QR Code.

> **Important Notice**  
> All production backend capabilities—including PostgreSQL/SQLite persistence, cryptographic QR token authentication (`HMAC-SHA256` + `HttpOnly` cookies), the Admin management panel, Multer photo/file uploads, and the PayPal donation/payment gateway—have been intentionally removed.  
> This repository is designed for **portfolio and demonstration purposes only**.

---

## Overview

In the full production system, RateMyHouse provides:
- Instant guest entry through a physical printable QR Code with role-based token verification (`guest`, `viewer`, `admin`)
- Themed star-rating reviews, stay-period tracking, and photo memory uploads
- A shared house wishlist with voting and common-fund payment integration
- Dual-mode database persistence (PostgreSQL in production / SQLite locally)

This public demo showcases:
- The visual layout and mobile-first UI (Sidebar navigation, Bacheca Ricordi, interactive star-rating form, Wishlist voting cards, and QR sign preview)
- Clean separation between presentation and mocked API routes
- Safe, in-memory simulated interactions (session-only; state resets on restart)

---

## Intentionally Removed / Mocked Features

- **Database Persistence:** replaced with an in-memory mock dataset (`server/mockData.js`)
- **Authentication & Admin Panel:** QR access gate and admin management routes are omitted so visitors can explore the UI immediately
- **File / Photo Uploads:** `multer` upload endpoints and disk storage have been removed
- **Payment Gateway (PayPal):** PayPal SDK integration, `paypal.me` links, and monetary transaction flows have been removed

---

## Running Locally

```bash
npm install
npm start
```

Then open `http://localhost:3000` in your browser (or `http://localhost:3000/print-qr.html` for the printable QR sign preview).

---

## Project Structure

```text
RateMyHouse-public/
├── docs/
│   ├── architecture.md     # High-level overview & production vs demo differences
│   └── api-reference.md    # Mock API endpoints reference
├── public/
│   ├── css/style.css       # Custom styles & print rules
│   ├── js/app.js           # Client UI logic & in-memory demo handlers
│   ├── index.html          # Main guestbook single-page UI
│   └── print-qr.html       # Printable QR sign preview
├── server/
│   ├── index.js            # Express server entrypoint
│   └── mockData.js         # Static mock reviews & wishlist items
├── LICENSE
└── package.json
```
