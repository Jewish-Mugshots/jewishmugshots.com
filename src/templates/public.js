export function getPublicHTML() {
return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>JewishMugshots.com — US Criminal Records</title>
<meta name="description" content="Searchable vlog of Jewish criminal records across the United States, organized by state and county.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<style>
:root{
  --bg:#0a0a0a;--bg-card:#131313;--bg-el:#1c1c1c;--bg-input:#0f0f0f;
  --border:#242424;--border-h:#363636;
  --red:#c41e3a;--red-h:#a0182f;--red-dim:rgba(196,30,58,.12);
  --gold:#d4a017;--gold-dim:rgba(212,160,23,.12);
  --text:#f0f0f0;--text2:#9a9a9a;--text3:#555;
  --ok:#22c55e;--err:#ef4444;--warn:#f59e0b;
  --r:8px;--rs:4px;--rl:12px;
  --sh:0 4px 32px rgba(0,0,0,.55);--sh-s:0 2px 8px rgba(0,0,0,.4);
  --tr:.18s ease;--font:'Inter',system-ui,sans-serif;--mono:'JetBrains Mono',monospace;
}
*{margin:0;padding:0;box-sizing:border-box}
body{background:var(--bg);color:var(--text);font-family:var(--font);min-height:100vh;overflow-x:hidden}
a{color:inherit;text-decoration:none}
img{max-width:100%;display:block}
button{cursor:pointer;font-family:inherit;border:none;outline:none}
input,select,textarea{font-family:inherit;outline:none}

/* ── Nav ───────────────────────────────────────────────────────── */
nav{position:sticky;top:0;z-index:100;background:rgba(10,10,10,.95);backdrop-filter:blur(12px);
    border-bottom:1px solid var(--border);padding:.85rem 1.5rem;
    display:flex;align-items:center;gap:1rem;flex-wrap:wrap}
.nav-logo{font-size:1.1rem;font-weight:700;color:var(--text);display:flex;align-items:center;gap:.5rem;white-space:nowrap}
.nav-logo span{color:var(--gold)}
.search-wrap{flex:1;min-width:200px;max-width:420px;position:relative}
.search-wrap svg{position:absolute;left:.75rem;top:50%;transform:translateY(-50%);opacity:.45;pointer-events:none}
#search-input{width:100%;background:var(--bg-input);border:1px solid var(--border);border-radius:6px;
              padding:.55rem .75rem .55rem 2.25rem;color:var(--text);font-size:.9rem;transition:border var(--tr)}
#search-input:focus{border-color:var(--red)}
#search-input::placeholder{color:var(--text3)}
.nav-links{display:flex;gap:.25rem;margin-left:auto}
.nav-btn{background:transparent;color:var(--text2);font-size:.85rem;padding:.4rem .75rem;
         border-radius:var(--rs);transition:all var(--tr)}
.nav-btn:hover,.nav-btn.active{background:var(--bg-el);color:var(--text)}

/* ── Hero ──────────────────────────────────────────────────────── */
.hero{padding:2rem 1.5rem 1rem;border-bottom:1px solid var(--border)}
.hero h1{font-size:1.6rem;font-weight:700;margin-bottom:.4rem}
.hero h1 em{color:var(--gold);font-style:normal}
.hero p{color:var(--text2);font-size:.9rem;max-width:600px}
.hero-stats{display:flex;gap:1.5rem;margin-top:1rem;flex-wrap:wrap}
.hstat{display:flex;align-items:center;gap:.4rem;font-size:.85rem;color:var(--text2)}
.hstat strong{color:var(--text);font-variant-numeric:tabular-nums}

/* ── Filters ───────────────────────────────────────────────────── */
.filters{display:flex;align-items:center;gap:.6rem;padding:.85rem 1.5rem;
         border-bottom:1px solid var(--border);flex-wrap:wrap;background:var(--bg-card)}
.filter-select{background:var(--bg-input);border:1px solid var(--border);border-radius:var(--rs);
               color:var(--text);font-size:.85rem;padding:.45rem .7rem;transition:border var(--tr);cursor:pointer}
