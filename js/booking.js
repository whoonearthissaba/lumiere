import { MOVIES, HALL_TEMPLATES, movieBy, cinemaBy, sessionsFor, nextDays, sessionPrice, vipPrice, monthName, rng, bookingUrl, PROMO, BRAND } from './data.js';
import { t, title, cname, poster, header, esc, qs, qsa, renderHeader, renderFooter, toast, ICON, lang, MARK, setTitle, audioLbl } from './ui.js';
import { buildLayout, markSold, seatStats, assignZones, recommend, groupAround } from './layout.js';

// start fetching the 3D engine immediately, in parallel with building the page
const hallModule = import('./hall3d.min.js').catch(() => import('./hall3d.js'));
renderHeader('sessions');
const T3 = (ka, en, ru) => (lang === 'en' ? en : lang === 'ru' ? ru : ka);

// ---------- session from URL ----------
const P = new URLSearchParams(location.search);
let movie = movieBy(P.get('m'));
let cinema = cinemaBy(P.get('c'));
let hall = P.get('h');
if (!movie || !cinema || !cinema.halls[hall]) {
  movie = MOVIES[0];
  const list = sessionsFor(movie, nextDays(2)[1]);
  const s = list.find(x => x.special === 'IMAX') || list[0];
  cinema = cinemaBy(s.cinema); hall = s.hall;
  P.set('d', s.date); P.set('t', s.time); P.set('f', s.dim); P.set('l', s.lang);
}
const date = P.get('d') || new Date().toISOString().slice(0, 10);
const time = P.get('t') || '19:00';
const dim = P.get('f') || '2D', audio = P.get('l') || 'GEO';
const tpl = HALL_TEMPLATES[cinema.halls[hall]];
const special = tpl.kind !== 'standard' ? tpl.kind : null;
const PRICE = { std: sessionPrice(cinema, hall, audio), vip: vipPrice(cinema, hall) };
const L = buildLayout(tpl);
markSold(L, `${movie.slug}|${cinema.code}|${hall}|${date}|${time}`);
assignZones(L);
const [yy, mm, dd] = date.split('-').map(Number);
const dateTxt = `${dd} ${monthName(mm - 1, lang)}`;
const hallName = `${t('hall')} ${hall.toUpperCase()}${special ? ' · ' + special : ''}`;
setTitle(`${t('chooseSeats')} — ${title(movie)}`);
const shortCinema = cname(cinema).replace(/^(ლუმიერი|Lumière|Люмьер) /, '');

const priceOf = s => PRICE[s.type];
const zname = z => z[lang] || z.en;
const zdesc = z => ({ ka: z.dka, en: z.den, ru: z.dru })[lang] || z.den;
const stars = n => '★★★★★'.slice(0, n) + '<span class="off">' + '★★★★★'.slice(n) + '</span>';
const groupLabel = g => g.length === 1 ? `${t('row')} ${g[0].row} · ${t('seat')} ${g[0].num}` : `${t('row')} ${g[0].row} · ${T3('ადგილები', 'seats', 'места')} ${g[0].num}–${g[g.length - 1].num}`;
const groupPrice = g => g.reduce((a, s) => a + priceOf(s), 0);
const gkey = g => g.map(s => s.id).join(',');

// ---------- state ----------
const st = { step: 'zone', n: 2, zone: null, group: null, prevGroup: null, recs: [], sort: 'view' };
const selected = new Map();
let discount = 0;
let hall3d = null, view = '3d', ready = false;
const thumbs = new Map();
const MAX = 8;

const svg = {
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.66 16.66L13.41 20.9a2 2 0 01-2.83 0l-4.24-4.24a8 8 0 1111.32 0z"/><circle cx="12" cy="11" r="3"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.6a3.5 3.5 0 010 6.8M21.5 20a6.5 6.5 0 00-4-6"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7zM19 15l1 2.6 2.6 1-2.6 1L19 22l-1-2.4-2.5-1 2.5-1z"/></svg>',
};
const tagHtml = `<span class="tag">${dim}</span><span class="tag">${audioLbl(audio)}</span>${special ? `<span class="tag sp ${special}">${special}</span>` : ''}`;

// other times of this movie, same cinema & day (like the game dates strip in the video)
const dayObj = new Date(yy, mm - 1, dd, 12);
const sameDay = sessionsFor(movie, dayObj).filter(s => s.cinema === cinema.code).sort((a, b) => a.time.localeCompare(b.time));
if (!sameDay.some(s => s.time === time && s.hall === hall)) sameDay.push({ movie: movie.slug, cinema: cinema.code, hall, date, time, dim, lang: audio, special }), sameDay.sort((a, b) => a.time.localeCompare(b.time));

const STEPS = [['zone', T3('ზონა', 'Zone', 'Зона')], ['seat', T3('ადგილი', 'Seat', 'Место')], ['view', t('yourView')], ['checkout', T3('შეკვეთა', 'Checkout', 'Заказ')]];

