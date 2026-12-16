export function getPublicHTML() {
return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>JewishMugshots — a ledger of U.S. bookings</title>
<meta name="description" content="A ledger of Jewish persons booked into U.S. jails, compiled from public records.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..900,0..100;1,9..144,300..900,0..100&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{
  --paper:#E8E4D5;        /* cool linen, the ledger page */
  --paper-lift:#F2EFE4;   /* lighter linen for the feature entry */
  --ink:#141418;          /* deep ink, not black */
  --ink-mute:#4C4C58;     /* muted for secondary prose */
  --ink-faint:#8A8A96;    /* tertiary */
  --burgundy:#8B1E2C;     /* record index + charge codes, sparing */
  --bottle:#2F4538;       /* links, focus rings */
  --brass:#A69878;        /* hairline rules only */
  --rule:#C9C2AD;         /* soft divider on paper */
  --serif:'Fraunces',Charter,'Iowan Old Style','Georgia Pro',Georgia,serif;
  --mono:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace;
  --col:680px;            /* reading column */
  --rail:92px;            /* left-margin rail for index + date */
}

/* ── Reset ───────────────────────────────────────────────── */
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{font-size:17px;-webkit-text-size-adjust:100%}
body{
  background:var(--paper);
  color:var(--ink);
  font-family:var(--serif);
  font-variation-settings:"opsz" 14,"SOFT" 30;
  font-feature-settings:"onum" 1,"liga" 1,"kern" 1;
  line-height:1.5;
  min-height:100vh;
  -webkit-font-smoothing:antialiased;
  text-rendering:optimizeLegibility;
}
img{display:block;max-width:100%}
a{color:var(--bottle);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;text-decoration-color:rgba(47,69,56,.35)}
a:hover{text-decoration-color:var(--bottle)}
button{cursor:pointer;font:inherit;color:inherit;background:none;border:0;padding:0}
input,select{font:inherit;color:inherit;background:none;border:0;outline:0}
::selection{background:var(--burgundy);color:var(--paper)}
:focus-visible{outline:2px solid var(--bottle);outline-offset:3px;border-radius:1px}

/* ── Page frame ──────────────────────────────────────────── */
.page{max-width:calc(var(--rail) + var(--col) + 2rem);margin:0 auto;padding:0 1.25rem}

/* ── Masthead ────────────────────────────────────────────── */
.masthead{
  padding:1.6rem 0 1.1rem;
  display:flex;align-items:baseline;gap:1.25rem;flex-wrap:wrap;
  border-bottom:1px solid var(--brass);
}
.wordmark{
  font-family:var(--serif);
  font-variation-settings:"opsz" 144,"SOFT" 0;
  font-weight:600;
  font-size:1.9rem;
  letter-spacing:-.015em;
  line-height:1;
  color:var(--ink);
}
.wordmark .dot{color:var(--burgundy)}
.masthead-rule{flex:1;min-width:20px}
.search{
  position:relative;flex:0 1 240px;min-width:180px;
}
.search input{
  width:100%;
  font-family:var(--serif);
  font-size:.95rem;
  padding:.35rem 0 .35rem 1.1rem;
  border-bottom:1px solid var(--ink);
  color:var(--ink);
  font-style:italic;
}
.search input::placeholder{color:var(--ink-faint);font-style:italic}
.search svg{position:absolute;left:0;top:50%;transform:translateY(-50%);stroke:var(--ink-mute)}

/* ── Colophon paragraph ───────────────────────────────────── */
.colophon{
  padding:1.5rem 0 1.25rem;
  max-width:calc(var(--col) - 40px);
  margin-left:var(--rail);
}
.colophon p{
  font-size:1.05rem;
  line-height:1.55;
  color:var(--ink);
}
.colophon .count{
  font-variation-settings:"opsz" 144,"SOFT" 0;
  font-weight:500;
  color:var(--burgundy);
}
.colophon .footnote{
  margin-top:.5rem;font-size:.84rem;color:var(--ink-mute);font-style:italic;
}