.filter-select:focus{border-color:var(--red)}
.filter-select option{background:var(--bg-card)}
.filter-pill{background:var(--bg-input);border:1px solid var(--border);border-radius:var(--rs);
             color:var(--text2);font-size:.8rem;padding:.35rem .65rem;white-space:nowrap}
.sort-wrap{margin-left:auto;display:flex;gap:.5rem;align-items:center}
#result-count{font-size:.8rem;color:var(--text3);white-space:nowrap}

/* ── Layout ────────────────────────────────────────────────────── */
.main-wrap{padding:1.5rem;max-width:1600px;margin:0 auto}

/* ── Mugshot grid ──────────────────────────────────────────────── */
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1rem}

/* ── Post card ─────────────────────────────────────────────────── */
.card{background:var(--bg-card);border:1px solid var(--border);border-radius:var(--rl);
      overflow:hidden;cursor:pointer;transition:transform var(--tr),box-shadow var(--tr),border-color var(--tr)}
.card:hover{transform:translateY(-2px);box-shadow:var(--sh);border-color:var(--border-h)}
.card-stripe{height:3px;background:linear-gradient(90deg,var(--red),var(--gold))}
.card-img{position:relative;aspect-ratio:3/4;background:var(--bg-el);overflow:hidden}
.card-img img{width:100%;height:100%;object-fit:cover;object-position:top}
.card-avatar{width:100%;height:100%;display:flex;align-items:center;justify-content:center;
             font-size:3rem;font-weight:700;color:var(--text3);letter-spacing:-.05em}
