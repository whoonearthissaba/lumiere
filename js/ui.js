import { STR, MOVIES, nextSession, cinemaBy, BRAND, LANGS } from './data.js';

// Language: ?lang=ka|en|ru wins (and is remembered), then the saved choice, then the browser's language.
// The same key is used by the case study, so both stay in one language.
function pickLang() {
  const q = new URLSearchParams(location.search).get('lang');
  try {
    if (LANGS.includes(q)) { localStorage.setItem('lumiere-lang', q); return q; }
    const saved = localStorage.getItem('lumiere-lang');
    if (LANGS.includes(saved)) return saved;
  } catch (e) {}
  const nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']).map(l => String(l).slice(0, 2).toLowerCase());
  return nav.find(l => LANGS.includes(l)) || 'en';
}
export const lang = pickLang();
export const t = (k, ...a) => { const v = STR[lang][k] ?? STR.en[k]; return typeof v === 'function' ? v(...a) : v; };
export const L = o => (o == null ? '' : typeof o === 'string' ? o : o[lang] ?? o.en);
export const title = m => m[lang] || m.en;
export const cname = c => c[lang] || c.en;
export const addr = c => L(c.addr);
export const audioLbl = code => (t('audio') || {})[code] || code;
export const withLang = href => href + (href.includes('?') ? '&' : '?') + 'lang=' + lang;
export const poster = id => `assets/posters/${id}.webp`;
export const header = id => `assets/headers/${id}.webp`;
export const thumb = id => `assets/headers/thumb/${id}.webp`;
export const dur = min => `${Math.floor(min / 60)}${t('h')} ${min % 60}${t('m')}`;
export const durLong = dur;
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const qs = (s, el = document) => el.querySelector(s);
export const qsa = (s, el = document) => [...el.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.documentElement.lang = lang;
{ const md = document.querySelector('meta[name=description]'); if (md) md.setAttribute('content', t('metaDesc')); }
if (localStorage.getItem('lumiere-theme') === 'light') document.documentElement.classList.add('light');

// Brand mark: a ring (the screen) with a projector beam and the light source.
let markN = 0;
export function MARK(cls = 'mark') {
  const id = 'lm' + (markN++);
  return `<svg class="${cls}" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc94d"/><stop offset="1" stop-color="#ff3d5a"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff3d5a"/><stop offset="1" stop-color="#ffc94d" stop-opacity=".85"/></linearGradient></defs><circle cx="16" cy="16" r="13.6" fill="none" stroke="url(#${id}r)" stroke-width="2.2"/><path d="M10 16 25.4 9.4v13.2z" fill="url(#${id}b)"/><circle class="dot" cx="9.6" cy="16" r="2.7"/></svg>`;
}

const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
export const ICON = {
  search: I('<circle cx="11" cy="11" r="7"/><path d="m21 21-5-5"/>'),
  sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: I('<path d="M20.4 15.4A9 9 0 0 1 8.6 3.6a9 9 0 1 0 11.8 11.8z"/>'),
  menu: I('<path d="M4 7h16M4 12h16M4 17h10"/>'),
  x: I('<path d="M18 6 6 18M6 6l12 12"/>'),
  pin: I('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  cal: I('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
  arrow: I('<path d="M5 12h14m-6-6 6 6-6 6"/>'),
  left: I('<path d="m15 18-6-6 6-6"/>'),
  right: I('<path d="m9 18 6-6-6-6"/>'),
  up: I('<path d="m18 15-6-6-6 6"/>'),
  down: I('<path d="m6 9 6 6 6-6"/>'),
  bell: I('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>'),
  share: I('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4m0-11-6.8 4"/>'),
  seat: I('<path d="M6 11V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v5"/><path d="M4 11h16v5H4zM6 16v4m12-4v4"/>'),
  ticket: I('<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>'),
  cube: I('<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>'),
  globe: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z"/></svg>',
  ig: I('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>'),
  yt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15V9l5.7 3z"/></svg>',
  tt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>',
};

// Smooth page-to-page transitions for internal links.
function wireTransitions() {
  if (!qs('.page-bar')) { const b = document.createElement('div'); b.className = 'page-bar'; document.body.append(b); }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || /^https?:/.test(href)) return;
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
    if (reduced) return;
    e.preventDefault();
    document.body.classList.add('leaving');
    setTimeout(() => { location.href = url.href; }, 140);
  });
  // warm the cache for the page you're about to open (hover on desktop, touch on phones)
  const done = new Set();
  const warm = href => { if (done.has(href)) return; done.add(href); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = href; document.head.append(l); };
  const onIntent = e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const href = a.getAttribute('href'); if (!href || href.startsWith('#') || /^(https?:|mailto:|tel:)/.test(href)) return;
    warm(href.split('#')[0]);
    if (href.startsWith('booking.html')) warm('js/hall3d.min.js');
  };
  document.addEventListener('pointerover', onIntent, { passive: true });
  document.addEventListener('touchstart', onIntent, { passive: true });
  addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('leaving'); });
}

