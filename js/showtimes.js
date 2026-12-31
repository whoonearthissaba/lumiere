import { CINEMAS, sessionsFor, bookingUrl, cinemaBy, nextDays, weekday, monthName, monthShort } from './data.js';
import { t, cname, addr, esc, ICON, lang, audioLbl } from './ui.js';

const mon3 = d => monthShort(d.getMonth(), lang);

export function dateStrip(days, activeIdx) {
  return days.map((d, i) => `<button class="date-btn ${i === activeIdx ? 'on' : ''}" data-i="${i}" aria-pressed="${i === activeIdx}"><small>${i === 0 ? t('today') : i === 1 ? t('tomorrow') : weekday(d.getDay(), lang)}</small><b>${d.getDate()}</b><small>${mon3(d)}</small></button>`).join('');
}

export function dayTitle(d, idx, count) {
  const lbl = idx === 0 ? t('today') : idx === 1 ? t('tomorrow') : weekday(d.getDay(), lang);
  return `<div class="day-title"><b>${lbl}</b><span>${d.getDate()} ${monthName(d.getMonth(), lang)}${count != null ? ` · ${t('sessionsCount', count)}` : ''}</span></div>`;
}

export function filterSessions(list, { fmt = 'all', cinema = null } = {}) {
  return list.filter(s => (fmt === 'all' || (fmt === 'ENG' ? s.lang === 'ENG' : fmt === '3D' ? s.dim === '3D' : s.special === fmt)) && (!cinema || s.cinema === cinema));
}

export function cinemaGroups(list) {
  return CINEMAS.map(c => ({ c, ss: list.filter(s => s.cinema === c.code) })).filter(g => g.ss.length)
    .map(({ c, ss }) => `<div class="s-cinema"><h4>${ICON.pin}${esc(cname(c))} <small>· ${esc(addr(c))}</small></h4><div class="times">${ss.sort((a, b) => a.time.localeCompare(b.time)).map(s =>
      `<a class="time-btn" href="${bookingUrl(s)}" title="${t('pickSeat3d')}">${s.special ? `<span class="sp ${s.special}">${s.special}</span>` : ''}<b>${s.time}</b><small>${s.dim} · ${audioLbl(s.lang)} <i>${s.price} ₾</i></small></a>`).join('')}</div></div>`).join('');
}

export { sessionsFor, nextDays, cinemaBy };
