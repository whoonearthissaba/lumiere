import { MOVIES, SOON, CINEMAS, HALL_TEMPLATES, sessionsFor, nextDays, bookingUrl, nextSession, cinemaBy } from './data.js';
import { t, L, title, cname, addr, poster, header, thumb, dur, esc, qs, qsa, renderHeader, renderFooter, movieCard, reveal, tiltCards, toast, ICON, lang, setTitle, reduced, wireNA } from './ui.js';

renderHeader('', { over: true });
setTitle();
const main = qs('main');

// The showcase session for the 3D feature: the first film in IMAX if possible.
function showcaseUrl() {
  for (const d of nextDays(3)) {
    const ss = sessionsFor(MOVIES[0], d);
    const s = ss.find(x => x.special === 'IMAX') || ss.find(x => x.special === 'ScreenX') || ss[0];
    if (s) return bookingUrl(s);
  }
  return 'sessions.html';
}
function formatUrl(f) {
  for (const d of nextDays(4)) for (const m of MOVIES) { const s = sessionsFor(m, d).find(x => x.special === f); if (s) return bookingUrl(s); }
  return `sessions.html?f=${f}`;
}

const heroMovies = MOVIES.filter(m => m.header).slice(0, 6);
const SLIDE_MS = 7000;
const heroCopy = m => {
  const nx = nextSession(m, 3);
  return `<span class="eyebrow">${m.formats.length ? m.formats.join(' · ') + ' · ' : ''}${t('nowShowing')}</span>
    <h1>${esc(title(m))}</h1>
    <div class="hero-meta"><span class="chip">${m.rating}</span><span>${dur(m.dur)}</span><i></i><span>${esc(L(m.genres).split(',').slice(0, 2).join(','))}</span>${nx ? `<i></i><span>${t('next')}: <b>${nx.time}</b></span>` : ''}</div>
    ${m.about ? `<p class="about">${esc(L(m.about))}</p>` : ''}
    <div class="hero-cta"><a class="btn btn-pink" href="${nx ? bookingUrl(nx) : `movie.html?m=${m.slug}`}">${ICON.seat}${t('heroBook')}</a><a class="btn btn-ghost" href="movie.html?m=${m.slug}">${t('heroMore')}</a></div>`;
};

const fmtImg = { IMAX: 'salt-moon', ScreenX: 'neon-rain', VIP: 'velvet-heist' };
const fmtLbl = { IMAX: 'IMAX', ScreenX: 'SCREENX', VIP: 'VIP' };