qs('main').innerHTML = `
  <section class="wrap bk-top">
    <a href="movie.html?m=${movie.slug}"><img src="${poster(movie.poster)}" alt="${esc(title(movie))}"></a>
    <div class="bk-title"><h1>${esc(title(movie))}</h1>
      <div class="bk-meta"><span>${svg.pin}${esc(cname(cinema))} <i class="hall-no">${hall.toUpperCase()}</i></span><span>${svg.cal}${dateTxt}</span><span>${svg.clock}${time}</span>${tagHtml}</div></div>
    <div class="times-strip">${sameDay.map(s => `<a class="tchip ${s.time === time && s.hall === hall ? 'on' : ''}" href="${bookingUrl(s)}"><b>${s.time}</b><small>${s.special || s.dim} · ${audioLbl(s.lang)}</small></a>`).join('')}</div>
  </section>
  <section class="wrap" style="padding-bottom:64px">
    <div class="app" id="app">
      <div class="app-bar">
        <ol class="steps" id="steps">${STEPS.map(([k, l], i) => `<li><button data-s="${k}"><b>${i + 1}</b><span>${l}</span></button></li>`).join('')}</ol>
        <div class="seg" id="seg"><button data-v="3d" class="on">${svg.cube}3D</button><button data-v="2d" aria-label="${t('view2d')}">${svg.grid}<span>${t('view2d')}</span></button></div>
      </div>
      <div class="app-body">
        <div class="canvas-col">
          <div class="stage" id="stage">
            <div class="loading" id="loading"><div>${MARK()}${BRAND} · 3D</div></div>
            <div class="intro" id="intro"><p>${t('entering')} · ${esc(hallName)}</p><div class="bar"><i id="introBar"></i></div><button id="skip">${t('skip')} ⏭</button></div>
            <div class="ov ov-brand">${MARK()}<em>${BRAND}</em><span>${esc(shortCinema)}</span></div>
            <div class="ov ov-info"><b>${esc(title(movie))}</b>${dateTxt}, ${time} · ${esc(hallName)}</div>
            <div class="zchips" id="zchips">${L.zones.map(z => `<button class="zchip" data-z="${z.id}" style="--zc:${z.color}"><i></i>${esc(zname(z))}<b>${priceOf(z.seats[0])} ₾</b></button>`).join('')}</div>
            <div class="ov ov-hint" id="hint" style="opacity:0"></div>
            <div class="ov ov-zoom" id="zoom"><button data-z="0.85" aria-label="${T3('გადიდება', 'Zoom in', 'Приблизить')}">+</button><button data-z="1.18" aria-label="${T3('დაპატარავება', 'Zoom out', 'Отдалить')}">−</button></div>
            <button class="vb-back" id="vbBack">${svg.back}<span></span></button>
            <div class="nudge" id="nudge" role="group" aria-label="${T3('ადგილის გადატანა', 'Move seat', 'Пересесть')}"><button class="up" data-nd="u" title="${T3('ერთი რიგით წინ', 'One row closer', 'На ряд ближе')}" aria-label="${T3('ერთი რიგით წინ', 'One row closer', 'На ряд ближе')}">${ICON.up}</button><button class="lf" data-nd="l" title="${T3('მარცხნივ', 'Move left', 'Левее')}" aria-label="${T3('მარცხნივ', 'Move left', 'Левее')}">${ICON.left}</button><span class="c">${T3('გადა&shy;ჯექი', 'MOVE', 'Пере&shy;сесть')}</span><button class="rt" data-nd="r" title="${T3('მარჯვნივ', 'Move right', 'Правее')}" aria-label="${T3('მარჯვნივ', 'Move right', 'Правее')}">${ICON.right}</button><button class="dn" data-nd="d" title="${T3('ერთი რიგით უკან', 'One row back', 'На ряд дальше')}" aria-label="${T3('ერთი რიგით უკან', 'One row back', 'На ряд дальше')}">${ICON.down}</button></div>
            <div class="view-bar" id="viewBar"></div>
            <div class="tip" id="tip"></div>
          </div>
          <div class="map2d" id="map2d" hidden></div>
        </div>
        <aside class="side" id="side"></aside>
      </div>
    </div>
  </section>
  <div class="m-checkout" id="mco"><div><small id="mcoN"></small><b id="mcoT">0.00 ₾</b></div><button class="btn btn-pink" id="mcoBtn">${t('cont')}</button></div>
  <div class="modal" id="cmpModal"><div class="modal-box"><button class="modal-x" aria-label="${t('close')}">${ICON.x}</button><div class="cmp" id="cmpBody"></div></div></div>
  <div class="modal" id="tkModal"><div class="modal-box" style="width:min(720px,100%)"><button class="modal-x" aria-label="${t('close')}">${ICON.x}</button><div id="tkBody"></div></div></div>`;
renderFooter();

