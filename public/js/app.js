// RateMyHouse Public Demo — Client Logic (strictly in-memory / mock API)
let currentFilter = 'all';
let currentStayDateMode = 'night';

document.addEventListener('DOMContentLoaded', async () => {
  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('stay_date');
  if (dateInput) dateInput.value = today;
  const dateStart = document.getElementById('stay_date_start');
  if (dateStart) dateStart.value = today;

  setupStarListeners();
  await loadAppConfig();
  await Promise.all([loadStats(), loadReviews('all'), loadWishlist()]);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleSidebar(false);
  });
});

function toggleSidebar(open) {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (!sidebar || !overlay) return;

  const isOpen = sidebar.classList.contains('translate-x-0');
  const shouldOpen = open !== undefined ? open : !isOpen;

  if (shouldOpen) {
    sidebar.classList.remove('-translate-x-full');
    sidebar.classList.add('translate-x-0');
    overlay.classList.remove('opacity-0', 'pointer-events-none');
    overlay.classList.add('opacity-100', 'pointer-events-auto');
  } else {
    sidebar.classList.remove('translate-x-0');
    sidebar.classList.add('-translate-x-full');
    overlay.classList.remove('opacity-100', 'pointer-events-auto');
    overlay.classList.add('opacity-0', 'pointer-events-none');
  }
}

function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = `fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-xl text-white text-sm font-semibold transition-all duration-300 ${
    type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
  }`;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3500);
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('bg-amber-500', 'text-white', 'shadow-sm');
    btn.classList.add('text-slate-600', 'hover:bg-slate-100');
    const sub = btn.querySelector('.tab-btn-subtitle');
    if (sub) {
      sub.classList.remove('text-amber-100');
      sub.classList.add('text-slate-400');
    }
  });
  document.querySelectorAll('.quick-tab-btn').forEach(btn => {
    btn.classList.remove('bg-amber-500', 'text-white');
    btn.classList.add('text-slate-600', 'hover:bg-slate-100');
  });

  const target = document.getElementById(tabId);
  if (target) target.classList.add('active');

  const navBtn = document.getElementById(`nav-${tabId}`);
  if (navBtn) {
    navBtn.classList.remove('text-slate-600', 'hover:bg-slate-100');
    navBtn.classList.add('bg-amber-500', 'text-white', 'shadow-sm');
    const sub = navBtn.querySelector('.tab-btn-subtitle');
    if (sub) {
      sub.classList.remove('text-slate-400');
      sub.classList.add('text-amber-100');
    }
  }

  const quickBtn = document.getElementById(`quick-${tabId}`);
  if (quickBtn) {
    quickBtn.classList.remove('text-slate-600', 'hover:bg-slate-100');
    quickBtn.classList.add('bg-amber-500', 'text-white');
  }
}

async function loadAppConfig() {
  try {
    const res = await fetch('/api/config');
    const data = await res.json();
    if (!data.success) return;
    const headerName = document.getElementById('header-house-name');
    const sidebarName = document.getElementById('sidebar-house-name');
    const tagline = document.getElementById('header-tagline');
    if (headerName && data.houseName) headerName.textContent = data.houseName;
    if (sidebarName && data.houseName) sidebarName.textContent = data.houseName;
    if (tagline && data.tagline) tagline.textContent = data.tagline;
  } catch (err) {
    console.error('Demo config load failed:', err);
  }
}

function setupStarListeners() {
  const form = document.getElementById('review-form');
  if (!form) return;
  form.querySelectorAll('input[type="radio"]').forEach(radio => {
    radio.addEventListener('change', updateOverallBadge);
  });
  updateOverallBadge();
}

function updateOverallBadge() {
  const fields = ['rating_hospitality', 'rating_cleanliness', 'rating_experience', 'rating_kitchen', 'rating_atmosphere'];
  const values = fields.map(name => {
    const checked = document.querySelector(`input[name="${name}"]:checked`);
    return checked ? Number(checked.value) : 5;
  });
  const avg = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
  const badge = document.getElementById('overall-badge');
  if (badge) badge.textContent = `Media: ${avg} ★`;
}