export function renderHeader(active = '', { over = false } = {}) {
  const h = document.createElement('header');
  h.className = 'site-header' + (over ? ' over' : ' solid');
  const nav = [
    ['index.html#now', t('movies'), 'movies'],
    ['sessions.html', t('sessions'), 'sessions'],
    ['index.html#cinemas', t('cinemasNav'), 'cinemas'],
    ['index.html#seat3d', t('seats3d'), '3d', true],
  ];
  h.innerHTML = `
    <div class="wrap hdr">
      <a class="logo" href="index.html" aria-label="${BRAND}">${MARK()}<span class="word">${BRAND}</span></a>
      <nav class="main-nav">${nav.map(([href, label, key, sup]) => `<a href="${href}" class="${active === key ? 'on' : ''}">${label}${sup ? '<sup>3D</sup>' : ''}</a>`).join('')}<a class="how" href="${withLang('case-study/')}">${t('howMade')}</a></nav>
      <div class="hdr-right">
        <label class="search">${ICON.search}<input type="search" placeholder="${t('search')}" id="searchInput" autocomplete="off" aria-label="${t('search')}"><div class="search-res" id="searchRes" role="listbox"></div></label>
        <button class="icon-btn" id="themeBtn" aria-label="${t('lightMode')}">${document.documentElement.classList.contains('light') ? ICON.moon : ICON.sun}</button>
        <div class="lang-sw" id="langSw">
          <button class="lang-btn" id="langBtn" aria-haspopup="true" aria-expanded="false" aria-label="${t('chooseLang')}: ${t('langName')}">${ICON.globe}<span>${t('langShort')}</span></button>
          <div class="lang-menu" role="menu" aria-label="${t('chooseLang')}">${LANGS.map(l => `<button role="menuitemradio" aria-checked="${l === lang}" data-l="${l}" lang="${l}">${STR[l].langName}</button>`).join('')}</div>
        </div>
        <a class="btn btn-pink btn-sm" href="sessions.html">${ICON.ticket}${t('ticketsBtn')}</a>
        <button class="icon-btn burger" id="burger" aria-label="${t('menu')}" aria-expanded="false">${ICON.menu}</button>
      </div>
    </div>
    <div class="mobile-menu" id="mobileMenu">
      <label class="m-search">${ICON.search}<input type="search" placeholder="${t('search')}" id="mSearch" autocomplete="off" aria-label="${t('search')}"></label>
      ${nav.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}
      <a href="${withLang('case-study/')}">${t('howMade')}</a>
      <div class="mm-row"><button class="icon-btn" data-theme aria-label="${t('lightMode')}">${ICON.sun}</button><a class="btn btn-pink btn-sm" href="sessions.html">${t('ticketsBtn')}</a></div>
    </div>`;
  document.body.prepend(h);
  // switching language reloads the page in the new language (the booking keeps your seats)
  const setLang = l => {
    if (l === lang) return;
    try { localStorage.setItem('lumiere-lang', l); } catch (e) {}
    const u = new URL(location.href); if (u.searchParams.has('lang')) u.searchParams.set('lang', l);
    document.body.classList.add('leaving'); setTimeout(() => location.replace(u.href), 160);
  };
  const sw = qs('#langSw'), lb = qs('#langBtn');
  const openLang = o => { sw.classList.toggle('open', o); lb.setAttribute('aria-expanded', o); };
  lb.onclick = e => { e.stopPropagation(); openLang(!sw.classList.contains('open')); if (sw.classList.contains('open')) qs('[aria-checked=true]', sw).focus(); };
  document.addEventListener('click', e => { if (!sw.contains(e.target)) openLang(false); });
  sw.addEventListener('keydown', e => {
    const items = qsa('.lang-menu button', sw), i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { openLang(false); lb.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus(); }
  });
  qsa('[data-l]', h).forEach(b => b.onclick = () => setLang(b.dataset.l));
  const toggleTheme = () => {
    const l = document.documentElement.classList.toggle('light');
    localStorage.setItem('lumiere-theme', l ? 'light' : 'dark');
    qs('#themeBtn').innerHTML = l ? ICON.moon : ICON.sun;
    qs('meta[name=theme-color]')?.setAttribute('content', l ? '#f7f3ee' : '#0b0a0d');
  };
  qs('#themeBtn').onclick = toggleTheme; qs('[data-theme]').onclick = toggleTheme;
  const burger = qs('#burger');
  burger.onclick = () => { const o = h.classList.toggle('menu-open'); burger.innerHTML = o ? ICON.x : ICON.menu; burger.setAttribute('aria-expanded', o); };
  qsa('#mobileMenu a').forEach(a => a.addEventListener('click', () => { h.classList.remove('menu-open'); burger.innerHTML = ICON.menu; }));

  // search with keyboard support
  const res = qs('#searchRes');
  let act = -1;
  const doSearch = (q, box) => {
    q = q.trim().toLowerCase();
    if (!q) { box.classList.remove('open'); return; }
    const hits = MOVIES.filter(m => (m.ka + ' ' + m.en + ' ' + m.ru).toLowerCase().includes(q)).slice(0, 6);
    box.innerHTML = hits.length ? hits.map(m => `<a href="movie.html?m=${m.slug}"><img src="${poster(m.poster)}" alt=""><span>${esc(title(m))}<small>${m.rating} · ${dur(m.dur)}</small></span></a>`).join('') : `<p>${t('nothingFound')}</p>`;
    box.classList.add('open'); act = -1;
  };
  const inp = qs('#searchInput');
  inp.addEventListener('input', () => doSearch(inp.value, res));
  inp.addEventListener('keydown', e => {
    const items = qsa('a', res);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % Math.max(1, items.length); items.forEach((a, i) => a.classList.toggle('act', i === act)); }
    if (e.key === 'Enter') { const a = items[Math.max(0, act)]; if (a) location.href = a.href; }
    if (e.key === 'Escape') { inp.blur(); res.classList.remove('open'); }
  });
  inp.addEventListener('blur', () => setTimeout(() => res.classList.remove('open'), 160));
  const mInp = qs('#mSearch');
  mInp.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const q = mInp.value.trim().toLowerCase(); const m = MOVIES.find(x => (x.ka + ' ' + x.en + ' ' + x.ru).toLowerCase().includes(q)); if (m) location.href = `movie.html?m=${m.slug}`; else toast(t('nothingFound')); });
  addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); inp.focus(); } });

  const onScroll = () => h.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  wireTransitions();
  return h;
}