/* ── Filter row ───────────────────────────────────────────── */
.options{
  margin-left:var(--rail);
  padding:.5rem 0 1rem;
  display:flex;gap:1.5rem;align-items:baseline;flex-wrap:wrap;
  font-family:var(--mono);font-size:.78rem;color:var(--ink-mute);
  border-bottom:1px dashed var(--rule);
}
.options label{display:inline-flex;align-items:baseline;gap:.4rem}
.options .k{color:var(--ink-faint)}
.options select{
  font-family:var(--mono);font-size:.78rem;color:var(--ink);
  border-bottom:1px solid var(--ink-mute);
  padding:.05rem .4rem .05rem 0;cursor:pointer;
}
.options .result{margin-left:auto;color:var(--ink-faint)}

/* ── Feature entry ────────────────────────────────────────── */
.feature{
  margin-top:1.75rem;
  background:var(--paper-lift);
  padding:1.5rem 0 1.75rem;
  position:relative;
}
.feature::before{
  content:"";position:absolute;inset:0 -100vw;background:var(--paper-lift);z-index:-1;
}
.feature-rail{
  width:var(--rail);float:left;padding-right:1rem;
  font-family:var(--mono);font-size:.78rem;line-height:1.5;color:var(--burgundy);
}
.feature-rail .idx{display:block;letter-spacing:.02em;font-weight:500}
.feature-rail .date{display:block;color:var(--ink-mute);margin-top:.2rem}
.feature-body{margin-left:var(--rail)}
.feature-photo{
  float:left;width:260px;margin:.2rem 1.5rem 1rem 0;
  background:#d0cbbb;aspect-ratio:3/4;
  box-shadow:0 1px 0 var(--brass),0 0 0 1px var(--brass);
}
.feature-photo img{width:100%;height:100%;object-fit:cover;object-position:top}
.feature-photo .initials{
  width:100%;height:100%;display:flex;align-items:center;justify-content:center;
  font-size:3.5rem;color:var(--ink-faint);
  font-variation-settings:"opsz" 144,"SOFT" 0;font-weight:400;
}
.feature h2{
  font-variation-settings:"opsz" 144,"SOFT" 20;
  font-weight:500;
  font-size:clamp(2.2rem,5vw,3.4rem);
  line-height:1.02;
  letter-spacing:-.02em;
  margin-bottom:.9rem;
}
.feature-prose{
  font-size:1.08rem;line-height:1.55;max-width:38ch;
}
.feature-prose p+p{margin-top:.6rem}
.feature-more{
  display:inline-block;margin-top:1rem;font-size:.9rem;
  font-style:italic;
}

/* ── Ledger rows ──────────────────────────────────────────── */
.ledger{margin-top:2rem}
.entry{
  display:grid;
  grid-template-columns:var(--rail) 108px 1fr;
  grid-template-areas:"rail photo body";
  gap:0 1.25rem;
  padding:1.25rem 0;
  border-bottom:1px solid var(--rule);
  position:relative;
  text-decoration:none;color:inherit;
}
.entry:hover .entry-name{text-decoration-color:var(--ink)}
.entry:hover .entry-photo{box-shadow:0 1px 0 var(--ink),0 0 0 1px var(--ink)}
.entry-rail{grid-area:rail;font-family:var(--mono);font-size:.76rem;line-height:1.5;padding-top:.1rem}
.entry-rail .idx{color:var(--burgundy);font-weight:500;letter-spacing:.02em}
.entry-rail .date{color:var(--ink-mute);display:block;margin-top:.15rem}
.entry-photo{
  grid-area:photo;
  width:108px;aspect-ratio:3/4;
  background:#d0cbbb;overflow:hidden;
  box-shadow:0 1px 0 var(--brass),0 0 0 1px var(--brass);
  transition:box-shadow .15s ease;
}
.entry-photo img{width:100%;height:100%;object-fit:cover;object-position:top}
.entry-photo .initials{
  width:100%;height:100%;display:flex;align-items:center;justify-content:center;
  font-size:1.75rem;color:var(--ink-faint);
  font-variation-settings:"opsz" 144,"SOFT" 0;
}
.entry-body{grid-area:body;min-width:0}
.entry-name{
  display:inline;
  font-variation-settings:"opsz" 72,"SOFT" 40;
  font-weight:500;
  font-size:1.5rem;line-height:1.15;
  letter-spacing:-.01em;
  text-decoration:underline;text-decoration-thickness:1px;
  text-underline-offset:4px;text-decoration-color:transparent;
  transition:text-decoration-color .15s ease;
}
.entry-where{
  margin-top:.15rem;
  font-size:.95rem;color:var(--ink-mute);
  font-style:italic;
}
.entry-charges{
  margin-top:.5rem;font-size:.92rem;color:var(--ink);line-height:1.45;
  max-width:52ch;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;
}
.entry-count{
  display:inline-block;margin-left:.5rem;
  font-family:var(--mono);font-size:.7rem;color:var(--burgundy);
  vertical-align:.25em;
}