function setStayDateMode(mode) {
  currentStayDateMode = mode;
  document.getElementById('stay_type').value = mode;
  const active = 'px-2 py-0.5 rounded-md bg-white text-slate-800 shadow-xs transition-all';
  const inactive = 'px-2 py-0.5 rounded-md text-slate-500 hover:text-slate-800 transition-all';

  document.getElementById('date-mode-day-btn').className = mode === 'day' ? active : inactive;
  document.getElementById('date-mode-night-btn').className = mode === 'night' ? active : inactive;
  document.getElementById('date-mode-period-btn').className = mode === 'period' ? active : inactive;

  const single = document.getElementById('date-single-container');
  const period = document.getElementById('date-period-container');
  const stayDate = document.getElementById('stay_date');
  if (mode === 'period') {
    single.classList.add('hidden');
    period.classList.remove('hidden');
    stayDate.required = false;
  } else {
    single.classList.remove('hidden');
    period.classList.add('hidden');
    stayDate.required = true;
  }
}

async function handleReviewSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  try {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Errore nella simulazione invio.');
    }
    form.reset();
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('stay_date').value = today;
    setStayDateMode('night');
    updateOverallBadge();
    showToast(data.message);
    await Promise.all([loadStats(), loadReviews(currentFilter), loadWishlist()]);
    switchTab('tab-wall');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function loadStats() {
  try {
    const res = await fetch('/api/reviews/stats');
    const data = await res.json();
    if (!data.success) return;
    document.getElementById('stat-avg').textContent = `${data.stats.averageRating} ★`;
    document.getElementById('stat-count').textContent = String(data.stats.totalReviews);
    document.getElementById('stat-votes').textContent = String(data.stats.totalVotes);
  } catch (err) {
    console.error('Demo stats load failed:', err);
  }
}

async function loadReviews(filter = 'all') {
  currentFilter = filter;
  const container = document.getElementById('reviews-list');
  try {
    const res = await fetch(`/api/reviews?filter=${encodeURIComponent(filter)}`);
    const data = await res.json();
    if (!data.success || !data.reviews.length) {
      container.innerHTML = `<div class="bg-white rounded-2xl p-8 border border-slate-200 text-center text-slate-500">Nessuna recensione trovata per questo filtro.</div>`;
      return;
    }
    container.innerHTML = data.reviews.map(renderReviewCard).join('');
  } catch (err) {
    container.innerHTML = `<p class="text-red-500 text-center text-sm py-8">Errore nel caricamento delle recensioni demo.</p>`;
  }
}

function filterReviews(filter) {
  ['all', 'top'].forEach(f => {
    const btn = document.getElementById(`filter-${f}`);
    if (btn) {
      btn.className = f === filter
        ? 'px-3 py-1 rounded-lg font-semibold bg-amber-500 text-white'
        : 'px-3 py-1 rounded-lg font-semibold text-slate-600 hover:bg-slate-100';
    }
  });
  loadReviews(filter);
}

function renderReviewCard(r) {
  const stars = '★'.repeat(Math.round(r.rating_overall)) + '☆'.repeat(5 - Math.round(r.rating_overall));
  const stayLabel = r.stay_type === 'day'
    ? `In giornata (${formatDateShort(r.stay_date)})`
    : (r.stay_type === 'period' && r.stay_date_end)
      ? `${formatDateShort(r.stay_date)} → ${formatDateShort(r.stay_date_end)}`
      : `1 notte (${formatDateShort(r.stay_date)})`;

  return `
    <article class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm">
      <div class="flex items-start justify-between gap-3 mb-3">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-amber-100 text-amber-700 font-bold flex items-center justify-center text-base shrink-0">
            ${escapeHtml(r.guest_name.charAt(0).toUpperCase())}
          </div>
          <div>
            <h4 class="font-bold text-slate-900 text-sm sm:text-base">${escapeHtml(r.guest_name)}</h4>
            <p class="text-xs text-slate-400 font-medium">Soggiorno: ${escapeHtml(stayLabel)}</p>
          </div>
        </div>
        <div class="text-right">
          <div class="text-amber-500 font-extrabold text-sm sm:text-base tracking-wider">${stars}</div>
          <span class="text-[11px] font-semibold text-slate-500">${r.rating_overall} / 5.0</span>
        </div>
      </div>

      <div class="flex flex-wrap gap-1.5 mb-3">
        <span class="text-[11px] bg-amber-50 text-amber-900 border border-amber-200/60 px-2 py-0.5 rounded-md font-medium">💛 Accoglienza: ${r.rating_hospitality}★</span>
        <span class="text-[11px] bg-slate-100 text-slate-700 border border-slate-200/60 px-2 py-0.5 rounded-md font-medium">🛏️ Pulizia: ${r.rating_cleanliness}★</span>
        <span class="text-[11px] bg-orange-50 text-orange-900 border border-orange-200/60 px-2 py-0.5 rounded-md font-medium">🎉 Esperienza: ${r.rating_experience}★</span>
        <span class="text-[11px] bg-emerald-50 text-emerald-900 border border-emerald-200/60 px-2 py-0.5 rounded-md font-medium">🍳 Cucina: ${r.rating_kitchen}★</span>
        <span class="text-[11px] bg-yellow-50 text-yellow-900 border border-yellow-200/60 px-2 py-0.5 rounded-md font-medium">✨ Atmosfera: ${r.rating_atmosphere}★</span>
        ${r.voted_item_title ? `<span class="text-[11px] bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full font-bold">🗳️ Voto: ${escapeHtml(r.voted_item_title)}</span>` : ''}
      </div>

      <div class="text-sm text-slate-800 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70 leading-relaxed">
        "${escapeHtml(r.best_highlight)}"
      </div>

      ${r.advice_improvement ? `
        <div class="mt-2 text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
          <span class="font-bold text-slate-700">💡 Consiglio:</span> ${escapeHtml(r.advice_improvement)}
        </div>` : ''}
    </article>
  `;
}