export function renderFooter() {
  const f = document.createElement('footer');
  f.className = 'site-footer'; f.id = 'footer';
  f.innerHTML = `
    <div class="wrap ftr">
      <div class="ftr-brand">
        <a class="logo" href="index.html">${MARK()}<span class="word">${BRAND}</span></a>
        <p>${t('tagline')}</p>
        <div class="social"><a href="#" data-na aria-label="Instagram">${ICON.ig}</a><a href="#" data-na aria-label="Facebook">${ICON.fb}</a><a href="#" data-na aria-label="TikTok">${ICON.tt}</a><a href="#" data-na aria-label="YouTube">${ICON.yt}</a></div>
      </div>
      <div><h4>${t('company')}</h4><a href="${withLang('case-study/')}">${t('howMade')}</a><a href="#" data-na>${t('about')}</a><a href="index.html#cinemas">${t('cinemas')}</a><a href="index.html#club">${t('club')}</a></div>
      <div><h4>${t('services')}</h4>${t('svc').map((s, i) => `<a href="${i < 2 ? 'sessions.html' + (i === 1 ? '?l=ENG' : '') : '#'}" ${i < 2 ? '' : 'data-na'}>${s}</a>`).join('')}</div>
      <div><h4>${t('contactUs')}</h4><a href="#" data-na>${t('demoPhone')}</a><a href="#" data-na>${t('demoEmail')}</a><a href="#" data-na>${t('careers')}</a></div>
    </div>
    <div class="wrap ftr-demo" role="note"><b>${t('demoBadge')}</b><span>${t('demoNote')} ${t('filmsFictional')}</span></div>
    <div class="wrap ftr-bottom"><span>${t('rights')}</span><span><a href="#" data-na>${t('terms')}</a><a href="#" data-na>${t('privacy')}</a></span></div>`;
  document.body.append(f);
  wireNA(f);
}