main.innerHTML = `
  <section class="hero" aria-roledescription="carousel" aria-label="${t('nowShowing')}">
    ${heroMovies.map((m, i) => `<div class="hero-slide ${i === 0 ? 'on' : ''}"><img ${i ? `data-src="${header(m.header)}"` : `src="${header(m.header)}" fetchpriority="high"`} alt="" decoding="async"></div>`).join('')}
    <div class="grain"></div>
    <div class="hero-copy swap"><div class="wrap" id="heroCopy">${heroCopy(heroMovies[0])}</div></div>
    <div class="hero-rail"><div class="wrap">${heroMovies.map((m, i) => `<button class="rail-item ${i === 0 ? 'on' : ''}" style="--dur:${SLIDE_MS}ms" aria-label="${esc(title(m))}"><img src="${thumb(m.header)}" alt="" decoding="async"><span>${esc(title(m))}</span><i></i></button>`).join('')}</div></div>
  </section>

  <section class="section" id="now"><div class="wrap">
    <div class="sec-head rv"><div><span class="eyebrow">${t('weekEyebrow')}</span><h2>${t('nowShowing')}</h2></div><a class="more" href="sessions.html">${t('sessionsTitle')} →</a></div>
    <div class="grid-movies">${MOVIES.map(m => `<div class="rv">${movieCard(m)}</div>`).join('')}</div>
  </div></section>

  <section class="section" id="seat3d" style="padding-top:24px"><div class="wrap">
    <div class="feature rv">
      <div class="feature-txt">
        <span class="eyebrow">${t('featEyebrow')}</span>
        <h2>${t('featTitle')}</h2>
        <p>${t('featText')}</p>
        <ol class="f-steps">${t('featSteps').map(([b, s]) => `<li><div><b>${b}</b><span>${s}</span></div></li>`).join('')}</ol>
        <a class="btn btn-pink" href="${showcaseUrl()}">${ICON.cube}${t('featCta')}</a>
      </div>
      <div class="feature-art" aria-hidden="true">
        <div class="scr" style="background-image:url(${header(MOVIES[0].header)})"></div><div class="beam"></div>
        <div class="rows">${[12, 14, 14, 16, 16, 14].map((n, r) => `<div>${Array.from({ length: n }, (_, i) => `<span class="${r === 3 && (i === 7 || i === 8) ? 's' : r === 5 ? 'v' : ((i * 7 + r * 3) % 5 === 0 ? 'x' : '')}"></span>`).join('')}</div>`).join('')}</div>
        <span class="f-chip c1"><i></i>${t('row')} 7 · ${t('seat')} 8–9 · <b>${t('bestView')}</b></span>
        <span class="f-chip c2"><i></i>IMAX · 22 ${t('meters')}</span>
      </div>
    </div>
  </div></section>

  <section class="section" style="padding-top:24px"><div class="wrap">
    <div class="sec-head rv"><div><span class="eyebrow">${t('premiumHalls')}</span><h2>${t('formatsTitle')}</h2><p>${t('formatsLead')}</p></div></div>
    <div class="formats">${['IMAX', 'ScreenX', 'VIP'].map(f => `<a class="fmt-card rv" href="${formatUrl(f)}"><img src="${header(fmtImg[f])}" alt="" loading="lazy"><span class="lbl">${fmtLbl[f]}</span><h3>${t('fmt')[f][0]}</h3><p>${t('fmt')[f][1]}</p><span class="go">${t('pickSeat3d')} ${ICON.arrow}</span></a>`).join('')}</div>
  </div></section>

  <section class="section alt"><div class="wrap">
    <div class="sec-head rv"><div><span class="eyebrow">${t('soonBadge')}</span><h2>${t('soon')}</h2><p>${t('soonLead')}</p></div></div>
    <div class="h-row">${SOON.map(m => `<div class="soon-card movie-card rv"><div class="pc"><img src="${poster(m.poster)}" alt="${esc(title(m))}" loading="lazy"><span class="badges"><span class="rating">${m.rating}</span></span><span class="soon-badge">${m.inDays ? t('inDays', m.inDays) : t('soonBadge')}</span></div>
      <h3>${esc(title(m))}</h3><p class="meta">${dur(m.dur)}</p><button class="notify" aria-pressed="false">${ICON.bell}<span>${t('notify')}</span></button></div>`).join('')}</div>
  </div></section>

  <section class="section" id="cinemas"><div class="wrap">
    <div class="sec-head rv"><div><span class="eyebrow">${t('cities')}</span><h2>${t('ourCinemas')}</h2><p>${t('cinemasLead')}</p></div><a class="more" href="sessions.html">${t('allCinemas')} →</a></div>
    <div class="grid-cinemas">${CINEMAS.map(c => {
      const kinds = [...new Set(Object.values(c.halls).map(k => HALL_TEMPLATES[k].kind))].filter(k => k !== 'standard');
      return `<a class="cinema-card rv" href="sessions.html?c=${c.code}"><img src="${header(c.img)}" alt="" loading="lazy"><div class="city">${ICON.pin}${L(c.city)}</div><h3>${esc(cname(c))}</h3><p>${esc(addr(c))}</p><div class="note">${esc(L(c.note))}</div>
        <div class="halls"><span>${t('halls', Object.keys(c.halls).length)}</span>${kinds.map(k => `<span>${k}</span>`).join('')}</div></a>`;
    }).join('')}</div>
  </div></section>

  <section class="section" id="club" style="padding-top:0"><div class="wrap">
    <div class="club rv"><div><h2>${t('clubTitle')}</h2><p>${t('clubText')}</p></div><a class="btn" href="#" data-na>${t('clubCta')} ${ICON.arrow}</a></div>
  </div></section>`;

renderFooter();
wireNA(main);
reveal();
tiltCards();

// ---------- hero carousel ----------
const slides = qsa('.hero-slide'), rail = qsa('.rail-item'), copyBox = qs('.hero-copy');
let cur = 0, timer = null;
function go(i, user = false) {
  if (i === cur && !user) return;
  slides[cur].classList.remove('on'); rail[cur].classList.remove('on');
  cur = (i + slides.length) % slides.length;
  slides[cur].classList.add('on');
  void rail[cur].offsetWidth; rail[cur].classList.add('on');
  copyBox.classList.remove('swap'); qs('#heroCopy').innerHTML = heroCopy(heroMovies[cur]); void copyBox.offsetWidth; copyBox.classList.add('swap');
  if (matchMedia('(max-width: 1080px)').matches) rail[cur].scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  schedule();
}
// big slide images load only when needed: the current one, and the next one a few seconds early
function loadSlide(i) { const img = qs('img', slides[(i + slides.length) % slides.length]); if (img && img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; } }
function schedule() { clearTimeout(timer); loadSlide(cur); setTimeout(() => loadSlide(cur + 1), 2500); if (!reduced) timer = setTimeout(() => go(cur + 1), SLIDE_MS); }
rail.forEach((b, i) => b.onclick = () => go(i, true));
schedule();
// pause while the hero is off screen or the tab is hidden
const hero = qs('.hero');
new IntersectionObserver(([e]) => { if (e.isIntersecting) schedule(); else clearTimeout(timer); }).observe(hero);
document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else schedule(); });
let sx = null;
hero.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
hero.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), true); sx = null; });
// subtle parallax on the hero image
if (!reduced) addEventListener('scroll', () => { const y = Math.min(scrollY, innerHeight); hero.style.setProperty('--py', y); slides[cur].style.transform = `translateY(${y * 0.25}px)`; }, { passive: true });

qsa('.notify').forEach(b => b.onclick = () => {
  const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on);
  qs('span', b).textContent = on ? t('notified') : t('notify');
  if (on) toast(t('notified'));
});