.card-badges{position:absolute;bottom:.5rem;left:.5rem;right:.5rem;display:flex;gap:.35rem;flex-wrap:wrap}
.badge{font-size:.7rem;font-weight:600;padding:.2rem .5rem;border-radius:3px;backdrop-filter:blur(8px)}
.badge-state{background:rgba(0,0,0,.7);color:var(--gold);border:1px solid rgba(212,160,23,.3)}
.badge-count{background:rgba(196,30,58,.8);color:#fff}
.card-body{padding:.85rem}
.card-name{font-size:1rem;font-weight:700;margin-bottom:.3rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.card-meta{font-size:.78rem;color:var(--text2);display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.5rem}
.card-charges{font-size:.78rem;color:var(--text3);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}

/* ── Skeleton ──────────────────────────────────────────────────── */
.skeleton{background:linear-gradient(90deg,var(--bg-el) 25%,var(--border-h) 50%,var(--bg-el) 75%);
          background-size:200%;animation:shimmer 1.4s infinite;border-radius:4px}
@keyframes shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
.skel-card{background:var(--bg-card);border:1px solid var(--border);border-radius:var(--rl);overflow:hidden}
.skel-img{aspect-ratio:3/4}
.skel-body{padding:.85rem}
.skel-line{height:12px;margin-bottom:.5rem}
.skel-short{width:60%}

/* ── Empty state ───────────────────────────────────────────────── */
.empty{grid-column:1/-1;text-align:center;padding:4rem 1rem;color:var(--text2)}
.empty svg{opacity:.2;margin:0 auto 1rem}
.empty p{font-size:1rem}

/* ── Pagination ────────────────────────────────────────────────── */
.pagination{display:flex;justify-content:center;align-items:center;gap:.5rem;margin-top:2rem;padding-bottom:2rem;flex-wrap:wrap}
.pg-btn{background:var(--bg-card);border:1px solid var(--border);color:var(--text2);
        font-size:.85rem;padding:.45rem .9rem;border-radius:var(--rs);transition:all var(--tr)}
.pg-btn:hover:not(:disabled){background:var(--bg-el);color:var(--text);border-color:var(--border-h)}
.pg-btn:disabled{opacity:.35;cursor:not-allowed}
.pg-btn.active{background:var(--red-dim);border-color:var(--red);color:var(--text)}
.pg-info{font-size:.82rem;color:var(--text3);padding:0 .5rem}

/* ── Detail modal ──────────────────────────────────────────────── */
.modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:200;
                display:flex;align-items:center;justify-content:center;padding:1rem;
                opacity:0;pointer-events:none;transition:opacity var(--tr)}
.modal-backdrop.open{opacity:1;pointer-events:all}
.modal{background:var(--bg-card);border:1px solid var(--border);border-radius:var(--rl);
       max-width:720px;width:100%;max-height:90vh;overflow-y:auto;
       transform:translateY(12px);transition:transform var(--tr)}
.modal-backdrop.open .modal{transform:translateY(0)}
.modal-head{position:sticky;top:0;background:var(--bg-card);border-bottom:1px solid var(--border);
            padding:1rem 1.25rem;display:flex;align-items:center;justify-content:space-between;z-index:1}
.modal-head h2{font-size:1.1rem;font-weight:700}
.modal-close{background:var(--bg-el);border:1px solid var(--border);color:var(--text2);
             width:32px;height:32px;border-radius:var(--rs);display:flex;align-items:center;justify-content:center;
             font-size:1.1rem;transition:all var(--tr)}
.modal-close:hover{background:var(--err);border-color:var(--err);color:#fff}
.modal-body{padding:1.25rem}

/* ── Post images carousel ──────────────────────────────────────── */
.carousel{position:relative;aspect-ratio:3/4;max-height:380px;background:var(--bg-el);border-radius:var(--rs);overflow:hidden;margin-bottom:1.25rem}
.carousel img{width:100%;height:100%;object-fit:cover;object-position:top}
.carousel-nav{position:absolute;bottom:.75rem;right:.75rem;display:flex;gap:.35rem}
.c-nav-btn{background:rgba(0,0,0,.7);border:1px solid rgba(255,255,255,.1);color:#fff;
           padding:.3rem .6rem;font-size:.8rem;border-radius:var(--rs);backdrop-filter:blur(6px)}
.c-counter{position:absolute;top:.6rem;right:.6rem;background:rgba(0,0,0,.7);
           color:#fff;font-size:.75rem;padding:.2rem .5rem;border-radius:3px;backdrop-filter:blur(6px)}

/* ── Post detail layout ────────────────────────────────────────── */
.post-info-row{display:flex;gap:1.5rem;flex-wrap:wrap;margin-bottom:1.25rem}
.info-pill{display:flex;flex-direction:column;gap:.15rem}
.info-pill .label{font-size:.72rem;color:var(--text3);text-transform:uppercase;letter-spacing:.05em}
.info-pill .value{font-size:.92rem;font-weight:600}
.section-title{font-size:.72rem;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;
               margin-bottom:.75rem;padding-bottom:.35rem;border-bottom:1px solid var(--border)}
.booking-block{background:var(--bg-el);border:1px solid var(--border);border-radius:var(--rs);
               padding:.85rem 1rem;margin-bottom:.75rem}
.booking-header{display:flex;gap:.75rem;align-items:center;flex-wrap:wrap;margin-bottom:.6rem}
.booking-ref{font-family:var(--mono);font-size:.82rem;color:var(--gold)}
.booking-date{font-size:.82rem;color:var(--text2)}
.booking-age{font-size:.78rem;color:var(--text3);margin-left:auto}
.charge-row{display:flex;gap:.6rem;align-items:flex-start;padding:.35rem 0;
            border-bottom:1px solid var(--border);font-size:.82rem}
.charge-row:last-child{border-bottom:none}
.charge-code{font-family:var(--mono);font-size:.75rem;color:var(--red);white-space:nowrap;min-width:90px}
.charge-desc{color:var(--text);line-height:1.4}
.source-link{display:inline-flex;align-items:center;gap:.35rem;font-size:.8rem;color:var(--text2);
             background:var(--bg-el);border:1px solid var(--border);padding:.35rem .75rem;
             border-radius:var(--rs);margin-top:.85rem;transition:border-color var(--tr)}
.source-link:hover{border-color:var(--border-h);color:var(--text)}

/* ── Scroll to top ─────────────────────────────────────────────── */
#scroll-top{position:fixed;bottom:1.5rem;right:1.5rem;background:var(--red);color:#fff;
            width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;
            box-shadow:var(--sh-s);opacity:0;pointer-events:none;transition:opacity var(--tr);z-index:50}
#scroll-top.vis{opacity:1;pointer-events:all}

/* ── Toast ─────────────────────────────────────────────────────── */
#toast{position:fixed;bottom:1.5rem;left:50%;transform:translateX(-50%) translateY(8px);
       background:var(--bg-el);border:1px solid var(--border);color:var(--text);
       font-size:.85rem;padding:.6rem 1.2rem;border-radius:var(--rs);box-shadow:var(--sh);
       opacity:0;pointer-events:none;transition:all .2s;z-index:999;max-width:320px;text-align:center}
#toast.show{opacity:1;transform:translateX(-50%) translateY(0)}

/* ── Footer ────────────────────────────────────────────────────── */
footer{border-top:1px solid var(--border);padding:1.5rem;text-align:center;color:var(--text3);font-size:.8rem}
footer a{color:var(--text2)}footer a:hover{color:var(--text)}

@media(max-width:600px){
  nav{padding:.7rem 1rem}
  .hero{padding:1.25rem 1rem .75rem}
  .filters{padding:.6rem 1rem}
  .main-wrap{padding:1rem}
  .grid{grid-template-columns:repeat(2,1fr);gap:.75rem}
}
</style>
</head>
<body>

<nav>
  <div class="nav-logo">Jewish<span>Mugshots</span>.com</div>
  <div class="search-wrap">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
    <input id="search-input" type="text" placeholder="Search by name…" autocomplete="off">
  </div>
  <div class="nav-links">
    <button class="nav-btn active" onclick="setView('all')">All</button>
    <button class="nav-btn" onclick="setView('browse')">By State</button>
  </div>
</nav>

<div class="hero">
  <h1>US Jewish Mugshot <em>Vlog</em></h1>
  <p>Searchable database of booking records organized by state and county. All data sourced from public records.</p>
  <div class="hero-stats">
    <div class="hstat"><strong id="stat-total">—</strong> total records</div>
    <div class="hstat"><strong id="stat-states">—</strong> states</div>
    <div class="hstat"><strong id="stat-recent">—</strong> added this week</div>
  </div>
</div>

<div class="filters">
  <select class="filter-select" id="f-state" onchange="onStateChange()">
    <option value="">All States</option>
  </select>
  <select class="filter-select" id="f-county" onchange="loadPosts(1)">
    <option value="">All Counties</option>
  </select>
  <div class="sort-wrap">
    <select class="filter-select" id="f-sort" onchange="loadPosts(1)">
      <option value="created_at">Newest</option>
      <option value="booking_date">Latest Booking</option>
      <option value="name">Name A-Z</option>
    </select>
    <span id="result-count"></span>
  </div>
</div>

<div class="main-wrap">
  <div class="grid" id="grid"></div>
  <div class="pagination" id="pagination"></div>
</div>

<!-- Detail modal -->
<div class="modal-backdrop" id="modal-backdrop" onclick="closeModal(event)">
  <div class="modal" id="modal">
    <div class="modal-head">
      <h2 id="modal-title">Loading…</h2>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body" id="modal-body"></div>
  </div>
</div>

<button id="scroll-top" onclick="window.scrollTo({top:0,behavior:'smooth'})">↑</button>
<div id="toast"></div>

<footer>
  <p>© 2024 JewishMugshots.com · All booking records sourced from public databases ·
  <a href="/admin">Admin</a></p>
</footer>

<script>
let currentPage = 1;
let currentImages = [];
let currentImgIdx = 0;

// ── Boot ──────────────────────────────────────────────────────────
(async () => {
  await Promise.all([loadStats(), loadStates()]);
  await loadPosts(1);
  window.addEventListener('scroll', () => {
    document.getElementById('scroll-top').classList.toggle('vis', window.scrollY > 400);
  });
  let debounce;
  document.getElementById('search-input').addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => loadPosts(1), 350);
  });
})();