/* ── Empty / skeleton ─────────────────────────────────────── */
.empty{
  margin-left:var(--rail);padding:3rem 0;color:var(--ink-mute);
  font-style:italic;font-size:1.05rem;max-width:40ch;
}
.skel{
  display:grid;grid-template-columns:var(--rail) 108px 1fr;gap:0 1.25rem;
  padding:1.25rem 0;border-bottom:1px solid var(--rule);
}
.skel-bar{background:var(--rule);height:.9em;border-radius:1px;opacity:.6}
.skel-photo{width:108px;aspect-ratio:3/4;background:var(--rule);opacity:.5}

/* ── Pagination ───────────────────────────────────────────── */
.pager{
  margin:2rem 0 3rem;padding-left:var(--rail);
  display:flex;gap:1.5rem;align-items:baseline;
  font-family:var(--serif);font-style:italic;
}
.pager button{
  color:var(--bottle);text-decoration:underline;text-decoration-thickness:1px;
  text-underline-offset:3px;text-decoration-color:rgba(47,69,56,.35);
  font-size:1rem;
}
.pager button:hover{text-decoration-color:var(--bottle)}
.pager button:disabled{color:var(--ink-faint);text-decoration:none;cursor:default}
.pager .ix{font-family:var(--mono);font-style:normal;font-size:.78rem;color:var(--ink-mute);margin-left:auto}

/* ── Dossier (modal) ──────────────────────────────────────── */
.dossier-bg{
  position:fixed;inset:0;background:rgba(20,20,24,.55);
  z-index:200;opacity:0;pointer-events:none;transition:opacity .2s ease;
  display:flex;justify-content:flex-end;
}
.dossier-bg.open{opacity:1;pointer-events:all}
.dossier{
  background:var(--paper);
  width:min(640px,100%);height:100%;
  overflow-y:auto;
  transform:translateX(24px);transition:transform .22s ease;
  padding:1.5rem 1.75rem 3rem;
  border-left:1px solid var(--brass);
}
.dossier-bg.open .dossier{transform:translateX(0)}
.dossier-head{
  display:flex;justify-content:space-between;align-items:baseline;gap:1rem;
  border-bottom:1px solid var(--brass);padding-bottom:.9rem;margin-bottom:1.25rem;
}
.dossier-head .idx{font-family:var(--mono);font-size:.78rem;color:var(--burgundy);letter-spacing:.02em}
.dossier-close{
  font-family:var(--serif);font-style:italic;font-size:.95rem;color:var(--bottle);
  text-decoration:underline;text-decoration-color:rgba(47,69,56,.35);
}
.dossier h1{
  font-variation-settings:"opsz" 144,"SOFT" 20;
  font-weight:500;font-size:2.4rem;line-height:1.05;letter-spacing:-.015em;
  margin-bottom:.4rem;
}
.dossier .subtitle{color:var(--ink-mute);font-style:italic;font-size:1rem;margin-bottom:1.25rem}
.dossier .photo{
  width:260px;aspect-ratio:3/4;float:right;margin:0 0 1rem 1.25rem;
  background:#d0cbbb;position:relative;
  box-shadow:0 1px 0 var(--brass),0 0 0 1px var(--brass);
}
.dossier .photo img{width:100%;height:100%;object-fit:cover;object-position:top}
.dossier .photo .counter{
  position:absolute;top:.4rem;right:.4rem;
  font-family:var(--mono);font-size:.68rem;color:var(--paper);
  background:rgba(20,20,24,.7);padding:.1rem .4rem;
}
.dossier .photo-nav{position:absolute;bottom:.4rem;right:.4rem;display:flex;gap:.3rem}
.dossier .photo-nav button{
  width:24px;height:24px;background:rgba(20,20,24,.7);color:var(--paper);
  font-size:.85rem;display:flex;align-items:center;justify-content:center;
}
.dossier .vitals{
  font-family:var(--mono);font-size:.78rem;
  display:flex;flex-wrap:wrap;gap:.1rem 1.25rem;
  padding:.5rem 0;border-top:1px dashed var(--rule);border-bottom:1px dashed var(--rule);
  margin-bottom:1.25rem;color:var(--ink-mute);
}
.dossier .vitals b{color:var(--ink);font-weight:500}
.dossier .section-head{
  font-family:var(--serif);font-style:italic;font-size:1.05rem;color:var(--ink);
  margin:1.5rem 0 .5rem;
}
.booking{
  padding:.9rem 0;border-bottom:1px solid var(--rule);
}
.booking:last-child{border-bottom:none}
.booking-meta{
  display:flex;gap:1.25rem;flex-wrap:wrap;align-items:baseline;
  font-family:var(--mono);font-size:.78rem;color:var(--ink-mute);margin-bottom:.5rem;
}
.booking-meta .ref{color:var(--burgundy)}
.booking-meta .dt{color:var(--ink)}
.charge{display:flex;gap:.75rem;padding:.3rem 0;align-items:baseline}
.charge-code{
  font-family:var(--mono);font-size:.72rem;color:var(--burgundy);
  min-width:88px;flex-shrink:0;
}
.charge-desc{font-size:.95rem;line-height:1.4}
.source{
  display:inline-block;margin-top:1.5rem;font-style:italic;font-size:.9rem;
}

