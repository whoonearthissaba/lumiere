// Turns a hall template into real-world seat positions (meters).
// Screen sits at z = 0 facing +z. Rows go back along +z and step up (stadium seating).
// Seat 1 is on the left when facing the screen (= -x).
import { rng } from './data.js';

const SPEC = {
  std: { w: 0.6, depth: 1.05 },
  vip: { w: 0.95, depth: 1.6 },
};
const CURVE_EDGE = { standard: 0.28, IMAX: 0.7, ScreenX: 0.25, VIP: 0 };

// Stadium seating: every row is raised enough that a seated eye (1.2 m) clears the heads in front.
export const EYE_H = 1.2;
export function buildLayout(tpl) {
  const rise = tpl.kind === 'IMAX' ? 0.5 : 0.44;
  const rowsW = tpl.rows.map(r => r.n * SPEC[r.type].w);
  const maxW = Math.max(...rowsW);
  const aisle = 1.3;
  const hallW = Math.max(maxW + aisle * 2 + 0.4, tpl.screenW + 3);
  const halfW = hallW / 2;
  const screenAspect = tpl.kind === 'IMAX' ? 1.9 : 2.39;
  const screenW = tpl.screenW, screenH = screenW / screenAspect;
  const screenY = tpl.kind === 'IMAX' ? 0.7 : 1.0; // bottom edge of screen
  const firstZ = Math.max(3.8, screenW * 0.45);
  const edge = tpl.curve ? (CURVE_EDGE[tpl.kind] ?? 0.25) : 0;
  const c = edge / Math.pow(maxW / 2, 2); // z offset = -c * x^2

  const rows = [];
  const seats = [];
  let z = firstZ, y = 0;
  tpl.rows.forEach((r, ri) => {
    const sp = SPEC[r.type];
    if (ri > 0) { z += (SPEC[tpl.rows[ri - 1].type].depth + sp.depth) / 2; y += r.type === 'vip' ? Math.max(0.7, rise) : rise; }
    const row = { index: ri, label: ri + 1, type: r.type, n: r.n, z, y, depth: sp.depth, seatW: sp.w, seats: [] };
    for (let i = 0; i < r.n; i++) {
      const x = (i - (r.n - 1) / 2) * sp.w;
      const seat = {
        id: `R${ri + 1}-S${i + 1}`, row: ri + 1, num: i + 1, type: r.type,
        x, y, z: z - c * x * x, yaw: Math.atan(2 * c * x), idx: seats.length, sold: false,
      };
      row.seats.push(seat); seats.push(seat);
    }
    rows.push(row);
  });
  const last = rows[rows.length - 1];
  const topY = last.y + rise;          // cross-aisle floor behind the last row
  const backZ = last.z + last.depth / 2 + 1.7;
  const ceilY = Math.max(screenY + screenH + 1.6, topY + 4.2);
  return { tpl, rows, seats, rise, hallW, halfW, aisle, maxW, curveC: c, screenW, screenH, screenY, screenAspect, firstZ, topY, backZ, ceilY };
}

// Seeded "sold" seats: clusters of friends, center seats sell first.
export function markSold(layout, key) {
  const r = rng(key);
  const target = 0.28 + r() * 0.3;
  const total = layout.seats.length;
  let sold = 0, guard = 0;
  while (sold / total < target && guard++ < 4000) {
    const row = layout.rows[Math.floor(r() * layout.rows.length)];
    // bias toward the middle of the row and the back two thirds of the hall
    const center = (row.n - 1) / 2 + (r() - 0.5) * row.n * 0.9;
    const start = Math.max(0, Math.min(row.n - 1, Math.round(center)));
    const rowBias = row.index / layout.rows.length;
    if (r() > 0.45 + rowBias * 0.6) continue;
    const size = 1 + Math.floor(r() * 4);
    for (let k = 0; k < size && start + k < row.n; k++) {
      const s = row.seats[start + k];
      if (!s.sold) { s.sold = true; sold++; }
    }
  }
}

// ---------- zones (like arena sections) ----------
export const ZONE_DEFS = {
  center: { color: '#ff3d5a', ka: 'ცენტრი', en: 'Center', ru: 'Центр', dru: 'Золотая середина — идеальная картинка и звук прямо по центру.', dka: 'საუკეთესო ხედი და ხმა — ეკრანის ზუსტად შუაში.', den: 'The sweet spot — perfect picture and sound, right in the middle.' },
  front: { color: '#ff8a3d', ka: 'წინა რიგები', en: 'Front rows', ru: 'Первые ряды', dru: 'Близко к экрану — полное погружение, смотреть чуть вверх.', dka: 'ახლოს ეკრანთან — სრული ჩაძირვის ეფექტი.', den: 'Close to the screen — full immersion, look up a little.' },
  left: { color: '#a78bfa', ka: 'მარცხენა მხარე', en: 'Left side', ru: 'Левая сторона', dru: 'Спокойные боковые места рядом с проходом.', dka: 'მშვიდი გვერდითი ადგილები, ადვილი გასასვლელით.', den: 'Calm side seats with easy aisle access.' },
  right: { color: '#a78bfa', ka: 'მარჯვენა მხარე', en: 'Right side', ru: 'Правая сторона', dru: 'Спокойные боковые места рядом с проходом.', dka: 'მშვიდი გვერდითი ადგილები, ადვილი გასასვლელით.', den: 'Calm side seats with easy aisle access.' },
  back: { color: '#4f9dff', ka: 'უკანა რიგები', en: 'Back rows', ru: 'Задние ряды', dru: 'Весь экран как на ладони, и никто не сидит сзади.', dka: 'მთელი ეკრანი ერთი შეხედვით, არავინ გიშლის.', den: 'See the whole screen at once, nobody behind you.' },
  vip: { color: '#2dd4bf', ka: 'VIP ლოჟა', en: 'VIP lounge', ru: 'VIP-ложа', dru: 'Кожаные реклайнеры, много места и максимум комфорта.', dka: 'ტყავის რეკლაინერები, ფართო სივრცე და საუკეთესო კომფორტი.', den: 'Leather recliners, extra legroom, top comfort.' },
};