// ---------- helpers ----------
function zoneStats(z) {
  const free = z.seats.filter(s => !s.sold);
  const sc = free.length ? Math.round(free.reduce((a, s) => a + seatStats(L, s).score, 0) / free.length) : 0;
  const q = free.length ? free.reduce((a, s) => a + seatStats(L, s).q, 0) / free.length : -9;
  const hasGroup = recommend(L, st.n, z.id, 1).length > 0;
  return { free: free.length, score: sc, q, hasGroup, price: priceOf(z.seats[0]) };
}
function rowsTxt(z) { return z.rows.length > 1 ? `${T3('რიგები', 'Rows', 'Ряды')} ${z.rows[0]}–${z.rows[z.rows.length - 1]}` : `${t('row')} ${z.rows[0]}`; }
function onMobile() { return innerWidth <= 1080; }
function showStage() { if (onMobile()) qs('#app').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function showSide() { if (onMobile()) qs('#side').scrollIntoView({ behavior: 'smooth', block: 'start' }); }

// ---------- remember the flow: browser Back steps back, refresh keeps your seats ----------
const SAVE_KEY = `lumiere-bk|${movie.slug}|${cinema.code}|${hall}|${date}|${time}`;
const byIds = ids => (ids || []).map(id => L.seats.find(s => s.id === id)).filter(s => s && !s.sold);
function snapshot() {
  return { step: st.step, n: st.n, zone: st.zone ? st.zone.id : null, group: st.group ? st.group.map(s => s.id) : null, sel: [...selected.keys()], discount };
}
function remember(push) {
  const snap = snapshot();
  try { sessionStorage.setItem(SAVE_KEY, JSON.stringify(snap)); } catch (e) {}
  const prev = history.state && history.state.bk;
  if (push && prev && prev.step !== snap.step) history.pushState({ bk: snap }, '');
  else history.replaceState({ bk: snap }, '');
}
function restore(snap) {
  if (!snap) return false;
  st.n = Math.max(1, Math.min(MAX, snap.n || 2));
  st.zone = snap.zone ? L.zoneBy(snap.zone) : null;
  const g = byIds(snap.group);
  st.group = g.length && snap.group && g.length === snap.group.length ? g : null;
  selected.clear(); byIds(snap.sel).forEach(s => selected.set(s.id, s));
  discount = snap.discount || 0;
  let step = snap.step || 'zone';
  if (step === 'view' && !st.group) step = st.zone ? 'seat' : 'zone';
  if (step === 'seat' && !st.zone) step = 'zone';
  if (step === 'checkout' && !selected.size) step = 'zone';
  st.step = step;
  if (step === 'seat') st.recs = recommend(L, st.n, st.zone.id, 5);
  return true;
}
addEventListener('popstate', e => {
  // Back while a pop-up is open just closes the pop-up
  if (qs('.modal.open')) { qsa('.modal.open').forEach(m => m.classList.remove('open')); history.pushState({ bk: snapshot() }, ''); return; }
  const snap = e.state && e.state.bk;
  if (!snap) return;
  restore(snap);
  hall3d && hall3d.setSelected([...selected.keys()]);
  renderMap();
  go(st.step, st.step === 'view' ? st.group : st.step === 'seat' ? st.zone : undefined, true);
});

// ---------- steps ----------
function go(step, arg, fromHistory) {
  if (step === 'seat') { st.zone = arg || st.zone || L.zones[0]; }
  if (step === 'view') { if (st.group && arg && gkey(arg) !== gkey(st.group)) st.prevGroup = st.group; st.group = arg || st.group; st.zone = L.zoneBy(st.group[Math.floor((st.group.length - 1) / 2)].zone); }
  st.step = step;
  qs('#tip').classList.remove('show');
  if (step === 'seat') { st.recs = recommend(L, st.n, st.zone.id, 5); }
  if (hall3d && ready && view === '3d') {
    hall3d.setTint(step !== 'view');
    if (step === 'zone') { hall3d.setFocusZone(null); hall3d.setRecommended([]); hall3d.goMap(); }
    if (step === 'seat') { hall3d.setFocusZone(st.zone.id); hall3d.setRecommended(st.recs.flatMap(r => r.seats)); hall3d.goZone(st.zone); }
    if (step === 'view') { hall3d.setFocusZone(null); hall3d.setRecommended([]); hall3d.viewGroup(st.group); }
    if (step === 'checkout') { hall3d.setFocusZone(null); hall3d.setRecommended([]); hall3d.goMap(); }
  }
  if (step === 'view' && view === '2d') setView('3d');
  renderSteps(); renderSide(); renderMapFocus();
  if (!fromHistory) remember(true);
}

function renderSteps() {
  const can = { zone: true, seat: !!st.zone, view: !!st.group, checkout: selected.size > 0 };
  const idx = STEPS.findIndex(([k]) => k === st.step);
  qsa('#steps button').forEach((b, i) => {
    b.classList.toggle('on', b.dataset.s === st.step);
    b.classList.toggle('done', i < idx);
    b.disabled = !can[b.dataset.s];
  });
  // narrow phones: keep the current step visible in the scrolling step bar
  const bar = qs('#steps'), on = qs('#steps button.on');
  if (on && bar.scrollWidth > bar.clientWidth) {
    const li = on.parentElement;
    const x = li.getBoundingClientRect().left - bar.getBoundingClientRect().left + bar.scrollLeft;
    bar.scrollTo({ left: Math.max(0, x - (bar.clientWidth - li.offsetWidth) / 2), behavior: 'smooth' });
  }
}
qsa('#steps button').forEach(b => b.onclick = () => { go(b.dataset.s); if (b.dataset.s !== 'checkout') showStage(); });

// ---------- side panel ----------
const tixHtml = () => `<div class="tix"><span>${svg.users}${T3('რამდენი ბილეთი?', 'How many tickets?', 'Сколько билетов?')}</span><div class="stepper"><button data-n="-1" aria-label="−" ${st.n <= 1 ? 'disabled' : ''}>−</button><b>${st.n}</b><button data-n="1" aria-label="+" ${st.n >= MAX ? 'disabled' : ''}>+</button></div></div>`;
function bindTix() {
  qsa('.stepper button').forEach(b => b.onclick = () => {
    st.n = Math.max(1, Math.min(MAX, st.n + +b.dataset.n));
    if (st.step === 'seat') go('seat');
    else if (st.step === 'view') {
      const mid = st.group[Math.floor((st.group.length - 1) / 2)];
      const g = groupAround(L, mid, st.n);
      if (g) go('view', g); else { toast(T3(`აქ ${st.n} ადგილი ერთად არ არის`, `No ${st.n} seats together here`, `Здесь нет ${st.n} мест рядом`)); renderSide(); }
    } else renderSide();
  });
}

function groupItem(g, i, cur) {
  const s0 = g.seats || g;
  const s = seatStats(L, s0[Math.floor((s0.length - 1) / 2)]);
  const k = gkey(s0);
  return `<li class="g-item ${cur && gkey(cur) === k ? 'on' : ''}" data-g="${i}">
    <div class="thumb" data-k="${k}">${thumbs.has(k) ? `<img src="${thumbs.get(k)}" alt="">` : '<i class="shimmer"></i>'}</div>
    <div class="g-txt"><b>${groupLabel(s0)}</b><small>${s.toScreen.toFixed(1)} ${t('toScreen')}</small><span class="stars">${stars(s.score)}</span></div>
    <div class="g-pr"><b>${groupPrice(s0)} ₾</b><span>${t('yourView')} →</span></div></li>`;
}

let lastSideKey = '';
function renderSide() {
  const side = qs('#side');
  const key = st.step + '|' + (st.zone ? st.zone.id : '') + '|' + (st.group ? gkey(st.group) : '');
  if (key !== lastSideKey) { side.classList.remove('anim'); void side.offsetWidth; side.classList.add('anim'); side.scrollTop = 0; lastSideKey = key; }
  else side.classList.remove('anim');
  if (st.step === 'zone') {
    const best = recommend(L, st.n, null, 1)[0];
    let zs = L.zones.map(z => ({ z, ...zoneStats(z) }));
    zs.sort(st.sort === 'price' ? (a, b) => a.price - b.price || b.q - a.q : st.sort === 'free' ? (a, b) => b.free - a.free : (a, b) => b.q - a.q);
    side.innerHTML = `
      <div class="side-h"><h3>${T3('აირჩიე ზონა', 'Pick a zone', 'Выберите зону')}</h3><span>${L.seats.filter(s => !s.sold).length} ${T3('თავისუფალი', 'free', 'свободно')}</span></div>
      ${tixHtml()}
      ${best ? `<button class="best-btn" id="bestBtn">${svg.spark}<span><b>${T3('საუკეთესო ადგილები ჩემთვის', 'Best seats for me', 'Лучшие места для меня')}</b><small>${groupLabel(best.seats)} · ${groupPrice(best.seats)} ₾</small></span><em>→</em></button>` : `<p class="side-note">${T3(`${st.n} ადგილი ერთად აღარ არის — შეამცირე ბილეთები`, `No ${st.n} seats together left — try fewer tickets`, `${st.n} мест рядом больше нет — попробуйте меньше билетов`)}</p>`}
      <div class="sort"><span>${T3('დალაგება', 'Sort by', 'Сортировка')}</span>${[['view', T3('ხედით', 'View', 'По обзору')], ['price', t('price')], ['free', T3('თავისუფლით', 'Free seats', 'По свободным')]].map(([k, l]) => `<button data-sort="${k}" class="${st.sort === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <ul class="zlist">${zs.map(({ z, free, score, hasGroup, price }) => `
        <li><button class="z-item ${hasGroup ? '' : 'low'}" data-z="${z.id}" style="--zc:${z.color}">
          <i></i><span class="z-txt"><b>${esc(zname(z))}</b><small>${rowsTxt(z)} · ${free} ${T3('თავისუფალი', 'free', 'свободно')}${hasGroup ? '' : ` · ${T3(`${st.n} ერთად არა`, `not ${st.n} together`, `нет ${st.n} рядом`)}`}</small></span>
          <span class="z-r"><b>${price} ₾</b><span class="stars">${stars(score)}</span></span></button></li>`).join('')}</ul>
      <p class="side-hint">👆 ${T3('ან დააჭირე ნებისმიერ ადგილს დარბაზში', 'or tap any seat in the hall', 'или нажмите на любое место в зале')}</p>`;
    bindTix();
    qsa('.sort button', side).forEach(b => b.onclick = () => { st.sort = b.dataset.sort; renderSide(); });
    qsa('.z-item', side).forEach(b => {
      b.onclick = () => { go('seat', L.zoneBy(b.dataset.z)); showStage(); };
      b.onmouseenter = () => hall3d && view === '3d' && hall3d.setHoverZone(b.dataset.z);
      b.onmouseleave = () => hall3d && view === '3d' && hall3d.setHoverZone(null);
    });
    if (best) qs('#bestBtn').onclick = () => { go('view', best.seats); showStage(); };
  }
  if (st.step === 'seat') {
    const z = st.zone, zst = zoneStats(z);
    side.innerHTML = `
      <button class="side-back" data-back>${svg.back}${T3('ყველა ზონა', 'All zones', 'Все зоны')}</button>
      <div class="zhead" style="--zc:${z.color}"><i></i><div><h3>${esc(zname(z))}</h3><p>${zdesc(z)}</p><small>${rowsTxt(z)} · ${zst.free} ${T3('თავისუფალი', 'free', 'свободно')} · ${zst.price} ₾</small></div></div>
      ${tixHtml()}
      <h4 class="side-sub">${T3(`რეკომენდებული · ${st.n} ადგილი ერთად`, `Recommended · ${st.n} together`, `Рекомендуем · ${st.n} рядом`)}</h4>
      ${st.recs.length ? `<ul class="glist">${st.recs.map((r, i) => groupItem(r, i)).join('')}</ul>` : `<p class="side-note">${T3(`ამ ზონაში ${st.n} ადგილი ერთად აღარ არის.`, `No ${st.n} seats together in this zone.`, `В этой зоне нет ${st.n} мест рядом.`)}</p>`}
      <p class="side-hint">👆 ${T3('ან დააჭირე ნებისმიერ ადგილს — ვაჩვენებთ ხედს', 'or tap any seat to see its view', 'или нажмите на любое место — покажем вид')}</p>`;
    bindTix();
    qs('[data-back]', side).onclick = () => go('zone');
    qsa('.g-item', side).forEach(li => {
      li.onclick = () => { go('view', st.recs[+li.dataset.g].seats); showStage(); };
      li.onmouseenter = () => hall3d && hall3d.setGroup(st.recs[+li.dataset.g].seats);
      li.onmouseleave = () => hall3d && st.step === 'seat' && hall3d.setGroup([]);
    });
    queueThumbs(st.recs.map(r => r.seats));
  }
  if (st.step === 'view') {
    const g = st.group, mid = g[Math.floor((g.length - 1) / 2)], s = seatStats(L, mid), z = L.zoneBy(mid.zone);
    const alts = recommend(L, st.n, null, 6).filter(r => gkey(r.seats) !== gkey(g)).slice(0, 4);
    st.alts = alts;
    const isSel = g.every(x => selected.has(x.id));
    side.innerHTML = `
      <button class="side-back" data-back>${svg.back}${esc(zname(z))}</button>
      <div class="vhead"><h3>${groupLabel(g)}</h3><p><span class="dot" style="--zc:${z.color}"></span>${esc(zname(z))} · ${mid.type === 'vip' ? 'VIP' : t('standard')}</p></div>
      <div class="vstats">
        <div><small>${T3('ეკრანამდე', 'To screen', 'До экрана')}</small><b>${s.toScreen.toFixed(1)} m</b></div>
        <div><small>${T3('ცენტრიდან', 'From center', 'От центра')}</small><b>${s.fromCenter.toFixed(1)} m</b></div>
        <div><small>${t('viewScore')}</small><b class="stars">${stars(s.score)}</b><em>${t(s.kind)}</em></div>
      </div>
      <p class="vdesc">${mid.type === 'vip' ? t('descVip') : t('descStd')}</p>
      ${tixHtml()}
      <div class="vprice"><span>${g.length} × ${priceOf(mid)} ₾</span><b>${groupPrice(g)} ₾</b></div>
      <button class="o-buy ${isSel ? 'added' : ''}" id="pickBtn">${isSel ? '✓ ' + T3('არჩეულია — გაგრძელება', 'Selected — continue', 'Выбрано — продолжить') : (g.length > 1 ? T3(`აირჩიე ეს ${g.length} ადგილი`, `Pick these ${g.length} seats`, `Выбрать эти места (${g.length})`) : t('addSeat'))}</button>
      <button class="o-acc" id="cmpBtn">${t('compare')}</button>
      ${alts.length ? `<h4 class="side-sub">${T3('სხვა კარგი ვარიანტები', 'Other great options', 'Другие хорошие варианты')}</h4><ul class="glist sm">${alts.map((r, i) => groupItem(r, i, g)).join('')}</ul>` : ''}`;
    bindTix();
    qs('[data-back]', side).onclick = () => go('seat', z);
    qs('#pickBtn').onclick = pickGroup;
    qs('#cmpBtn').onclick = openCompare;
    qsa('.g-item', side).forEach(li => li.onclick = () => go('view', st.alts[+li.dataset.g].seats));
    queueThumbs(alts.map(r => r.seats));
    renderViewBar();
  }
  if (st.step === 'checkout') renderOrder();
  updateMco();
}

// ---------- thumbnails of the view (generated in the 3D scene) ----------
let thumbQ = [], thumbBusy = false;
function queueThumbs(groups) {
  if (!hall3d || !ready || view !== '3d') return;
  for (const g of groups) { const k = gkey(g); if (!thumbs.has(k) && !thumbQ.some(x => x.k === k)) thumbQ.push({ k, g }); }
  if (!thumbBusy) setTimeout(nextThumb, 700);
  thumbBusy = true;
}
function nextThumb() {
  const job = thumbQ.shift();
  if (!job) { thumbBusy = false; return; }
  if (hall3d.mode === 'tween' || hall3d.mode === 'intro') { thumbQ.unshift(job); setTimeout(nextThumb, 400); return; }
  const mid = job.g[Math.floor((job.g.length - 1) / 2)];
  thumbs.set(job.k, hall3d.snapshot(mid, 240, 150));
  qsa(`.thumb[data-k="${job.k}"]`).forEach(el => (el.innerHTML = `<img src="${thumbs.get(job.k)}" alt="">`));
  setTimeout(nextThumb, 120);
}

// ---------- view bar (in the 3D stage, like the video) ----------
function renderViewBar() {
  const g = st.group; if (!g) return;
  const mid = g[Math.floor((g.length - 1) / 2)], s = seatStats(L, mid);
  const isSel = g.every(x => selected.has(x.id));
  qs('#viewBar').innerHTML = `
    <div class="vb-nums"><div><small>${t('row')}</small><b>${mid.row}</b></div><div><small>${g.length > 1 ? T3('ადგილები', 'Seats', 'Места') : t('seat')}</small><b>${g.length > 1 ? `${g[0].num}–${g[g.length - 1].num}` : mid.num}</b></div></div>
    <div class="vb-desc"><b>${s.toScreen.toFixed(1)} ${t('toScreen')}, ${s.fromCenter.toFixed(1)} ${t('fromCenter')}</b><span>${mid.type === 'vip' ? t('descVip') : t('descStd')}</span>
      <div class="score">${t('viewScore')}: <i>${[1, 2, 3, 4, 5].map(k => `<em class="${k <= s.score ? 'f' : ''}"></em>`).join('')}</i> ${t(s.kind)}</div></div>
    <div class="vb-actions"><button class="vb-btn" id="vbCmp">${t('compare')}</button><button class="vb-btn" id="vbOther">${t('otherSeats')}</button>
      <div class="vb-price"><small>${g.length > 1 ? `${g.length} × ${priceOf(mid)} ₾` : (mid.type === 'vip' ? 'VIP' : t('standard'))}</small><b>${groupPrice(g)} ₾</b></div>
      <button class="vb-buy ${isSel ? 'added' : ''}" id="vbBuy"><span class="lg">${isSel ? '✓ ' + t('cont') : (g.length > 1 ? T3('აირჩიე ეს ადგილები', 'Pick these seats', 'Выбрать эти места') : t('addSeat'))}</span><span class="sh">${isSel ? '✓ ' + t('cont') : T3('არჩევა', 'Pick', 'Выбрать')}</span></button></div>`;
  qs('#vbBuy').onclick = pickGroup;
  updateNudge();
  qs('#vbOther').onclick = () => go('seat', L.zoneBy(mid.zone));
  qs('#vbCmp').onclick = openCompare;
}

// Move the current seat group one seat left/right or one row closer/further, skipping taken seats.
let nudgeLock = 0;
function nudge(dir) {
  if (!st.group || performance.now() < nudgeLock) return;
  const cand = nudgeTarget(dir);
  if (!cand) { toast(T3('ამ მიმართულებით თავისუფალი ადგილი აღარ არის', 'No free seats that way', 'В эту сторону свободных мест нет')); return; }
  nudgeLock = performance.now() + 900;
  go('view', cand);
}
// grey out arrows that can't move anywhere
function updateNudge() { qsa('#nudge [data-nd]').forEach(b => { b.disabled = !st.group || !nudgeTarget(b.dataset.nd); }); }
function nudgeTarget(dir) {
  const g = st.group;
  const n = g.length, row = L.rows[g[0].row - 1];
  let cand = null;
  if (dir === 'l' || dir === 'r') {
    const step = dir === 'l' ? -1 : 1;
    for (let s = g[0].num - 1 + step; s >= 0 && s + n <= row.n; s += step) { const c = row.seats.slice(s, s + n); if (!c.some(x => x.sold)) { cand = c; break; } }
  } else {
    const mx = g.reduce((a, s) => a + s.x, 0) / n, step = dir === 'u' ? -1 : 1;
    for (let ri = row.index + step; ri >= 0 && ri < L.rows.length && !cand; ri += step) {
      const r = L.rows[ri]; let best = null;
      for (let s = 0; s + n <= r.n; s++) { const c = r.seats.slice(s, s + n); if (c.some(x => x.sold)) continue; const off = Math.abs(c.reduce((a, x) => a + x.x, 0) / n - mx); if (!best || off < best.off) best = { c, off }; }
      if (best && best.off < 3.5) cand = best.c;
    }
  }
  return cand;
}

function pickGroup() {
  const g = st.group;
  if (!g.every(x => selected.has(x.id))) {
    selected.clear();
    g.forEach(s => selected.set(s.id, s));
    hall3d && hall3d.setSelected([...selected.keys()]);
    renderMap();
    toast('✓ ' + groupLabel(g));
  }
  go('checkout'); showSide();
}

// ---------- 2D map ----------
function renderMap() {
  const rows = L.rows.map(r => `<div class="m-row"><span class="rl">${r.label}</span>${r.seats.map(s => {
    const z = L.zoneBy(s.zone);
    return `<button class="m-seat ${s.type === 'vip' ? 'vip' : ''} ${s.sold ? 'sold' : ''} ${selected.has(s.id) ? 'sel' : ''}" style="--zc:${z.color}" data-id="${s.id}" data-z="${s.zone}" ${s.sold ? 'aria-disabled="true"' : ''} aria-label="${t('row')} ${s.row}, ${t('seat')} ${s.num}${s.sold ? ' — ' + t('sold') : ''}">${s.num}</button>`;
  }).join('')}<span class="rl">${r.label}</span></div>`).join('');
  qs('#map2d').innerHTML = `<div class="map2d-inner">${rows}</div><div class="map-screen"><i></i>${t('screen')}</div>
    <div class="legend2">${L.zones.map(z => `<span><i style="background:transparent;border:2px solid ${z.color}"></i>${esc(zname(z))}</span>`).join('')}<span><i style="background:var(--orange)"></i>${t('selected')}</span><span><i style="background:#4a4a50"></i>${t('sold')}</span></div>`;
  qsa('#map2d .m-seat').forEach(b => b.onclick = () => toggle(L.seats.find(s => s.id === b.dataset.id)));
  renderMapFocus();
}
function renderMapFocus() {
  const zid = st.step === 'seat' && st.zone ? st.zone.id : null;
  qsa('#map2d .m-seat').forEach(b => b.classList.toggle('dim', !!zid && b.dataset.z !== zid));
}
function toggle(s) {
  if (!s) return;
  if (s.sold) { toast(t('seatTaken')); return; }
  if (selected.has(s.id)) selected.delete(s.id);
  else { if (selected.size >= MAX) { toast(t('maxSeats')); return; } selected.set(s.id, s); }
  hall3d && hall3d.setSelected([...selected.keys()]);
  const b = qs(`#map2d [data-id="${s.id}"]`); b && b.classList.toggle('sel', selected.has(s.id));
  renderSteps();
  if (st.step === 'checkout') renderOrder(); else updateMco();
  remember(false);
}

// ---------- order (checkout step) ----------
function total() { let sum = 0; selected.forEach(s => (sum += priceOf(s))); return sum * (1 - discount); }
function updateMco() {
  qs('#mcoN').textContent = t('tickets', selected.size);
  qs('#mcoT').textContent = total().toFixed(2) + ' ₾';
  qs('#mcoBtn').disabled = !selected.size;
  // the phone checkout bar only appears once seats are picked, and not on the checkout step itself
  const show = selected.size > 0 && st.step !== 'checkout';
  qs('#mco').classList.toggle('show', show);
  document.body.classList.toggle('has-mco', show);
}
qs('#mcoBtn').onclick = () => { go('checkout'); showSide(); };
function renderOrder() {
  const n = selected.size;
  const list = [...selected.values()].sort((a, b) => a.row - b.row || a.num - b.num);
  qs('#side').innerHTML = `<button class="side-back" data-back>${svg.back}${T3('ადგილების შეცვლა', 'Change seats', 'Изменить места')}</button>
    <h3 class="side-title">${t('orderDetails')}</h3>
    <div class="o-movie"><img src="${poster(movie.poster)}" alt=""><div><h3>${esc(title(movie))}</h3>
      <p>${esc(cname(cinema))} <i class="hall-no">${hall.toUpperCase()}</i></p><p>${dateTxt} | ${time}</p><p>${tagHtml}</p></div></div>
    <div class="o-seats"><h4>${t('selectedSeats', n)}</h4>
      ${n ? `<div class="o-list">${list.map(s => `<div class="o-item"><span class="sw ${s.type}">${s.num}</span><div><b>${t('row')} ${s.row}, ${t('seat')} ${s.num}</b><small>${esc(zname(L.zoneBy(s.zone)))} · ${s.type === 'vip' ? 'VIP' : t('standard')}</small></div>
        <span class="pr">${priceOf(s)} ₾</span>${hall3d ? `<button class="eye" data-eye="${s.id}" aria-label="${t('yourView')}">${svg.eye}</button>` : ''}<button class="rm" data-rm="${s.id}" aria-label="${t('removeSeat')}">${svg.trash}</button></div>`).join('')}</div>` : `<p class="none">${t('noSeats')}</p>`}</div>
    ${discount
      ? `<div class="promo on"><span>✓ ${PROMO} · −10%</span><button id="promoRm">${T3('მოხსნა', 'Remove', 'Убрать')}</button></div>`
      : `<form class="promo" id="promoForm" novalidate><input id="promo" type="text" placeholder="${t('promo')}" aria-label="${t('promo')}" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" maxlength="20"><button id="promoBtn" type="submit">${t('apply')}</button></form><p class="promo-err" id="promoErr" role="alert"></p>`}
    <div class="o-total"><span>${t('total')}</span><b>${total().toFixed(2)} ₾</b></div>
    <button class="o-buy" id="buyBtn" ${n ? '' : 'disabled'}>${t('buyGuest')}</button>
    <button class="o-acc" id="accBtn">${t('haveAccount')}</button>
    <a class="o-back" href="movie.html?m=${movie.slug}">${t('back')}</a>`;
  qs('[data-back]').onclick = () => { go('zone'); showStage(); };
  qsa('[data-rm]').forEach(b => b.onclick = () => toggle(selected.get(b.dataset.rm)));
  qsa('[data-eye]').forEach(b => b.onclick = () => { const s = selected.get(b.dataset.eye); const g = list.filter(x => x.row === s.row); go('view', g.length > 1 && g.every((x, i) => i === 0 || x.num === g[i - 1].num + 1) ? g : [s]); showStage(); });
  const pf = qs('#promoForm');
  if (pf) {
    const inp = qs('#promo'), err = qs('#promoErr');
    inp.oninput = () => { err.textContent = ''; inp.removeAttribute('aria-invalid'); };
    pf.onsubmit = e => {
      e.preventDefault();
      const v = inp.value.trim().toUpperCase();
      const fail = msg => { err.textContent = msg; inp.setAttribute('aria-invalid', 'true'); inp.focus(); };
      if (!v) return fail(T3('ჯერ ჩაწერე პრომოკოდი', 'Type a promo code first', 'Сначала введите промокод'));
      if (v !== PROMO) return fail(T3('ეს კოდი არ მუშაობს — შეამოწმე და სცადე ხელახლა', "This code doesn't work — check it and try again", 'Этот код не работает — проверьте и попробуйте снова'));
      discount = 0.1; toast(T3('ფასდაკლება გააქტიურდა: −10%', 'Promo applied: −10%', 'Промокод применён: −10%')); renderOrder(); remember(false);
    };
  } else qs('#promoRm').onclick = () => { discount = 0; renderOrder(); remember(false); };
  qs('#buyBtn').onclick = openTicket;
  qs('#accBtn').onclick = () => toast(t('unavailable'));
  updateMco();
}

// ---------- compare ----------
function cmpCard(g, other) {
  if (!g) return `<div class="cmp-card"><div class="ph">${T3('ნახე კიდევ ერთი ადგილის ხედი და აქ შეადარებ', 'Look at one more seat view to compare it here', 'Посмотрите вид ещё с одного места — и сравните здесь')}</div></div>`;
  const mid = g[Math.floor((g.length - 1) / 2)], s = seatStats(L, mid);
  const om = other && other[Math.floor((other.length - 1) / 2)], so = om ? seatStats(L, om) : null;
  const win = (a, b, lower) => (so != null && (lower ? a < b : a > b) ? 'win' : '');
  return `<div class="cmp-card"><img src="${hall3d.snapshot(mid)}" alt=""><div class="bd"><b>${groupLabel(g)}</b><p>${esc(zname(L.zoneBy(mid.zone)))} · ${t(s.kind)}</p>
    <div class="row"><span>${T3('ეკრანამდე', 'To screen', 'До экрана')}</span><b>${s.toScreen.toFixed(1)} m</b></div>
    <div class="row"><span>${t('viewScore')}</span><b class="${win(s.q, so && so.q)}">${s.score}/5</b></div>
    <div class="row"><span>${t('price')}</span><b class="${win(groupPrice(g), other && groupPrice(other), true)}">${groupPrice(g)} ₾</b></div></div></div>`;
}
function openCompare() {
  const other = st.prevGroup && gkey(st.prevGroup) !== gkey(st.group) ? st.prevGroup : null;
  qs('#cmpBody').innerHTML = `<h3>${t('compareTitle')}</h3><div class="cmp-grid">${cmpCard(st.group, other)}${cmpCard(other, st.group)}</div>
    ${other ? `<div class="cmp-act"><button class="btn btn-line" data-pick="0">${T3('ავირჩევ მარცხენას', 'Take the left one', 'Беру левое')}</button><button class="btn btn-line" data-pick="1">${T3('ავირჩევ მარჯვენას', 'Take the right one', 'Беру правое')}</button></div>` : ''}`;
  qsa('[data-pick]').forEach(b => b.onclick = () => { qs('#cmpModal').classList.remove('open'); if (b.dataset.pick === '1') go('view', other); pickGroup(); });
  qs('#cmpModal').classList.add('open');
}

// ---------- ticket (demo) ----------
function qr(canvas, seed) {
  const n = 25, g = canvas.getContext('2d'), sz = canvas.width / n, r = rng(seed);
  g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.fillStyle = '#111';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (r() > 0.52) g.fillRect(x * sz, y * sz, sz, sz);
  for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) { g.fillStyle = '#fff'; g.fillRect((fx - 1) * sz, (fy - 1) * sz, 9 * sz, 9 * sz); g.fillStyle = '#111'; g.fillRect(fx * sz, fy * sz, 7 * sz, 7 * sz); g.fillStyle = '#fff'; g.fillRect((fx + 1) * sz, (fy + 1) * sz, 5 * sz, 5 * sz); g.fillStyle = '#111'; g.fillRect((fx + 2) * sz, (fy + 2) * sz, 3 * sz, 3 * sz); }
}
function openTicket() {
  if (qs('#tkModal').classList.contains('open') || !selected.size) return; // double taps on Pay
  const list = [...selected.values()].sort((a, b) => a.row - b.row || a.num - b.num);
  const code = 'LM-' + Math.floor(100000 + Math.random() * 899999);
  qs('#tkBody').innerHTML = `<div class="ticket-wrap"><h3>${t('demoTitle')}</h3><p>${t('demoText')}</p>
    <div class="ticket"><div class="tk-main"><img src="${poster(movie.poster)}" alt=""><div><div class="tk-logo">${MARK()}${BRAND}</div><h4>${esc(title(movie))}</h4>
      <div class="tk-grid"><div><small>${T3('კინოთეატრი', 'Cinema', 'Кинотеатр')}</small><b>${esc(shortCinema)}</b></div><div><small>${t('hall')}</small><b>${hall.toUpperCase()}${special ? ' · ' + special : ''}</b></div><div><small>${dateTxt}</small><b>${time}</b></div>
      <div style="grid-column:1/-1"><small>${t('seatsWord')}</small><b>${list.map(s => `${t('row')} ${s.row} · ${s.num}`).join(', ')}</b></div>
      <div><small>${t('total')}</small><b>${total().toFixed(2)} ₾</b></div><div><small>${dim} · ${audioLbl(audio)}</small><b>${t('tickets', list.length)}</b></div></div></div></div>
      <div class="tk-stub"><canvas width="200" height="200" id="qr"></canvas><small>${code}</small></div></div>
    <button class="btn btn-pink" id="tkDone">${t('done')}</button></div>`;
  qr(qs('#qr'), code);
  qs('#tkModal').classList.add('open');
  // closing the ticket any way (button, ✕, outside tap, Esc, Back) finishes the demo purchase once
  let finished = false;
  const finish = () => {
    if (finished) return; finished = true;
    qs('#tkModal').classList.remove('open');
    list.forEach(s => { s.sold = true; selected.delete(s.id); });
    if (hall3d) { hall3d.setSelected([]); hall3d.refreshAll(); }
    discount = 0; st.group = null; st.prevGroup = null;
    renderMap(); go('zone'); toast('✓ ' + t('demoTitle'));
    try { sessionStorage.removeItem(SAVE_KEY); } catch (e) {}
  };
  qs('#tkDone').onclick = finish;
  const mo = new MutationObserver(() => { if (!qs('#tkModal').classList.contains('open')) { mo.disconnect(); finish(); } });
  mo.observe(qs('#tkModal'), { attributes: true, attributeFilter: ['class'] });
}
qsa('.modal').forEach(m => { m.onclick = e => { if (e.target === m || e.target.closest('.modal-x')) m.classList.remove('open'); }; });
addEventListener('keydown', e => { if (e.key === 'Escape') qsa('.modal.open').forEach(m => m.classList.remove('open')); });

// ---------- 3D / 2D toggle ----------
function setView(v) {
  view = v;
  qsa('#seg button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  qs('#stage').hidden = v !== '3d';
  qs('#map2d').hidden = v !== '2d';
  if (v === '2d') renderMap();
  else if (hall3d) go(st.step === 'view' && !st.group ? 'zone' : st.step);
}
qsa('#seg button').forEach(b => b.onclick = () => setView(b.dataset.v));

// coming back to this page (refresh, or Back from another page): continue where you left off
let resumed = false;
try { resumed = restore(JSON.parse(sessionStorage.getItem(SAVE_KEY) || 'null')) && (st.step !== 'zone' || selected.size > 0); } catch (e) {}
renderSteps(); renderSide(); renderMap();
remember(false);
if (resumed) setTimeout(() => toast(T3('გავაგრძელეთ იქიდან, სადაც გაჩერდი', 'Picked up where you left off', 'Продолжаем с того места, где вы остановились')), 600);

// ---------- 3D ----------
const tip = qs('#tip'), stage = qs('#stage'), hint = qs('#hint');
const chips = qsa('.zchip');
chips.forEach(c => {
  c.onclick = () => { go('seat', L.zoneBy(c.dataset.z)); };
  c.onmouseenter = () => hall3d && hall3d.setHoverZone(c.dataset.z);
  c.onmouseleave = () => hall3d && hall3d.setHoverZone(null);
});
function setHint(txt, ms) { hint.textContent = txt; hint.style.opacity = txt ? 1 : 0; clearTimeout(setHint.t); if (ms) setHint.t = setTimeout(() => (hint.style.opacity = 0), ms); }

async function start3d() {
  const { Hall3D, webglOK } = await hallModule;
  if (!webglOK()) throw new Error('no webgl');
  try { await Promise.race([Promise.all([document.fonts.load('600 80px Fraunces'), document.fonts.load('800 84px "Noto Sans Georgian"'), document.fonts.load('800 60px Inter')]), new Promise(r => setTimeout(r, 1200))]); } catch (e) {}
  hall3d = new Hall3D(stage, {
    layout: L,
    screenImage: movie.header ? header(movie.header) : poster(movie.poster),
    signText: hallName,
    exitText: t('exitSign'),
    onHover(s, x, y) {
      qsa('.z-item').forEach(b => b.classList.toggle('hl', !!s && b.dataset.z === s.zone));
      if (!s) { tip.classList.remove('show'); return; }
      const r = stage.getBoundingClientRect();
      const z = L.zoneBy(s.zone);
      tip.style.left = x - r.left + 'px'; tip.style.top = y - r.top + 'px';
      tip.innerHTML = `<b>${t('row')} ${s.row}, ${t('seat')} ${s.num}</b><small><span style="color:${z.color}">●</span> ${esc(zname(z))} · ${s.sold ? `<span class="soldc">${t('sold')}</span>` : `${priceOf(s)} ₾ · ${t('yourView')} →`}</small>`;
      tip.classList.add('show');
    },
    onPick(s) {
      tip.classList.remove('show');
      if (s.sold) { toast(t('seatTaken')); return; }
      let g = groupAround(L, s, st.n);
      if (!g) { g = [s]; if (st.n > 1) toast(T3(`აქ ${st.n} ადგილი ერთად არ არის — ნაჩვენებია ერთი`, `No ${st.n} seats together here — showing one`, `Здесь нет ${st.n} мест рядом — показываем одно`)); }
      go('view', g);
    },
    onMode(m, tag) {
      const seatish = m === 'toSeat' || m === 'seat';
      qs('#zoom').style.opacity = seatish ? 0 : 1;
      qs('#vbBack').classList.toggle('show', seatish || (m !== 'intro' && st.step === 'seat'));
      qs('#vbBack span').textContent = seatish ? (st.zone ? zname(st.zone) : t('allSeats')) : T3('ყველა ზონა', 'All zones', 'Все зоны');
      qs('#viewBar').classList.toggle('show', seatish);
      qs('#nudge').classList.toggle('show', m === 'seat');
      stage.classList.toggle('seated', seatish);
      if (m === 'seat') setHint('↔ ' + t('dragHint'), 2600);
      if (m === 'overview' && tag === 'map' && st.step === 'zone') setHint('👆 ' + T3('აირჩიე ზონა ან პირდაპირ ადგილი', 'Pick a zone or tap a seat', 'Выберите зону или нажмите на место'), 4000);
      if (m === 'overview' && tag && tag !== 'map') setHint('👆 ' + T3('მოციმციმე ადგილები — საუკეთესო არჩევანი', 'Glowing seats are the best picks', 'Светящиеся места — лучший выбор'), 3500);
      if (m === 'toOverview' || m === 'toSeat') setHint('');
    },
    onFrame() {
      const showChips = st.step === 'zone' && (hall3d.mode === 'overview' || (hall3d.mode === 'tween' && hall3d.tween.to.baseYaw === undefined));
      if (!showChips) { chips.forEach(c => c.classList.remove('show')); return; }
      // project each zone label, then push overlapping labels apart (nearest-first)
      const placed = [], W = stage.clientWidth;
      L.zones.map((z, i) => ({ c: chips[i], p: hall3d.project(z.cx, z.cy + 1.5, z.cz), w: chips[i].offsetWidth || 120, h: (chips[i].offsetHeight || 30) + 6 }))
        .sort((a, b) => b.p.y - a.p.y)
        .forEach(o => {
          // keep every label fully on screen first (narrow phones), then push overlapping ones apart
          const x = Math.min(Math.max(o.p.x, o.w / 2 + 6), W - o.w / 2 - 6);
          let y = o.p.y;
          for (let k = 0; k < 8; k++) {
            const hit = placed.find(q => Math.abs(q.x - x) < (q.w + o.w) / 2 + 4 && Math.abs(q.y - y) < o.h);
            if (!hit) break;
            y = hit.y - o.h;
          }
          placed.push({ x, y, w: o.w });
          o.c.classList.toggle('show', o.p.vis && y > o.h + 4);
          o.c.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        });
    },
  });
  window.__hall = hall3d; // handy for debugging / automated checks
  await hall3d.init();
  hall3d.setSelected([...selected.keys()]);
  qs('#loading').classList.add('gone');
  // bring the whole 3D app into view for the intro (desktop: stage fits the screen exactly)
  if (scrollY < 40) { const a = qs('#app').getBoundingClientRect(); if (a.bottom > innerHeight + 4) scrollTo({ top: scrollY + a.top - (innerWidth <= 900 ? 62 : 72) - 10, behavior: 'smooth' }); }
  qs('#skip').onclick = () => hall3d.skipIntro();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) hall3d.skipIntro();
  // first visit: the full walk-in; afterwards a short fly-in. A tap anywhere on the hall skips it.
  const seen = sessionStorage.getItem('lumiere-intro'); sessionStorage.setItem('lumiere-intro', '1');
  const skipTap = () => hall3d.mode === 'intro' && hall3d.skipIntro();
  stage.addEventListener('pointerdown', skipTap);
  await hall3d.playIntro(k => { qs('#introBar').style.width = (k * 100).toFixed(1) + '%'; }, !!seen);
  stage.removeEventListener('pointerdown', skipTap);
  qs('#intro').classList.add('gone');
  ready = true;
  if (st.step === 'zone') setHint('👆 ' + T3('აირჩიე ზონა ან პირდაპირ ადგილი', 'Pick a zone or tap a seat', 'Выберите зону или нажмите на место'), 5000);
  else go(st.step);
  qsa('#zoom button').forEach(b => b.onclick = () => hall3d.zoom(+b.dataset.z));
  qsa('#nudge button').forEach(b => b.onclick = () => nudge(b.dataset.nd));
  addEventListener('keydown', e => {
    if (st.step !== 'view' || view !== '3d' || /input|textarea/i.test(document.activeElement.tagName) || qs('.modal.open')) return;
    const k = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }[e.key];
    if (k) { e.preventDefault(); nudge(k); }
  });
  qs('#vbBack').onclick = () => { if (st.step === 'view') go('seat', st.zone); else go('zone'); };
}
start3d().catch(err => {
  console.warn('3D unavailable, falling back to 2D map', err);
  qs('#seg').style.display = 'none';
  setView('2d');
});