/* ── Footer ───────────────────────────────────────────────── */
footer{
  margin-top:3rem;padding:1.5rem 0 2.5rem;border-top:1px solid var(--brass);
  font-size:.82rem;color:var(--ink-mute);line-height:1.6;
}
footer p{max-width:60ch}
footer a{color:var(--bottle)}

/* ── Toast ───────────────────────────────────────────────── */
#toast{
  position:fixed;bottom:1.25rem;left:50%;transform:translateX(-50%) translateY(6px);
  background:var(--ink);color:var(--paper);font-size:.85rem;padding:.55rem 1rem;
  font-style:italic;opacity:0;pointer-events:none;transition:all .18s ease;z-index:999;
}
#toast.show{opacity:1;transform:translateX(-50%) translateY(0)}

/* ── Scroll-to-top ───────────────────────────────────────── */
#top{
  position:fixed;bottom:1.25rem;right:1.25rem;width:36px;height:36px;
  background:var(--ink);color:var(--paper);
  font-size:1rem;display:flex;align-items:center;justify-content:center;
  opacity:0;pointer-events:none;transition:opacity .2s ease;z-index:50;
}
#top.vis{opacity:1;pointer-events:all}

/* ── Mobile ──────────────────────────────────────────────── */
@media(max-width:720px){
  :root{--rail:0px}
  html{font-size:16px}
  .page{padding:0 1rem}
  .colophon,.options,.pager,.empty{margin-left:0}
  .feature-rail{float:none;width:auto;display:flex;gap:1rem;padding:0 0 .5rem;}
  .feature-body{margin-left:0}
  .feature-photo{float:none;width:100%;max-width:300px;margin:0 0 1rem}
  .entry{
    grid-template-columns:88px 1fr;
    grid-template-areas:"photo body" "rail rail";
  }
  .entry-rail{padding-top:.75rem;display:flex;gap:1rem}
  .entry-photo{width:88px}
  .entry-name{font-size:1.25rem}
  .dossier{padding:1.25rem 1.1rem 2.5rem}
  .dossier .photo{float:none;width:100%;max-width:280px;margin:0 auto 1rem;display:block}
}

@media(prefers-reduced-motion:reduce){
  *{transition:none !important;animation:none !important}
}
</style>
</head>
<body>

