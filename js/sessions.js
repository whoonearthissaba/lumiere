import { MOVIES, CINEMAS } from './data.js';
import { t, title, cname, poster, dur, esc, qs, qsa, renderHeader, renderFooter, lang, setTitle, fmtTags, reveal } from './ui.js';
import { dateStrip, dayTitle, cinemaGroups, filterSessions, sessionsFor, nextDays } from './showtimes.js';

renderHeader('sessions');
setTitle(t('sessionsTitle'));
const params = new URLSearchParams(location.search);
let fmt = params.get('f') || (params.get('l') === 'ENG' ? 'ENG' : 'all');
let cinema = CINEMAS.some(c => c.code === params.get('c')) ? params.get('c') : null;
const days = nextDays(7);
let dayIdx = 0;
const FMTS = [['all', t('filterAll')], ['IMAX', 'IMAX'], ['ScreenX', 'ScreenX'], ['VIP', 'VIP'], ['3D', '3D'], ['ENG', t('english')]];

qs('main').innerHTML = `
  <section class="wrap page-head"><span class="eyebrow">${t('pickSeat3d')}</span><h1>${t('sessionsTitle')}</h1><p>${t('sessionsLead')}</p></section>
  <div class="date-strip-wrap"><div class="wrap date-strip" id="dates"></div></div>
  <section class="wrap" style="padding-bottom:56px">
    <div class="filters"><div class="fmt-filter" id="fmts"></div><div class="fmt-filter" id="cins"></div></div>
    <div id="list"></div>
  </section>`;

function syncUrl() {
  const p = new URLSearchParams();
  if (fmt !== 'all') p.set('f', fmt);
  if (cinema) p.set('c', cinema);
  history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
}

function render(animate = true) {
  qs('#dates').innerHTML = dateStrip(days, dayIdx);
  qsa('#dates .date-btn').forEach(b => b.onclick = () => { dayIdx = +b.dataset.i; render(); });
  qs('#fmts').innerHTML = FMTS.map(([k, l]) => `<button class="${fmt === k ? 'on' : ''}" data-f="${k}">${l}</button>`).join('');
  qs('#cins').innerHTML = `<button class="${!cinema ? 'on' : ''}" data-c="">${t('allCinemas')}</button>` + CINEMAS.map(c => `<button class="${cinema === c.code ? 'on' : ''}" data-c="${c.code}">${esc(cname(c))}</button>`).join('');
  qsa('#fmts button').forEach(b => b.onclick = () => { fmt = b.dataset.f; syncUrl(); render(); });
  qsa('#cins button').forEach(b => b.onclick = () => { cinema = b.dataset.c || null; syncUrl(); render(); });
  const d = days[dayIdx];
  const blocks = MOVIES.map(m => ({ m, ss: filterSessions(sessionsFor(m, d), { fmt, cinema }) })).filter(x => x.ss.length);
  const n = blocks.reduce((a, b) => a + b.ss.length, 0);
  qs('#list').innerHTML = dayTitle(d, dayIdx, n) + (blocks.length ? blocks.map(({ m, ss }, i) => `
    <article class="s-movie${animate ? ' rv' : ''}" style="--d:${Math.min(i, 5) * 0.05}s">
      <a href="movie.html?m=${m.slug}"><img src="${poster(m.poster)}" alt="${esc(title(m))}" loading="lazy"></a>
      <div><h3><a href="movie.html?m=${m.slug}">${esc(title(m))}</a></h3><div class="sub"><span class="chip">${m.rating}</span>${dur(m.dur)} ${fmtTags(m)}</div>
      <div class="cinemas-col">${cinemaGroups(ss)}</div></div>
    </article>`).join('') : `<div class="empty"><b>${t('nothingHere')}</b>${t('noSessions')}</div>`);
  reveal(qs('#list'));
}
render();
renderFooter();