export function assignZones(L) {
  const std = L.rows.filter(r => r.type === 'std');
  const n = std.length;
  const nFront = n >= 4 ? Math.ceil(n * 0.3) : n >= 2 ? 1 : 0;
  const nBack = n >= 5 ? Math.max(1, Math.floor(n * 0.22)) : 0;
  const sideX = L.maxW * 0.27;
  std.forEach((row, i) => {
    for (const s of row.seats) {
      if (i < nFront) s.zone = 'front';
      else if (i >= n - nBack) s.zone = 'back';
      else s.zone = Math.abs(s.x) <= sideX ? 'center' : s.x < 0 ? 'left' : 'right';
    }
  });
  L.rows.filter(r => r.type === 'vip').forEach(r => r.seats.forEach(s => (s.zone = 'vip')));
  const order = ['center', 'front', 'left', 'right', 'back', 'vip'];
  L.zones = order.map(id => {
    const seats = L.seats.filter(s => s.zone === id);
    if (!seats.length) return null;
    const xs = seats.map(s => s.x), zs = seats.map(s => s.z), ys = seats.map(s => s.y);
    const rows = [...new Set(seats.map(s => s.row))].sort((a, b) => a - b);
    return { id, ...ZONE_DEFS[id], seats, rows, cx: (Math.min(...xs) + Math.max(...xs)) / 2, cz: (Math.min(...zs) + Math.max(...zs)) / 2, cy: ys.reduce((a, b) => a + b, 0) / ys.length,
      w: Math.max(...xs) - Math.min(...xs) + 1, d: Math.max(...zs) - Math.min(...zs) + 1.2 };
  }).filter(Boolean);
  L.zoneBy = id => L.zones.find(z => z.id === id);
  return L.zones;
}

// N free seats side by side. Best groups first, at most one per row.
export function recommend(L, n, zoneId = null, limit = 5) {
  const out = [];
  for (const row of L.rows) {
    let best = null;
    for (let i = 0; i + n <= row.n; i++) {
      const g = row.seats.slice(i, i + n);
      if (g.some(s => s.sold)) continue;
      const mid = g[Math.floor((n - 1) / 2)];
      if (zoneId && mid.zone !== zoneId) continue;
      const q = g.reduce((a, s) => a + seatStats(L, s).q, 0) / n;
      if (!best || q > best.q) best = { seats: g, q, row: row.label };
    }
    if (best) out.push(best);
  }
  return out.sort((a, b) => b.q - a.q).slice(0, limit);
}

// The group of n free seats in s's row that contains s, as centered on s as possible.
export function groupAround(L, s, n) {
  const row = L.rows[s.row - 1];
  const i0 = s.num - 1;
  let best = null;
  for (let start = Math.max(0, i0 - n + 1); start <= Math.min(i0, row.n - n); start++) {
    const g = row.seats.slice(start, start + n);
    if (g.some(x => x.sold)) continue;
    const off = Math.abs(start + (n - 1) / 2 - i0);
    if (!best || off < best.off) best = { g, off };
  }
  return best ? best.g : null;
}

// Distance to screen center and a 1–5 view score.
export function seatStats(layout, s) {
  const sc = { x: 0, y: layout.screenY + layout.screenH * 0.5, z: 0 };
  const eyeY = s.y + EYE_H;
  const dist = Math.hypot(s.x - sc.x, eyeY - sc.y, s.z - sc.z);
  const ratio = s.z / layout.screenW; // ideal ~0.9 – 1.5
  const angle = Math.abs(Math.atan2(s.x, s.z)); // horizontal off-axis
  const q = 5 - Math.abs(ratio - 1.15) * 3.2 - angle * 4.5;
  let score = Math.max(1, Math.min(5, Math.round(q)));
  let kind = 'goodView';
  if (score >= 5) kind = 'bestView';
  else if (ratio < 0.55) kind = 'closeView';
  else if (angle > 0.3) kind = 'sideView';
  return { dist, toScreen: s.z, fromCenter: Math.abs(s.x), score, kind, q };
}