<div class="page">
  <header class="masthead">
    <h1 class="wordmark">Jewishmugshots<span class="dot">.</span></h1>
    <div class="masthead-rule"></div>
    <div class="search">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
      <input id="q" type="text" placeholder="search a name…" autocomplete="off">
    </div>
  </header>

  <section class="colophon">
    <p>A ledger of <span class="count" id="count">—</span> persons of the Jewish community booked into United States jails, compiled from public records. <span id="recency"></span></p>
    <p class="footnote">An arrest is not a conviction. All individuals named are presumed innocent unless proven guilty in a court of law.</p>
  </section>

  <div class="options">
    <label><span class="k">jurisdiction:</span>
      <select id="f-state" onchange="onStateChange()"><option value="">all</option></select>
    </label>
    <label><span class="k">county:</span>
      <select id="f-county" onchange="loadPosts(1)"><option value="">all</option></select>
    </label>
    <label><span class="k">order:</span>
      <select id="f-sort" onchange="loadPosts(1)">
        <option value="created_at">newest filed</option>
        <option value="booking_date">booking date</option>
        <option value="name">name</option>
      </select>
    </label>
    <span class="result" id="result-count"></span>
  </div>

  <main>
    <div id="feature-mount"></div>
    <div class="ledger" id="ledger"></div>
    <div class="pager" id="pager"></div>
  </main>

  <footer>
    <p>All booking information is drawn from public records published by county and municipal authorities. To request a record be reviewed or removed, see our <a href="mailto:removal@jewishmugshots.com">removal policy</a>. &nbsp;·&nbsp; <a href="/admin">Staff</a></p>
  </footer>
</div>

<!-- Dossier overlay -->
<div class="dossier-bg" id="dossier-bg" onclick="closeDossier(event)">
  <aside class="dossier" id="dossier" onclick="event.stopPropagation()">
    <div class="dossier-head">
      <span class="idx" id="dossier-idx">R·—</span>
      <button class="dossier-close" onclick="closeDossier()">close dossier</button>
    </div>
    <div id="dossier-body"><p style="color:var(--ink-mute);font-style:italic">Loading…</p></div>
  </aside>
</div>

<button id="top" onclick="window.scrollTo({top:0,behavior:'smooth'})" aria-label="Back to top">↑</button>
<div id="toast"></div>

<script>
let currentPage = 1;
let currentImages = [];
let currentImgIdx = 0;
const DEFAULT_TITLE = document.title;

/* ── Boot ────────────────────────────────────────────────── */
(async () => {
  await Promise.all([loadStats(), loadStates()]);
  await loadPosts(1);
  window.addEventListener('scroll', () => {
    document.getElementById('top').classList.toggle('vis', window.scrollY > 500);
  });
  let debounce;
  document.getElementById('q').addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => loadPosts(1), 320);
  });
})();

