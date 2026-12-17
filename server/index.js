const express = require('express');
const path = require('path');
const cors = require('cors');
const QRCode = require('qrcode');
const { HOUSE_CONFIG, INITIAL_REVIEWS, INITIAL_WISHLIST } = require('./mockData');

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory demo state (resets on server restart; no database or disk writes)
const reviews = INITIAL_REVIEWS.map(item => ({ ...item }));
const wishlist = INITIAL_WISHLIST.map(item => ({ ...item }));
let nextReviewId = reviews.length + 1;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

function parseRating(value, fallback = 5) {
  const num = parseInt(value, 10);
  if (Number.isNaN(num)) return fallback;
  return Math.min(5, Math.max(1, num));
}

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: 'public-demo',
    appName: HOUSE_CONFIG.appName,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/config', (req, res) => {
  res.json({
    success: true,
    demoMode: true,
    ...HOUSE_CONFIG
  });
});

app.get('/api/reviews', (req, res) => {
  const filter = req.query.filter || 'all';
  const filtered = filter === 'top'
    ? reviews.filter(r => Number(r.rating_overall) >= 4.8)
    : reviews;

  res.json({
    success: true,
    demoMode: true,
    reviews: filtered
  });
});

app.get('/api/reviews/stats', (req, res) => {
  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0
    ? Number((reviews.reduce((sum, r) => sum + Number(r.rating_overall), 0) / totalReviews).toFixed(1))
    : 0;
  const totalVotes = wishlist.reduce((sum, item) => sum + (item.votes || 0), 0);

  res.json({
    success: true,
    stats: {
      totalReviews,
      averageRating,
      totalVotes
    }
  });
});

app.post('/api/reviews', (req, res) => {
  const {
    guest_name,
    stay_date,
    stay_date_end,
    stay_type,
    rating_hospitality,
    rating_cleanliness,
    rating_experience,
    rating_kitchen,
    rating_atmosphere,
    best_highlight,
    advice_improvement,
    voted_item_id
  } = req.body || {};

  if (!guest_name || !String(guest_name).trim()) {
    return res.status(400).json({ success: false, error: 'Inserisci il tuo nome o nickname.' });
  }
  if (!best_highlight || !String(best_highlight).trim()) {
    return res.status(400).json({ success: false, error: 'Racconta cosa ti è piaciuto di più del soggiorno.' });
  }

  const ratings = [
    parseRating(rating_hospitality),
    parseRating(rating_cleanliness),
    parseRating(rating_experience),
    parseRating(rating_kitchen),
    parseRating(rating_atmosphere)
  ];
  const overall = Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1));

  let votedItemTitle = null;
  if (voted_item_id) {
    const targetItem = wishlist.find(i => i.id === Number(voted_item_id) && i.status === 'active');
    if (targetItem) {
      targetItem.votes += 1;
      votedItemTitle = targetItem.title;
    }
  }

  const newReview = {
    id: nextReviewId++,
    guest_name: String(guest_name).trim().slice(0, 60),
    stay_date: stay_date || new Date().toISOString().split('T')[0],
    stay_date_end: stay_type === 'period' ? (stay_date_end || null) : null,
    stay_type: ['day', 'night', 'period'].includes(stay_type) ? stay_type : 'night',
    rating_hospitality: ratings[0],
    rating_cleanliness: ratings[1],
    rating_experience: ratings[2],
    rating_kitchen: ratings[3],
    rating_atmosphere: ratings[4],
    rating_overall: overall,
    best_highlight: String(best_highlight).trim().slice(0, 500),
    advice_improvement: advice_improvement ? String(advice_improvement).trim().slice(0, 300) : '',
    voted_item_title: votedItemTitle,
    created_at: new Date().toISOString().replace('T', ' ').slice(0, 19)
  };

  reviews.unshift(newReview);
  if (reviews.length > 25) {
    reviews.pop();
  }

  res.status(201).json({
    success: true,
    demoMode: true,
    message: 'Demo Mode: recensione aggiunta in memoria per questa sessione!',
    review: newReview
  });
});

app.get('/api/wishlist', (req, res) => {
  const activeItems = wishlist
    .filter(item => item.status === 'active')
    .sort((a, b) => b.votes - a.votes);
  const purchasedItems = wishlist.filter(item => item.status === 'purchased');

  res.json({
    success: true,
    demoMode: true,
    items: activeItems,
    purchasedItems,
    topVotedItem: activeItems[0] || null
  });
});

app.post('/api/wishlist/:id/vote', (req, res) => {
  const itemId = Number(req.params.id);
  const item = wishlist.find(i => i.id === itemId && i.status === 'active');
  if (!item) {
    return res.status(404).json({ success: false, error: 'Oggetto demo non trovato.' });
  }

  item.votes += 1;
  res.json({
    success: true,
    demoMode: true,
    message: `Demo Mode: voto registrato in memoria per "${item.title}"!`,
    item
  });
});

app.get('/api/qr', async (req, res) => {
  try {
    const targetUrl = `http://localhost:${PORT}/`;
    const pngBuffer = await QRCode.toBuffer(targetUrl, {
      type: 'png',
      width: 320,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' }
    });
    res.setHeader('Content-Type', 'image/png');
    res.send(pngBuffer);
  } catch (err) {
    res.status(500).json({ success: false, error: 'Errore nella generazione QR demo.' });
  }
});

app.listen(PORT, () => {
  console.log('====================================================');
  console.log('🏡 RateMyHouse — Public Minimal Demo Server');
  console.log(`👉 Apri nel browser:      http://localhost:${PORT}`);
  console.log(`👉 Anteprima cartello QR: http://localhost:${PORT}/print-qr.html`);
  console.log('ℹ️  Dati solo in memoria (no DB, no upload file, no pagamenti, no Admin)');
  console.log('====================================================');
});