// ── API helpers ───────────────────────────────────────────────────
async function api(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

// ── Stats ─────────────────────────────────────────────────────────
async function loadStats() {
  try {
    const { data } = await api('/api/stats');
    document.getElementById('stat-total').textContent  = data.total.toLocaleString();
    document.getElementById('stat-states').textContent = data.states;
    document.getElementById('stat-recent').textContent = data.recent_7d;
  } catch {}
}

// ── States dropdown ───────────────────────────────────────────────
async function loadStates() {
  try {
    const { data } = await api('/api/states');
    const sel = document.getElementById('f-state');
    data.forEach(s => {
      const o = document.createElement('option');
      o.value = s.state; o.textContent = s.state + ' (' + s.total + ')';
      sel.appendChild(o);
    });
  } catch {}
}

async function onStateChange() {
  const state = document.getElementById('f-state').value;
  const sel = document.getElementById('f-county');
  sel.innerHTML = '<option value="">All Counties</option>';
  if (state) {
    try {
      const { data } = await api('/api/counties?state=' + encodeURIComponent(state));
      data.forEach(c => {
        const o = document.createElement('option');
        o.value = c.county; o.textContent = c.county + ' (' + c.total + ')';
        sel.appendChild(o);
      });
    } catch {}
  }
  loadPosts(1);
}

// ── Posts grid ────────────────────────────────────────────────────
function setView(v) {
  document.querySelectorAll('.nav-btn').forEach((b,i)=>b.classList.toggle('active',i===(v==='all'?0:1)));
  loadPosts(1);
}

async function loadPosts(page) {
  currentPage = page;
  const q      = document.getElementById('search-input').value.trim();
  const state  = document.getElementById('f-state').value;
  const county = document.getElementById('f-county').value;
  const sort   = document.getElementById('f-sort').value;

  const params = new URLSearchParams({ page, limit: 24, sort });
  if (q)      params.set('q', q);
  if (state)  params.set('state', state);
  if (county) params.set('county', county);

  const grid = document.getElementById('grid');
  grid.innerHTML = Array(8).fill(skelCard()).join('');

  try {
    const { data } = await api('/api/posts?' + params);
    const { posts, pagination } = data;
    document.getElementById('result-count').textContent = pagination.total.toLocaleString() + ' records';

    if (!posts.length) {
      grid.innerHTML = \`<div class="empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        <p>No records found</p></div>\`;
    } else {
      grid.innerHTML = posts.map(postCard).join('');
    }
    renderPagination(pagination);
  } catch (e) {
    grid.innerHTML = '<div class="empty"><p>Error loading records</p></div>';
  }
}

function skelCard() {
  return \`<div class="skel-card">
    <div class="skeleton skel-img"></div>
    <div class="skel-body">
      <div class="skeleton skel-line" style="width:75%"></div>
      <div class="skeleton skel-line skel-short"></div>
      <div class="skeleton skel-line" style="width:90%"></div>
    </div>
  </div>\`;
}

function initials(name) {
  return (name || '?').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
}

function postCard(p) {
  const img = p.cover_image
    ? \`<img src="/media/\${encodeURIComponent(p.cover_image)}" alt="\${esc(p.name)}" loading="lazy">\`
    : \`<div class="card-avatar">\${initials(p.name)}</div>\`;
  const bookingLabel = p.booking_count > 1 ? \`\${p.booking_count} bookings\` : '1 booking';
  const dateStr = p.latest_booking ? fmtDate(p.latest_booking) : '';
  const charges = (p.charge_preview || '').split(' | ').filter(Boolean).slice(0,2).join(' · ');

  return \`<a class="card" href="/mugshot/\${p.id}" onclick="return openPost(\${p.id}, event)">
    <div class="card-stripe"></div>
    <div class="card-img">
      \${img}
      <div class="card-badges">
        <span class="badge badge-state">\${p.state}</span>
        \${p.booking_count > 1 ? \`<span class="badge badge-count">\${bookingLabel}</span>\` : ''}
      </div>
    </div>
    <div class="card-body">
      <div class="card-name">\${esc(p.name)}</div>
      <div class="card-meta">
        <span>📍 \${p.county}, \${p.state}</span>
        \${dateStr ? \`<span>📅 \${dateStr}</span>\` : ''}
      </div>
      \${charges ? \`<div class="card-charges">\${esc(charges)}</div>\` : ''}
    </div>
  </a>\`;
}

// ── Pagination ────────────────────────────────────────────────────
function renderPagination({ page, pages, total }) {
  const pg = document.getElementById('pagination');
  if (pages <= 1) { pg.innerHTML = ''; return; }
  const start = Math.max(1, page - 2);
  const end   = Math.min(pages, page + 2);
  let html = \`<button class="pg-btn" onclick="loadPosts(\${page-1})" \${page<=1?'disabled':''}>← Prev</button>\`;
  if (start > 1) html += '<span class="pg-info">…</span>';
  for (let i = start; i <= end; i++) {
    html += \`<button class="pg-btn \${i===page?'active':''}" onclick="loadPosts(\${i})">\${i}</button>\`;
  }
  if (end < pages) html += '<span class="pg-info">…</span>';
  html += \`<button class="pg-btn" onclick="loadPosts(\${page+1})" \${page>=pages?'disabled':''}>Next →</button>\`;
  html += \`<span class="pg-info">Page \${page} of \${pages}</span>\`;
  pg.innerHTML = html;
}

// ── Detail modal ──────────────────────────────────────────────────
const DEFAULT_TITLE = document.title;
async function openPost(id, e) {
  // Preserve middle-click / cmd-click / ctrl-click — let the browser open in a new tab
  if (e && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) return true;
  if (e) e.preventDefault();

  // Push the shareable URL unless we're being called by popstate (no event)
  if (e) {
    const target = '/mugshot/' + id;
    if (location.pathname !== target) history.pushState({ id }, '', target);
  }

  const backdrop = document.getElementById('modal-backdrop');
  backdrop.classList.add('open');
  document.getElementById('modal-title').textContent = 'Loading…';
  document.getElementById('modal-body').innerHTML = '<p style="color:var(--text2);text-align:center;padding:2rem">Loading…</p>';
  document.body.style.overflow = 'hidden';

  try {
    const { data: p } = await api('/api/posts/' + id);
    document.title = p.name + ' — ' + DEFAULT_TITLE;
    document.getElementById('modal-title').textContent = p.name;
    document.getElementById('modal-body').innerHTML = renderPostDetail(p);
    // init carousel
    currentImages = p.images || [];
    currentImgIdx = 0;
    updateCarousel();
  } catch {
    document.getElementById('modal-body').innerHTML = '<p style="color:var(--err);text-align:center;padding:2rem">Failed to load record</p>';
  }
  return false;
}

function renderPostDetail(p) {
  const hasImages = p.images?.length > 0;
  const carouselHTML = hasImages ? \`
    <div class="carousel">
      <img id="carousel-img" src="/media/\${encodeURIComponent(p.images[0].image_key)}" alt="">
      <span class="c-counter" id="carousel-counter">\${p.images.length > 1 ? '1 / ' + p.images.length : ''}</span>
      \${p.images.length > 1 ? \`<div class="carousel-nav">
        <button class="c-nav-btn" onclick="prevImg(event)">◀</button>
        <button class="c-nav-btn" onclick="nextImg(event)">▶</button>
      </div>\` : ''}
    </div>\` : '';

  const infoHTML = \`<div class="post-info-row">
    \${p.height ? \`<div class="info-pill"><span class="label">Height</span><span class="value">\${esc(p.height)}</span></div>\` : ''}
    \${p.weight ? \`<div class="info-pill"><span class="label">Weight</span><span class="value">\${esc(p.weight)}</span></div>\` : ''}
    <div class="info-pill"><span class="label">State</span><span class="value">\${esc(p.state)}</span></div>
    <div class="info-pill"><span class="label">County</span><span class="value">\${esc(p.county)}</span></div>
    \${p.city ? \`<div class="info-pill"><span class="label">City</span><span class="value">\${esc(p.city)}</span></div>\` : ''}
  </div>\`;

  const bookingsHTML = p.bookings?.length ? \`
    <div class="section-title">Booking History</div>
    \${p.bookings.map((bk, bi) => \`
    <div class="booking-block">
      <div class="booking-header">
        \${bk.booking_ref ? \`<span class="booking-ref">Booking ID: \${esc(bk.booking_ref)}</span>\` : ''}
        \${bk.booking_date ? \`<span class="booking-date">📅 \${fmtDate(bk.booking_date)}</span>\` : ''}
        \${bk.age_at_booking ? \`<span class="booking-age">Age at booking: \${bk.age_at_booking}</span>\` : ''}
      </div>
      \${bk.charges?.length ? \`
        <div style="font-size:.72rem;color:var(--text3);text-transform:uppercase;letter-spacing:.05em;margin-bottom:.4rem">Reported Charges</div>
        \${bk.charges.map(c => \`
        <div class="charge-row">
          \${c.charge_code ? \`<span class="charge-code">\${esc(c.charge_code)}</span>\` : ''}
          <span class="charge-desc">\${esc(c.charge_description)}</span>
        </div>\`).join('')}
      \` : ''}
    </div>\`).join('')}
  \` : '';

  const sourceHTML = p.source_url
    ? \`<a href="\${esc(p.source_url)}" target="_blank" rel="noopener noreferrer" class="source-link">↗ Source Record</a>\`
    : '';

  return carouselHTML + infoHTML + bookingsHTML + sourceHTML;
}

function prevImg(e) { e.stopPropagation(); currentImgIdx = (currentImgIdx - 1 + currentImages.length) % currentImages.length; updateCarousel(); }
function nextImg(e) { e.stopPropagation(); currentImgIdx = (currentImgIdx + 1) % currentImages.length; updateCarousel(); }
function updateCarousel() {
  if (!currentImages.length) return;
  const img = document.getElementById('carousel-img');
  const ctr = document.getElementById('carousel-counter');
  if (img) img.src = '/media/' + encodeURIComponent(currentImages[currentImgIdx].image_key);
  if (ctr && currentImages.length > 1) ctr.textContent = (currentImgIdx+1) + ' / ' + currentImages.length;
}

function closeModal(e) {
  if (e && e.target !== document.getElementById('modal-backdrop')) return;
  // If we're on a /mugshot/:id URL, walk back so the URL updates
  if (/^\\/mugshot\\/\\d+/.test(location.pathname)) {
    history.back();
    return;
  }
  hideModal();
}
function hideModal() {
  document.getElementById('modal-backdrop').classList.remove('open');
  document.body.style.overflow = '';
  document.title = DEFAULT_TITLE;
}
document.addEventListener('keydown', e => { if(e.key==='Escape') closeModal(); });

// Deep-link + back/forward support
window.addEventListener('popstate', () => {
  const m = location.pathname.match(/^\\/mugshot\\/(\\d+)/);
  if (m) {
    openPost(parseInt(m[1]));  // no event → no pushState
  } else {
    hideModal();
  }
});
// On initial load, if URL is /mugshot/:id, open it after the grid loads
(function() {
  const m = location.pathname.match(/^\\/mugshot\\/(\\d+)/);
  if (m) {
    // Replace state so back-button lands on "/"
    history.replaceState({ id: parseInt(m[1]) }, '', location.pathname);
    // Defer so the grid can load first
    window.addEventListener('load', () => openPost(parseInt(m[1])));
  }
})();

// ── Helpers ───────────────────────────────────────────────────────
function esc(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function fmtDate(iso) {
  if (!iso) return '';
  try { return new Date(iso + (iso.length===10?'T00:00:00':'')).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}); } catch { return iso; }
}
function toast(msg, ms=2500) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), ms);
}
</script>
</body>
</html>`;
}