export function wireNA(root = document) {
  qsa('[data-na]', root).forEach(a => { if (a.__na) return; a.__na = 1; a.addEventListener('click', e => { e.preventDefault(); toast(t('unavailable')); }); });
}

let toastTimer;
export function toast(msg) {
  let el = qs('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

export function fmtTags(m) {
  return (m.formats || []).map(f => `<span class="fmt-tag ${f === 'IMAX' ? 'imax' : f === 'ScreenX' ? 'sx' : ''}">${f}</span>`).join('');
}

export function movieCard(m, { next = true } = {}) {
  const s = next ? nextSession(m, 2) : null;
  const nxt = s ? `<small>${t('next')}: <b>${s.time}</b> · ${esc(cname(cinemaBy(s.cinema)))}</small>` : '';
  return `<a class="movie-card" href="movie.html?m=${m.slug}">
    <div class="pc"><img src="${poster(m.poster)}" alt="${esc(title(m))}" loading="lazy">
      <span class="badges">${fmtTags(m)}<span class="rating">${m.rating}</span></span>
      <span class="pc-hover"><span class="btn btn-pink">${ICON.ticket}${t('bookSeats')}</span>${nxt}</span></div>
    <h3>${esc(title(m))}</h3><p class="meta">${dur(m.dur)}<i></i>${lang === 'ka' ? `<b>${m.price} ₾</b>-${t('from')}` : `${t('from')} <b>${m.price} ₾</b>`}</p></a>`;
}

// Gentle 3D tilt + light that follows the pointer on poster cards.
export function tiltCards(root = document) {
  if (reduced || matchMedia('(hover: none)').matches) return;
  qsa('.movie-card', root).forEach(card => {
    const pc = qs('.pc', card); if (!pc) return;
    card.addEventListener('pointermove', e => {
      const r = pc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      pc.style.setProperty('--ry', `${(x - .5) * 10}deg`); pc.style.setProperty('--rx', `${(.5 - y) * 8}deg`);
      pc.style.setProperty('--mx', `${x * 100}%`); pc.style.setProperty('--my', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => { pc.style.setProperty('--ry', '0deg'); pc.style.setProperty('--rx', '0deg'); });
  });
}

// Reveal-on-scroll for elements with .rv; siblings get a stagger.
export function reveal(root = document) {
  const els = qsa('.rv', root);
  if (reduced || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .01 });
  els.forEach(el => {
    if (!el.style.getPropertyValue('--d')) { const sib = [...el.parentElement.children].filter(c => c.classList.contains('rv')); const i = sib.indexOf(el); if (sib.length > 1) el.style.setProperty('--d', `${Math.min(i % 6, 5) * 0.07}s`); }
    io.observe(el);
  });
  // safety net for fast flicks / jump links: anything already above the bottom of the screen is shown
  if (!reveal.wired) {
    reveal.wired = true;
    let raf = 0;
    const sweep = () => { raf = 0; qsa('.rv:not(.in)').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); }); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(sweep); }, { passive: true });
    addEventListener('hashchange', () => setTimeout(sweep, 50));
    setTimeout(sweep, 400);
  }
}

export function setTitle(s) { document.title = s ? `${s} | ${BRAND}` : `${BRAND} — ${t('cinemaWord')}`; }