async function loadWishlist() {
  const container = document.getElementById('wishlist-container');
  const purchasedContainer = document.getElementById('purchased-wishlist-container');
  try {
    const res = await fetch('/api/wishlist');
    const data = await res.json();
    if (!data.success) return;

    const items = data.items || [];
    const purchased = data.purchasedItems || [];

    const select = document.getElementById('voted_item_select');
    if (select) {
      select.innerHTML = '<option value="">-- Nessun voto --</option>' +
        items.map(i => `<option value="${i.id}">${escapeHtml(i.title)} (${i.votes} voti)</option>`).join('');
    }

    const topItem = data.topVotedItem;
    document.getElementById('fund-top-item-title').textContent = topItem ? topItem.title : 'Nessun oggetto';
    document.getElementById('fund-top-item-votes').textContent = topItem ? `⭐ ${topItem.votes} voti (simulazione in memoria)` : '0 voti';
    document.getElementById('active-items-count-badge').textContent = `${items.length} in votazione`;
    document.getElementById('purchased-items-count-badge').textContent = String(purchased.length);

    container.innerHTML = items.map((item, idx) => `
      <div class="bg-slate-50 rounded-2xl p-5 border ${idx === 0 ? 'border-amber-300 shadow-sm' : 'border-slate-200/80'} flex flex-col justify-between">
        <div>
          <h4 class="font-bold text-slate-800 text-sm sm:text-base mb-1">${escapeHtml(item.title)}</h4>
          <p class="text-xs text-slate-500 mb-4 leading-relaxed">${escapeHtml(item.description || '')}</p>
        </div>
        <div class="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/60">
          <span class="inline-flex items-center gap-1 bg-amber-100/80 text-amber-900 px-2.5 py-1 rounded-lg text-xs font-bold">
            ⭐ ${item.votes} voti
          </span>
          <button onclick="castVote(${item.id})" class="py-2 px-3.5 bg-white hover:bg-amber-50 text-amber-800 border border-amber-300 font-bold rounded-xl text-xs transition-colors shadow-xs">
            👍 Vota (+1)
          </button>
        </div>
      </div>
    `).join('');

    purchasedContainer.innerHTML = purchased.map(item => `
      <div class="bg-emerald-50/60 rounded-2xl p-4 border border-emerald-200/70">
        <h4 class="font-bold text-emerald-950 text-sm">${escapeHtml(item.title)}</h4>
        <p class="text-xs text-emerald-800/80 mt-1">${escapeHtml(item.description || '')}</p>
      </div>
    `).join('');
  } catch (err) {
    console.error('Demo wishlist load failed:', err);
  }
}

async function castVote(itemId) {
  try {
    const res = await fetch(`/api/wishlist/${itemId}/vote`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || 'Errore voto demo.');
    showToast(data.message);
    await Promise.all([loadWishlist(), loadStats()]);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function formatDateShort(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : dateStr;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
