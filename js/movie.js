import { MOVIES, movieBy, nextSession, cinemaBy } from './data.js';
import { t, L, title, cname, poster, header, dur, esc, qs, qsa, renderHeader, renderFooter, toast, ICON, lang, movieCard, reveal, tiltCards, setTitle, fmtTags } from './ui.js';
import { dateStrip, dayTitle, cinemaGroups, sessionsFor, nextDays } from './showtimes.js';

renderHeader('movies', { over: true });
const m = movieBy(new URLSearchParams(location.search).get('m')) || MOVIES[0];
setTitle(title(m));
const bg = m.header ? header(m.header) : poster(m.poster);
const days = nextDays(7);
let dayIdx = Math.max(0, days.findIndex(d => sessionsFor(m, d).length));
const nx = nextSession(m, 3);

qs('main').innerHTML = `
  <section class="m-hero"><div class="bg" style="background-image:url(${bg})"></div><div class="grain"></div>
    <div class="wrap">
      <img class="m-poster" src="${poster(m.poster)}" alt="${esc(title(m))}">
      <div class="m-info">
        <span class="eyebrow">${t('nowShowing')}</span>
        <h1>${esc(title(m))}</h1>
        <div class="m-meta"><span class="chip">${m.rating}</span><span class="d">${ICON.clock}${dur(m.dur)}</span>${fmtTags(m)}</div>
        <p class="m-genres">${esc(L(m.genres))}</p>
        <div class="m-actions">
          <a class="btn btn-pink" href="#showtimes">${ICON.ticket}${t('bookSeats')}</a>
          <button class="btn btn-ghost" id="copyBtn" aria-label="${t('copyLink')}">${ICON.share}${t('copyLink')}</button>
        </div>
      </div>
    </div>
  </section>
  <section class="wrap m-body">
    <div class="rv">
      <h2>${t('aboutFilm')}</h2>
      <p class="about">${esc(L(m.about || m.genres))}</p>
      <p class="fiction-note">${t('filmsFictional')}</p>
    </div>
    <aside class="info-card rv"><h3>${t('info')}</h3>
      <div class="info-row"><span>${t('duration')}</span><b>${dur(m.dur)}</b></div>
      <div class="info-row"><span>${t('genre')}</span><b>${esc(L(m.genres))}</b></div>
      <div class="info-row"><span>${t('rating')}</span><b>${m.rating}</b></div>
      ${m.premiere ? `<div class="info-row"><span>${t('premiere')}</span><b>${m.premiere}</b></div>` : ''}
      ${nx ? `<div class="info-row"><span>${t('next')}</span><b>${nx.time} · ${esc(cname(cinemaBy(nx.cinema)))}</b></div>` : ''}
    </aside>
  </section>
  <section id="showtimes" style="scroll-margin-top:var(--hdr)">
    <div class="wrap"><div class="sec-head" style="margin-bottom:18px"><div><span class="eyebrow">${t('pickSeat3d')}</span><h2>${t('sessionsTitle')}</h2></div></div>
      <div class="seat-promo">${ICON.cube}<div><b>${t('featTitle')}</b><span>${t('tapSeat')}</span></div></div></div>
    <div class="date-strip-wrap"><div class="wrap date-strip" id="dates"></div></div>
    <div class="wrap" id="sessList" style="padding-bottom:48px"></div>
  </section>
  <section class="section alt"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">LUMIÈRE</span><h2>${t('nowShowing')}</h2></div><a class="more" href="index.html#now">${t('allMovies')} →</a></div>
    <div class="h-row">${MOVIES.filter(x => x !== m).map(x => movieCard(x)).join('')}</div></div></section>
  <div class="sticky-bar" id="stickyBar"><div class="in"><img src="${poster(m.poster)}" alt=""><div class="t"><b>${esc(title(m))}</b><small>${nx ? `${t('next')}: ${nx.time} · ${esc(cname(cinemaBy(nx.cinema)))}` : m.rating}</small></div><a class="btn btn-pink btn-sm" href="#showtimes">${t('bookSeats')}</a></div></div>
  <div class="modal" id="trailerModal" role="dialog" aria-modal="true"><div class="modal-box"><button class="modal-x" aria-label="${t('close')}">${ICON.x}</button><div class="video-box"></div></div></div>`;

function renderSessions() {
  qs('#dates').innerHTML = dateStrip(days, dayIdx);
  qsa('#dates .date-btn').forEach(b => b.onclick = () => { dayIdx = +b.dataset.i; renderSessions(); });
  const list = sessionsFor(m, days[dayIdx]);
  const el = qs('#sessList');
  el.innerHTML = dayTitle(days[dayIdx], dayIdx, list.length) + (list.length ? `<div class="s-movie" style="display:block">${cinemaGroups(list)}</div>` : `<div class="empty"><b>${t('noSessionsShort')}</b>${t('noSessions')}</div>`);
  el.animate?.([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
}
renderSessions();
renderFooter();
reveal();
tiltCards();

const bar = qs('#stickyBar');
let pastHero = false, inShow = false;
const upd = () => bar.classList.toggle('show', pastHero && !inShow);
new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; upd(); }).observe(qs('.m-actions'));
new IntersectionObserver(([e]) => { inShow = e.isIntersecting; upd(); }, { rootMargin: '0px 0px -30% 0px' }).observe(qs('#showtimes'));

qs('#copyBtn').onclick = async () => {
  if (navigator.share && matchMedia('(hover: none)').matches) { try { await navigator.share({ title: title(m), url: location.href }); return; } catch (e) {} }
  try { await navigator.clipboard.writeText(location.href); } catch (e) {} toast(t('copied'));
};
const modal = qs('#trailerModal');
const closeModal = () => { modal.classList.remove('open'); setTimeout(() => qs('.video-box', modal).innerHTML = '', 300); };
qs('.modal-x', modal).onclick = closeModal;
modal.onclick = e => { if (e.target === modal) closeModal(); };
addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
