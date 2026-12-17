# API Reference — Mock Version

This document describes the **mocked API endpoints** included in the public demo version of RateMyHouse.  
All responses operate strictly in memory using sample data and reset when the server restarts.

---

## GET `/api/health`

Returns basic server status and demo mode indicator.

## GET `/api/reviews?filter=all|top`

Returns the list of mock guestbook reviews (`all` or `top` for 5-star reviews).

## GET `/api/reviews/stats`

Returns aggregate average rating and total review count from the in-memory store.

## POST `/api/reviews`

Simulates submitting a text/star review in memory for the current demo session. File uploads and payment fields are disabled.

## GET `/api/wishlist`

Returns the sample wishlist items and the top-voted item.

## POST `/api/wishlist/:id/vote`

Increments the mock vote counter for a wishlist item in memory.

## GET `/api/qr`

Returns a PNG QR Code image pointing to the local demo URL (no access tokens embedded).