async function api(path){
  const r = await fetch(path);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

/* ── Colophon numbers ────────────────────────────────────── */
async function loadStats(){
  try{
    const {data} = await api('/api/stats');
    document.getElementById('count').textContent = numWord(data.total);
    const rec = data.recent_7d;
    const recency = rec > 0
      ? \`Added in the past seven days: \${rec}.\`
      : \`No new filings in the past seven days.\`;
    document.getElementById('recency').textContent = recency;
  }catch{}
}

async function loadStates(){
  try{
    const {data} = await api('/api/states');
    const sel = document.getElementById('f-state');
    data.forEach(s => {
      const o = document.createElement('option');
      o.value = s.state; o.textContent = \`\${s.state} (\${s.total})\`;
      sel.appendChild(o);
    });
  }catch{}
}

async function onStateChange(){
  const state = document.getElementById('f-state').value;
  const sel = document.getElementById('f-county');
  sel.innerHTML = '<option value="">all</option>';
  if (state){
    try{
      const {data} = await api('/api/counties?state=' + encodeURIComponent(state));
      data.forEach(c => {
        const o = document.createElement('option');
        o.value = c.county; o.textContent = \`\${c.county} (\${c.total})\`;
        sel.appendChild(o);
      });
    }catch{}
  }
  loadPosts(1);
}

/* ── Posts ───────────────────────────────────────────────── */
async function loadPosts(page){
  currentPage = page;
  const q      = document.getElementById('q').value.trim();
  const state  = document.getElementById('f-state').value;
  const county = document.getElementById('f-county').value;
  const sort   = document.getElementById('f-sort').value;

  const params = new URLSearchParams({ page, limit: 24, sort });
  if (q)      params.set('q', q);
  if (state)  params.set('state', state);
  if (county) params.set('county', county);

  const feature = document.getElementById('feature-mount');
  const ledger  = document.getElementById('ledger');
  feature.innerHTML = '';
  ledger.innerHTML  = skeletonRows(5);

  try{
    const {data} = await api('/api/posts?' + params);
    const {posts, pagination} = data;
    document.getElementById('result-count').textContent =
      pagination.total === 0 ? '' : \`\${pagination.total.toLocaleString()} on file\`;

    if (!posts.length){
      ledger.innerHTML = '<div class="empty">No filings match these criteria. Try relaxing the jurisdiction or search terms.</div>';
    } else {
      // Feature = first entry only on page 1 with no search/filter narrowing
      const unfiltered = !q && !state && !county && sort === 'created_at' && page === 1;
      if (unfiltered && posts.length){
        feature.innerHTML = renderFeature(posts[0], pagination.total);
        ledger.innerHTML  = posts.slice(1).map(p => renderEntry(p, pagination.total)).join('');
      } else {
        ledger.innerHTML  = posts.map(p => renderEntry(p, pagination.total)).join('');
      }
    }
    renderPager(pagination);
  }catch(e){
    ledger.innerHTML = '<div class="empty">The ledger failed to load. Please try again.</div>';
  }
}

function skeletonRows(n){
  let s = '';
  for (let i=0;i<n;i++) s += \`<div class="skel">
    <div></div>
    <div class="skel-photo"></div>
    <div>
      <div class="skel-bar" style="width:40%;height:1.25em;margin-bottom:.5rem"></div>
      <div class="skel-bar" style="width:55%;margin-bottom:.4rem"></div>
      <div class="skel-bar" style="width:80%"></div>
    </div>
  </div>\`;
  return s;
}

function initials(name){
  return (name || '?').split(/\\s+/).map(w => w[0]).filter(Boolean).join('').slice(0,2).toUpperCase();
}

function renderFeature(p, total){
  const rank = recordIndex(p.id, total);
  const img = p.cover_image
    ? \`<img src="/media/\${encodeURIComponent(p.cover_image)}" alt="Booking photograph of \${esc(p.name)}" loading="eager">\`
    : \`<div class="initials">\${initials(p.name)}</div>\`;
  const prose = featureProse(p);
  return \`<a href="/mugshot/\${p.id}" onclick="return openPost(\${p.id}, event)" style="color:inherit;text-decoration:none;display:block">
    <article class="feature">
      <aside class="feature-rail">
        <span class="idx">R·\${rank}</span>
        <span class="date">\${p.latest_booking ? fmtShort(p.latest_booking) : fmtShort(p.created_at)}</span>
      </aside>
      <div class="feature-body">
        <figure class="feature-photo">\${img}</figure>
        <h2>\${esc(p.name)}</h2>
        <div class="feature-prose">\${prose}</div>
        <span class="feature-more">Read the dossier →</span>
      </div>
    </article>
  </a>\`;
}

function renderEntry(p, total){
  const rank = recordIndex(p.id, total);
  const img = p.cover_image
    ? \`<img src="/media/\${encodeURIComponent(p.cover_image)}" alt="Booking photograph of \${esc(p.name)}" loading="lazy">\`
    : \`<div class="initials">\${initials(p.name)}</div>\`;
  const where = \`\${esc(p.county)} County, \${esc(p.state)}\`;
  const dt = p.latest_booking ? fmtLong(p.latest_booking) : '';
  const bookingNote = p.booking_count > 1 ? \`<span class="entry-count">\${p.booking_count}×</span>\` : '';
  const chargesStr = (p.charge_preview || '').split(' | ').filter(Boolean).join('; ');
  return \`<a class="entry" href="/mugshot/\${p.id}" onclick="return openPost(\${p.id}, event)">
    <aside class="entry-rail">
      <span class="idx">R·\${rank}</span>
      <span class="date">\${p.latest_booking ? fmtShort(p.latest_booking) : fmtShort(p.created_at)}</span>
    </aside>
    <figure class="entry-photo">\${img}</figure>
    <div class="entry-body">
      <span class="entry-name">\${esc(p.name)}</span>\${bookingNote}
      <div class="entry-where">\${where}\${dt ? \`, booked \${dt}\` : ''}</div>
      \${chargesStr ? \`<div class="entry-charges">\${esc(chargesStr)}.</div>\` : ''}
    </div>
  </a>\`;
}

function featureProse(p){
  const pieces = [];
  const where = \`Booked in \${esc(p.county)} County, \${esc(p.state)}\`;
  const when  = p.latest_booking ? \` on \${fmtLong(p.latest_booking)}\` : '';
  const vitals = [];
  if (p.height) vitals.push(esc(p.height));
  if (p.weight) vitals.push(esc(p.weight));
  const vitalsStr = vitals.length ? vitals.join(', ') + '. ' : '';
  pieces.push(\`<p>\${vitalsStr}\${where}\${when}.</p>\`);

  const charges = (p.charge_preview || '').split(' | ').filter(Boolean);
  if (charges.length){
    const list = charges.length === 1
      ? esc(charges[0].toLowerCase())
      : charges.slice(0,-1).map(c => esc(c.toLowerCase())).join(', ') + ', and ' + esc(charges[charges.length-1].toLowerCase());
    pieces.push(\`<p>Charged with \${list}.</p>\`);
  }
  return pieces.join('');
}

/* Index numbers run newest-first: newest post has highest R number */
function recordIndex(id, total){
  // We don't have global rank from the API; use the post id as a stable monotone
  // (ids are issued in insertion order). Pad to three digits.
  return String(id).padStart(3,'0');
}

/* ── Pager ───────────────────────────────────────────────── */
function renderPager({page, pages, total}){
  const pg = document.getElementById('pager');
  if (pages <= 1){ pg.innerHTML = ''; return; }
  pg.innerHTML = \`
    <button onclick="loadPosts(\${page-1})" \${page<=1?'disabled':''}>← Earlier entries</button>
    <button onclick="loadPosts(\${page+1})" \${page>=pages?'disabled':''}>Older entries →</button>
    <span class="ix">p. \${page} / \${pages}</span>
  \`;
}

/* ── Dossier (detail) ────────────────────────────────────── */
async function openPost(id, e){
  if (e && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) return true;
  if (e) e.preventDefault();

  if (e){
    const target = '/mugshot/' + id;
    if (location.pathname !== target) history.pushState({id}, '', target);
  }

  const bg = document.getElementById('dossier-bg');
  bg.classList.add('open');
  document.body.style.overflow = 'hidden';
  document.getElementById('dossier-idx').textContent = 'R·' + String(id).padStart(3,'0');
  document.getElementById('dossier-body').innerHTML = '<p style="color:var(--ink-mute);font-style:italic">Loading…</p>';

  try{
    const {data: p} = await api('/api/posts/' + id);
    document.title = p.name + ' — ' + DEFAULT_TITLE;
    document.getElementById('dossier-body').innerHTML = renderDossier(p);
    currentImages = p.images || [];
    currentImgIdx = 0;
    updateCarousel();
  }catch{
    document.getElementById('dossier-body').innerHTML = '<p style="color:var(--burgundy);font-style:italic">Failed to load the record.</p>';
  }
  return false;
}

function renderDossier(p){
  const hasImages = p.images?.length > 0;
  const photo = hasImages ? \`
    <figure class="photo">
      <img id="d-img" src="/media/\${encodeURIComponent(p.images[0].image_key)}" alt="Booking photograph of \${esc(p.name)}">
      \${p.images.length > 1 ? \`<span class="counter" id="d-counter">1 / \${p.images.length}</span>
        <div class="photo-nav">
          <button onclick="prevImg(event)" aria-label="Previous photo">‹</button>
          <button onclick="nextImg(event)" aria-label="Next photo">›</button>
        </div>\` : ''}
    </figure>\` : '';

  const vitals = [];
  vitals.push(\`<span><b>\${esc(p.county)} Co., \${esc(p.state)}</b></span>\`);
  if (p.city)   vitals.push(\`<span>city <b>\${esc(p.city)}</b></span>\`);
  if (p.height) vitals.push(\`<span>ht <b>\${esc(p.height)}</b></span>\`);
  if (p.weight) vitals.push(\`<span>wt <b>\${esc(p.weight)}</b></span>\`);

  const bookings = p.bookings?.length ? \`
    <div class="section-head">Booking history</div>
    \${p.bookings.map(bk => \`
      <div class="booking">
        <div class="booking-meta">
          \${bk.booking_ref ? \`<span class="ref">#\${esc(bk.booking_ref)}</span>\` : ''}
          \${bk.booking_date ? \`<span class="dt">\${fmtLong(bk.booking_date)}</span>\` : ''}
          \${bk.age_at_booking ? \`<span>age \${bk.age_at_booking}</span>\` : ''}
        </div>
        \${bk.charges?.length ? bk.charges.map(c => \`
          <div class="charge">
            \${c.charge_code ? \`<span class="charge-code">\${esc(c.charge_code)}</span>\` : '<span class="charge-code">—</span>'}
            <span class="charge-desc">\${esc(c.charge_description)}</span>
          </div>\`).join('') : '<div class="charge"><span class="charge-desc" style="color:var(--ink-mute);font-style:italic">No charges listed.</span></div>'}
      </div>\`).join('')}
  \` : '';

  const source = p.source_url
    ? \`<a href="\${esc(p.source_url)}" target="_blank" rel="noopener noreferrer" class="source">Original record ↗</a>\`
    : '';

  const subtitle = \`\${esc(p.county)} County, \${esc(p.state)}\`;

  return \`\${photo}
    <h1>\${esc(p.name)}</h1>
    <div class="subtitle">\${subtitle}</div>
    <div class="vitals">\${vitals.join('')}</div>
    \${bookings}
    \${source}
  \`;
}

function prevImg(e){ e.stopPropagation(); currentImgIdx = (currentImgIdx - 1 + currentImages.length) % currentImages.length; updateCarousel(); }
function nextImg(e){ e.stopPropagation(); currentImgIdx = (currentImgIdx + 1) % currentImages.length; updateCarousel(); }
function updateCarousel(){
  if (!currentImages.length) return;
  const img = document.getElementById('d-img');
  const ctr = document.getElementById('d-counter');
  if (img) img.src = '/media/' + encodeURIComponent(currentImages[currentImgIdx].image_key);
  if (ctr && currentImages.length > 1) ctr.textContent = (currentImgIdx+1) + ' / ' + currentImages.length;
}

function closeDossier(e){
  if (e && e.target !== document.getElementById('dossier-bg')) return;
  if (/^\\/mugshot\\/\\d+/.test(location.pathname)){ history.back(); return; }
  hideDossier();
}
function hideDossier(){
  document.getElementById('dossier-bg').classList.remove('open');
  document.body.style.overflow = '';
  document.title = DEFAULT_TITLE;
}
document.addEventListener('keydown', e => { if(e.key==='Escape') closeDossier(); });

window.addEventListener('popstate', () => {
  const m = location.pathname.match(/^\\/mugshot\\/(\\d+)/);
  if (m) openPost(parseInt(m[1]));
  else hideDossier();
});
(function(){
  const m = location.pathname.match(/^\\/mugshot\\/(\\d+)/);
  if (m){
    history.replaceState({id: parseInt(m[1])}, '', location.pathname);
    window.addEventListener('load', () => openPost(parseInt(m[1])));
  }
})();

/* ── Helpers ─────────────────────────────────────────────── */
function esc(s){
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function fmtLong(iso){
  if (!iso) return '';
  try{
    return new Date(iso + (iso.length===10?'T00:00:00':''))
      .toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
  }catch{return iso}
}
function fmtShort(iso){
  if (!iso) return '';
  try{
    const d = new Date(iso + (iso.length===10?'T00:00:00':''));
    return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'2-digit'});
  }catch{return iso}
}
const WORDS = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
function numWord(n){
  if (n == null) return '—';
  if (n <= 20) return WORDS[n];
  return n.toLocaleString();
}
function toast(msg, ms=2500){
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), ms);
}
</script>
</body>
</html>`;
}
