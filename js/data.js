// LUMIÈRE — data layer (films, cinemas, halls, sessions, strings in ka / en / ru)
// Everything here is fictional: a showcase brand with made-up films and original art.

export const LANGS = ['ka', 'en', 'ru'];

export const MOVIES = [
  { slug: 'neon-rain', ka: 'ნეონის წვიმა', en: 'Neon Rain', ru: 'Неоновый дождь', rating: 'PG-13', dur: 138, price: 12, poster: 'neon-rain', header: 'neon-rain', formats: ['ScreenX', 'IMAX'], premiere: '17.12.2026',
    genres: { ka: 'მძაფრსიუჟეტიანი, თრილერი, სამეცნიერო ფანტასტიკა', en: 'Action, Thriller, Sci-Fi', ru: 'Боевик, триллер, фантастика' },
    about: { ka: 'ქალაქში, სადაც წვიმა არასდროს წყდება, ღამის კურიერი შემთხვევით პოულობს ჩანაწერს, რომელიც ყველა ნეონის აბრას ერთდროულად ჩააქრობს. გათენებამდე მან უნდა გადაწყვიტოს — ვის გადასცეს ის.', en: 'In a city where the rain never stops, a night courier stumbles on a recording that could switch off every neon sign at once. Before dawn she has to decide who gets it.', ru: 'В городе, где дождь не прекращается никогда, ночной курьер случайно находит запись, способную разом погасить все неоновые вывески. До рассвета ей нужно решить, кому её отдать.' } },
  { slug: 'salt-moon', ka: 'მარილის მთვარე', en: 'The Salt Moon', ru: 'Соляная луна', rating: 'PG-13', dur: 151, price: 12, poster: 'salt-moon', header: 'salt-moon', formats: ['IMAX'],
    genres: { ka: 'სამეცნიერო ფანტასტიკა, სათავგადასავლო', en: 'Sci-Fi, Adventure', ru: 'Фантастика, приключения' },
    about: { ka: 'მარილის უდაბნოში, სადაც მთვარე ორჯერ უფრო დიდი ჩანს, ახალგაზრდა კარტოგრაფი ეძებს ქალაქს, რომელიც მხოლოდ სავსე მთვარის ღამეს ჩნდება.', en: 'On a salt desert where the moon looks twice as big, a young map-maker searches for a city that appears only on full-moon nights.', ru: 'В соляной пустыне, где луна кажется вдвое больше, юная картограф ищет город, который появляется только в полнолуние.' } },
  { slug: 'paper-crane', ka: 'ქაღალდის წერო', en: 'Paper Crane', ru: 'Бумажный журавль', rating: 'PG', dur: 96, price: 10, poster: 'paper-crane', header: 'paper-crane', formats: [],
    genres: { ka: 'ანიმაცია, საოჯახო', en: 'Animation, Family', ru: 'Анимация, семейный' },
    about: { ka: 'ქაღალდის პატარა წერო ცოცხლდება და ცდილობს, ქარიშხლამდე დაეწიოს თავის გუნდს. თბილი ისტორია მეგობრობასა და გამბედაობაზე.', en: 'A little paper crane comes to life and tries to catch up with its flock before the storm. A warm story about friendship and courage.', ru: 'Маленький бумажный журавль оживает и пытается догнать свою стаю до начала бури. Тёплая история о дружбе и смелости.' } },
  { slug: 'ninth-wave', ka: 'მეცხრე ტალღა', en: 'The Ninth Wave', ru: 'Девятый вал', rating: 'PG-13', dur: 124, price: 10, poster: 'ninth-wave', header: 'ninth-wave', formats: [],
    genres: { ka: 'დრამა, სათავგადასავლო', en: 'Drama, Adventure', ru: 'Драма, приключения' },
    about: { ka: 'მეთევზე და მისი ქალიშვილი ღია ზღვაში რჩებიან ყველაზე დიდი ქარიშხლის წინ. ერთი ღამე, ერთი ნავი და ერთი ტალღა, რომელიც ყველაფერს შეცვლის.', en: 'A fisherman and his daughter are caught at sea before the biggest storm in years. One night, one boat and one wave that changes everything.', ru: 'Рыбак и его дочь оказываются в открытом море перед самым сильным штормом за много лет. Одна ночь, одна лодка и одна волна, которая меняет всё.' } },
  { slug: 'velvet-heist', ka: 'ხავერდოვანი ძარცვა', en: 'The Velvet Heist', ru: 'Бархатное ограбление', rating: 'PG-13', dur: 112, price: 10, poster: 'velvet-heist', header: 'velvet-heist', formats: [],
    genres: { ka: 'კომედია, კრიმინალური', en: 'Comedy, Crime', ru: 'Комедия, криминал' },
    about: { ka: 'პენსიაზე გასული ოთხი მძარცველი ბოლოჯერ იკრიბება, რათა ოპერის პრემიერაზე ყველაზე ცნობილი ბრილიანტი „ისესხონ“. გეგმა სრულყოფილია — თითქმის.', en: 'Four retired thieves reunite one last time to "borrow" the most famous diamond in the world during an opera premiere. The plan is perfect — almost.', ru: 'Четверо грабителей на пенсии собираются в последний раз, чтобы «одолжить» самый известный бриллиант мира прямо на оперной премьере. План идеален — почти.' } },
  { slug: 'wolf-hour', ka: 'მგლის საათი', en: 'Wolf Hour', ru: 'Час волка', rating: 'R', dur: 109, price: 10, poster: 'wolf-hour', header: 'wolf-hour', formats: [],
    genres: { ka: 'თრილერი, საშინელება', en: 'Thriller, Horror', ru: 'Триллер, ужасы' },
    about: { ka: 'მთის სოფელში ყოველ ღამე სამ საათზე ტყიდან ერთი და იგივე ხმა ისმის. ახალი ექიმი გადაწყვეტს, გაარკვიოს, რას მალავენ მეზობლები.', en: 'In a mountain village, the same sound comes from the forest every night at three. The new doctor decides to find out what the neighbours are hiding.', ru: 'В горной деревне каждую ночь ровно в три из леса доносится один и тот же звук. Новый врач решает выяснить, что скрывают соседи.' } },
  { slug: 'snow-letters', ka: 'წერილები თოვლში', en: 'Letters in the Snow', ru: 'Письма в снегу', rating: 'PG', dur: 101, price: 10, poster: 'snow-letters', header: 'snow-letters', formats: [],
    genres: { ka: 'საოჯახო, ფენტეზი', en: 'Family, Fantasy', ru: 'Семейный, фэнтези' },
    about: { ka: 'ახალი წლის წინა ღამეს ცა წერილებით ივსება — ყველა წერილი, რომელიც არასდროს გაგზავნილა. ერთი გოგონა ცდილობს, თითოეული ადრესატამდე მიიტანოს.', en: "On New Year's Eve the sky fills with letters — every letter that was never sent. One girl tries to deliver each of them.", ru: 'В новогоднюю ночь небо наполняется письмами — всеми, что так и не были отправлены. Одна девочка пытается доставить каждое из них.' } },
  { slug: 'afterglow', ka: 'მზის ჩასვლის შემდეგ', en: 'Afterglow', ru: 'После заката', rating: 'PG-13', dur: 118, price: 10, poster: 'afterglow', header: 'afterglow', formats: [],
    genres: { ka: 'რომანტიკული, დრამა', en: 'Romance, Drama', ru: 'Мелодрама, драма' },
    about: { ka: 'ორი ადამიანი, რომლებიც ერთმანეთს ყოველ ზაფხულს ერთსა და იმავე გორაზე ხვდებიან, ბოლოს და ბოლოს ამბობენ იმას, რასაც ათი წელია ინახავენ.', en: "Two people who meet on the same hill every summer finally say what they've kept to themselves for ten years.", ru: 'Двое, которые каждое лето встречаются на одном и том же холме, наконец говорят то, что десять лет держали в себе.' } },
  { slug: 'echo-house', ka: 'ექოს სახლი', en: 'Echo House', ru: 'Дом эха', rating: 'R', dur: 99, price: 10, poster: 'echo-house', header: 'echo-house', formats: [],
    genres: { ka: 'საშინელება, მისტიკა', en: 'Horror, Mystery', ru: 'Ужасы, мистика' },
    about: { ka: 'ძველ სახლში ყოველი სიტყვა ექოდ ბრუნდება — მაგრამ არა ის, რაც თქვი. ოჯახი მალე ხვდება, რომ სახლი პასუხობს.', en: "In an old house every word comes back as an echo — just not the word you said. The family soon realises the house is answering.", ru: 'В старом доме каждое слово возвращается эхом — только не то, что ты сказал. Семья вскоре понимает: дом отвечает.' } },
  { slug: 'starfall', ka: 'ვარსკვლავცვენის გზა', en: 'Starfall Road', ru: 'Дорога звездопада', rating: 'PG', dur: 127, price: 10, poster: 'starfall', header: 'starfall', formats: [],
    genres: { ka: 'სათავგადასავლო, საოჯახო', en: 'Adventure, Family', ru: 'Приключения, семейный' },
    about: { ka: 'სამი მეგობარი ძველი მანქანით მიემგზავრება მთებში, რათა ვარსკვლავცვენა ყველაზე ბნელი ცის ქვეშ ნახოს. გზა უფრო გრძელი აღმოჩნდება, ვიდრე ეგონათ.', en: 'Three friends take an old car into the mountains to watch a meteor shower under the darkest sky. The road turns out longer than they thought.', ru: 'Трое друзей на старой машине едут в горы, чтобы увидеть звездопад под самым тёмным небом. Дорога оказывается длиннее, чем они думали.' } },
];

export const SOON = [
  { slug: 'golden-fleece', ka: 'ოქროს საწმისი', en: 'The Golden Fleece', ru: 'Золотое руно', rating: 'PG-13', dur: 146, poster: 'golden-fleece', inDays: 22 },
  { slug: 'clockmaker', ka: 'მესაათე', en: 'The Clockmaker', ru: 'Часовщик', rating: 'PG', dur: 104, poster: 'clockmaker', inDays: 8 },
  { slug: 'deep-blue', ka: 'ღრმა ლურჯი საათები', en: 'Deep Blue Hours', ru: 'Глубокие синие часы', rating: 'PG-13', dur: 121, poster: 'deep-blue', inDays: 8 },
  { slug: 'comet-season', ka: 'კომეტების სეზონი', en: 'Comet Season', ru: 'Сезон комет', rating: 'PG', dur: 98, poster: 'comet-season', inDays: null },
  { slug: 'iron-garden', ka: 'რკინის ბაღი', en: 'Iron Garden', ru: 'Железный сад', rating: 'PG-13', dur: 133, poster: 'iron-garden', inDays: 15 },
];

// Hall templates. rows are listed from the screen backwards (row 1 = closest to the screen).
// type: 'std' | 'vip'. width in seats. gap: extra empty seat slots (aisle) after these seat numbers.
export const HALL_TEMPLATES = {
  // intimate classic hall
  classic: { kind: 'standard', screenW: 11, curve: 0, rows: [
    { n: 10, type: 'std' }, { n: 12, type: 'std' }, { n: 12, type: 'std' }, { n: 12, type: 'std' }, { n: 12, type: 'std' }, { n: 13, type: 'vip' } ] },
  standard: { kind: 'standard', screenW: 13, curve: 0.04, rows: [
    { n: 12, type: 'std' }, { n: 14, type: 'std' }, { n: 14, type: 'std' }, { n: 16, type: 'std' }, { n: 16, type: 'std' }, { n: 16, type: 'std' },
    { n: 16, type: 'std' }, { n: 16, type: 'std' }, { n: 12, type: 'vip' } ] },
  imax: { kind: 'IMAX', screenW: 22, curve: 0.08, rows: [
    { n: 18, type: 'std' }, { n: 20, type: 'std' }, { n: 22, type: 'std' }, { n: 22, type: 'std' }, { n: 24, type: 'std' }, { n: 24, type: 'std' },
    { n: 24, type: 'std' }, { n: 24, type: 'std' }, { n: 24, type: 'std' }, { n: 24, type: 'std' }, { n: 24, type: 'std' }, { n: 22, type: 'std' },
    { n: 16, type: 'vip' }, { n: 16, type: 'vip' } ] },
  screenx: { kind: 'ScreenX', screenW: 15, curve: 0.03, sideScreens: true, rows: [
    { n: 14, type: 'std' }, { n: 16, type: 'std' }, { n: 18, type: 'std' }, { n: 18, type: 'std' }, { n: 18, type: 'std' }, { n: 18, type: 'std' },
    { n: 18, type: 'std' }, { n: 18, type: 'std' }, { n: 18, type: 'std' }, { n: 14, type: 'vip' } ] },
  vip: { kind: 'VIP', screenW: 10, curve: 0, rows: [
    { n: 8, type: 'vip' }, { n: 8, type: 'vip' }, { n: 10, type: 'vip' }, { n: 10, type: 'vip' }, { n: 10, type: 'vip' } ] },
};

// Fictional LUMIÈRE theatres (a showcase brand, not a real chain)
export const CINEMAS = [
  { code: 'lmv', ka: 'ლუმიერი ვაკე', en: 'Lumière Vake', ru: 'Люмьер Ваке', addr: { ka: 'ჭავჭავაძის გამზ. 41', en: '41 Chavchavadze Ave', ru: 'пр. Чавчавадзе, 41' }, city: { ka: 'თბილისი', en: 'Tbilisi', ru: 'Тбилиси' }, price: 12, vip: 29,
    note: { ka: 'IMAX ლაზერი · 22 მ ეკრანი', en: 'IMAX with Laser · 22 m screen', ru: 'IMAX с лазером · экран 22 м' }, img: 'salt-moon',
    halls: { 1: 'imax', 2: 'standard', 3: 'classic', 4: 'standard', 5: 'classic' } },
  { code: 'lmr', ka: 'ლუმიერი რუსთაველი', en: 'Lumière Rustaveli', ru: 'Люмьер Руставели', addr: { ka: 'რუსთაველის გამზ. 9', en: '9 Rustaveli Ave', ru: 'пр. Руставели, 9' }, city: { ka: 'თბილისი', en: 'Tbilisi', ru: 'Тбилиси' }, price: 14, vip: 32,
    note: { ka: 'VIP ლოჟა · ტყავის რეკლაინერები', en: 'VIP lounge · leather recliners', ru: 'VIP-ложа · кожаные реклайнеры' }, img: 'velvet-heist',
    halls: { 1: 'vip', 2: 'classic', 3: 'standard', 4: 'classic' } },
  { code: 'lms', ka: 'ლუმიერი საბურთალო', en: 'Lumière Saburtalo', ru: 'Люмьер Сабуртало', addr: { ka: 'ვაჟა-ფშაველას გამზ. 64', en: '64 Vazha-Pshavela Ave', ru: 'пр. Важа-Пшавела, 64' }, city: { ka: 'თბილისი', en: 'Tbilisi', ru: 'Тбилиси' }, price: 12, vip: 29,
    note: { ka: 'ScreenX · 270° პანორამა', en: 'ScreenX · 270° panorama', ru: 'ScreenX · панорама 270°' }, img: 'neon-rain',
    halls: { 1: 'standard', 2: 'classic', 3: 'standard', 4: 'classic', 5: 'standard', 6: 'classic', x: 'screenx' } },
  { code: 'lmo', ka: 'ლუმიერი ძველი თბილისი', en: 'Lumière Old Tbilisi', ru: 'Люмьер Старый Тбилиси', addr: { ka: 'ლესელიძის ქ. 18', en: '18 Leselidze St', ru: 'ул. Леселидзе, 18' }, city: { ka: 'თბილისი', en: 'Tbilisi', ru: 'Тбилиси' }, price: 12, vip: 32,
    note: { ka: 'ბუტიკ კინო · ღვინის ბარი', en: 'Boutique cinema · wine bar', ru: 'Бутик-кинотеатр · винный бар' }, img: 'afterglow',
    halls: { 1: 'classic', 2: 'standard', 3: 'vip' } },
  { code: 'lmb', ka: 'ლუმიერი ბათუმი', en: 'Lumière Batumi', ru: 'Люмьер Батуми', addr: { ka: 'ბულვარი, რუსთაველის ქ. 2', en: 'Boulevard, 2 Rustaveli St', ru: 'Бульвар, ул. Руставели, 2' }, city: { ka: 'ბათუმი', en: 'Batumi', ru: 'Батуми' }, price: 12, vip: 29,
    note: { ka: 'ზღვის ხედი ფოიედან', en: 'Sea view from the lobby', ru: 'Вид на море из фойе' }, img: 'ninth-wave',
    halls: { 1: 'standard', 2: 'classic', 3: 'standard', 4: 'vip' } },
];

export const cinemaBy = code => CINEMAS.find(c => c.code === code);
export const movieBy = slug => MOVIES.find(m => m.slug === slug);

// ---------- deterministic random ----------
export function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed) { let a = typeof seed === 'string' ? hash(seed) : seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- dates ----------
export const pad = n => String(n).padStart(2, '0');
export const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function nextDays(n = 7) { const out = []; const d = new Date(); d.setHours(12, 0, 0, 0); for (let i = 0; i < n; i++) { out.push(new Date(d)); d.setDate(d.getDate() + 1); } return out; }

// ---------- sessions ----------
// Price for a session: base by cinema, special formats override.
export function sessionPrice(cinema, hallKey, lang) {
  const t = cinema.halls[hallKey];
  if (t === 'imax') return lang === 'ENG' ? 24 : 20;
  if (t === 'screenx') return 25;
  if (t === 'vip') return 35;
  return cinema.price;
}
export function vipPrice(cinema, hallKey) {
  const t = cinema.halls[hallKey];
  if (t === 'imax') return 34;
  if (t === 'screenx') return 35;
  if (t === 'vip') return 35;
  return cinema.vip;
}

const TIMES = ['11:00', '11:30', '12:15', '13:00', '13:45', '14:30', '15:15', '16:00', '16:45', '17:30', '18:30', '18:45', '19:00', '19:15', '20:00', '21:00', '21:30', '22:00', '22:15', '23:00'];

export function sessionsFor(movie, date) {
  const day = isoDate(date);
  const r = rng(movie.slug + day);
  const out = [];
  const now = new Date();
  for (const c of CINEMAS) {
    if (r() < 0.25 && !(movie.formats.length && c.code === 'lmv')) continue;
    const hallKeys = Object.keys(c.halls).filter(k => !['imax', 'screenx', 'vip'].includes(c.halls[k]));
    const count = 2 + Math.floor(r() * 4);
    const times = [...TIMES].sort(() => r() - 0.5).slice(0, count).sort();
    for (const time of times) {
      const hall = hallKeys[Math.floor(r() * hallKeys.length)];
      const lang = r() < 0.65 ? 'GEO' : 'ENG';
      const dim = movie.slug === 'paper-crane' && r() < 0.5 ? '3D' : '2D';
      out.push({ movie: movie.slug, cinema: c.code, hall, date: day, time, dim, lang });
    }
    // special formats
    const special = { lmv: ['imax', 'IMAX'], lms: ['screenx', 'ScreenX'], lmr: ['vip', 'VIP'], lmo: ['vip', 'VIP'], lmb: ['vip', 'VIP'] }[c.code];
    if (special) {
      const [tpl, label] = special;
      const ok = (tpl === 'imax' && movie.formats.includes('IMAX')) || (tpl === 'screenx' && movie.formats.includes('ScreenX')) || (tpl === 'vip' && r() < 0.6);
      if (ok) {
        const hall = Object.keys(c.halls).find(k => c.halls[k] === tpl);
        for (const time of ['15:15', '18:45', '22:00'].filter(() => r() < 0.85)) out.push({ movie: movie.slug, cinema: c.code, hall, date: day, time, dim: '2D', lang: r() < 0.5 ? 'ENG' : 'GEO', special: label });
      }
    }
  }
  // hide sessions that already started today
  const isToday = day === isoDate(now);
  return out.filter(s => { if (!isToday) return true; const [h, m] = s.time.split(':').map(Number); return h * 60 + m > now.getHours() * 60 + now.getMinutes(); })
    .map(s => ({ ...s, price: sessionPrice(cinemaBy(s.cinema), s.hall, s.lang) }));
}

export function bookingUrl(s) {
  return `booking.html?m=${s.movie}&c=${s.cinema}&h=${s.hall}&d=${s.date}&t=${encodeURIComponent(s.time)}&f=${s.dim}&l=${s.lang}`;
}

// ---------- strings ----------
const MONTHS = {
  ka: ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
};
const MON3 = { ka: m => m.slice(0, 4), en: m => m.slice(0, 3), ru: m => ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][MONTHS.ru.indexOf(m)] };
const WD = { ka: ['კვი', 'ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] };
export const monthName = (i, lang) => MONTHS[lang][i];
export const monthShort = (i, lang) => MON3[lang](MONTHS[lang][i]);
export const weekday = (i, lang) => WD[lang][i];

// Russian plural: 1 билет, 2 билета, 5 билетов
export const ruPlural = (n, one, few, many) => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many; };

// first upcoming session of a movie (today, else the next days)
export function nextSession(movie, days = 3) {
  for (const d of nextDays(days)) { const s = sessionsFor(movie, d).sort((a, b) => a.time.localeCompare(b.time))[0]; if (s) return s; }
  return null;
}

export const BRAND = 'LUMIÈRE';
export const PROMO = 'LUMIERE10';

export const STR = {
  ka: {
    movies: 'ფილმები', sessions: 'სეანსები', cinemasNav: 'კინოთეატრები', seats3d: '3D ადგილები', club: 'კლუბი', bar: 'ბარი', contact: 'კონტაქტი', search: 'მოძებნე ფილმი...', login: 'შესვლა', ticketsBtn: 'ბილეთები',
    nowShowing: 'ახლა კინოში', allMovies: 'ყველა ფილმი', soon: 'მალე', all: 'ყველა', notify: 'შემატყობინე', notified: 'შეგატყობინებთ', soonBadge: 'მალე', inDays: n => `${n} დღეში`,
    ourCinemas: 'ჩვენი კინოთეატრები', cinemasLead: 'ხუთი კინოთეატრი თბილისსა და ბათუმში — IMAX-დან ბუტიკ კინომდე.', halls: n => `${n} დარბაზი`,
    tagline: 'კინო, როგორც უნდა იყოს. ნახე ხედი შენი ადგილიდან — ყიდვამდე.', company: 'კომპანია', about: 'ჩვენს შესახებ', cinemas: 'კინოთეატრები', services: 'სერვისები',
    svc: ['ბილეთები', 'ინგლისური სეანსები', 'კლუბის ბარათი', 'სასაჩუქრე ბარათი', 'კორპორატიული ჩვენება', 'დაბადების დღეები'],
    contactUs: 'დაგვიკავშირდით', rights: '© 2026 LUMIÈRE — სადემონსტრაციო პროექტი.', terms: 'წესები და პირობები', privacy: 'კონფიდენციალურობა',
    popular: 'პოპულარული დღეს', allSessions: 'ყველა სეანსი', buy: 'ყიდვა', seatsWord: 'ადგილები',
    viewSessions: 'სეანსები', bookSeats: 'აირჩიე ადგილი', trailer: 'ტრეილერი', copyLink: 'გაზიარება', copied: 'ბმული დაკოპირდა', aboutFilm: 'ფილმის შესახებ', director: 'რეჟისორი', cast: 'მსახიობები',
    info: 'ინფორმაცია', duration: 'ხანგრძლივობა', genre: 'ჟანრი', premiere: 'პრემიერა', rating: 'რეიტინგი', h: 'სთ', m: 'წთ', next: 'უახლოესი',
    sessionsTitle: 'სეანსები', sessionsLead: 'აირჩიე დღე, ფორმატი და კინოთეატრი. შემდეგ — ადგილი 3D დარბაზში, სადაც ზუსტად დაინახავ, როგორ გამოჩნდება ეკრანი.',
    today: 'დღეს', tomorrow: 'ხვალ', noSessions: 'ამ დღეს სეანსები არ არის — სცადე სხვა დღე', filterAll: 'ყველა', allCinemas: 'ყველა კინოთეატრი', english: 'ინგლისურად',
    chooseSeats: 'ადგილების არჩევა', screen: 'ეკრანი', standard: 'სტანდარტი', vip: 'VIP', selected: 'არჩეული', sold: 'დაკავებული', free: 'თავისუფალი',
    orderDetails: 'შეკვეთა', selectedSeats: n => `არჩეული ადგილები · ${n} ბილეთი`, noSeats: 'ადგილები ჯერ არ არის არჩეული', promo: 'პრომოკოდი', apply: 'გამოყენება',
    total: 'ჯამი', buyGuest: 'გადახდა', haveAccount: 'კლუბის წევრი ხარ? შესვლა', back: '← ფილმზე დაბრუნება', hall: 'დარბაზი', row: 'რიგი', seat: 'ადგილი',
    view3d: '3D დარბაზი', view2d: 'სქემა', yourView: 'შენი ხედი', allSeats: 'ყველა ადგილი', compare: 'შედარება', otherSeats: 'სხვა ადგილები', addSeat: 'აირჩიე ეს ადგილი', removeSeat: 'მოხსნა',
    toScreen: 'მ ეკრანამდე', fromCenter: 'მ ცენტრიდან', skip: 'გამოტოვება', entering: 'შედიხარ დარბაზში', dragHint: 'გადაათრიე — მიმოიხედე', tapSeat: 'დააჭირე ადგილს — ნახე ხედი შენი სავარძლიდან',
    viewScore: 'ხედის ხარისხი', bestView: 'საუკეთესო ხედი', goodView: 'კარგი ხედი', closeView: 'ახლოს ეკრანთან', sideView: 'გვერდითი ხედი',
    descStd: 'ხავერდის სავარძელი მაღალი საზურგით და ჭიქის სადგამით.', descVip: 'ტყავის ელექტრო რეკლაინერი, ფეხის საყრდენით და ფართო სივრცით.',
    compareTitle: 'ადგილების შედარება', compareHint: 'აირჩიე მეორე ადგილი შესადარებლად', close: 'დახურვა', price: 'ფასი',
    demoTitle: 'ბილეთი მზადაა!', demoText: 'ეს სადემონსტრაციო ვერსიაა — რეალური გადახდა არ მომხდარა.', done: 'მზადაა', ticket: 'ბილეთი',
    unavailable: 'ეს ნაწილი სადემონსტრაციო ვერსიაში არ არის', newFeature: 'ახალი', featCta: 'სცადე ახლა',
    seatTaken: 'ეს ადგილი უკვე დაკავებულია', maxSeats: 'მაქსიმუმ 8 ბილეთი', tickets: n => `${n} ბილეთი`, cont: 'გაგრძელება', lightMode: 'თემის შეცვლა',
    heroBook: 'ბილეთის ყიდვა', heroMore: 'დეტალები',
    featEyebrow: 'ახალი · 3D დარბაზი', featTitle: 'ნახე ეკრანი შენი ადგილიდან — ყიდვამდე', featText: 'შედი დარბაზში, აირჩიე ზონა და დაჯექი ნებისმიერ სავარძელში. ზუსტად დაინახავ, როგორ გამოჩნდება ფილმი — ვინ ზის წინ და რამდენად ახლოსაა ეკრანი.',
    featSteps: [['აირჩიე ზონა', 'ცენტრი, წინა რიგები, VIP — ფერებით, როგორც სტადიონზე'], ['დაჯექი', 'კამერა მიგიყვანს და ჩაგსვამს სავარძელში'], ['შეადარე', 'ორი ადგილის ხედი გვერდიგვერდ']],
    formatsTitle: 'ფორმატები', formatsLead: 'ყოველი ფილმისთვის — თავისი დარბაზი.',
    fmt: { IMAX: ['IMAX ლაზერი', 'უზარმაზარი მრუდე ეკრანი, 12-არხიანი ხმა და ლაზერული სიკაშკაშე.'], ScreenX: ['ScreenX 270°', 'ფილმი გადადის გვერდით კედლებზე — სცენის შიგნით აღმოჩნდები.'], VIP: ['VIP ლოჟა', 'ტყავის რეკლაინერები, პლედი და სასმელი პირდაპირ ადგილზე.'] },
    clubTitle: 'LUMIÈRE კლუბი', clubText: 'დააგროვე ქულები ყოველ ბილეთზე, მიიღე უფასო პოპკორნი დაბადების დღეზე და პრემიერებზე პირველმა იყიდე ბილეთი.', clubCta: 'შეუერთდი',
    soonLead: 'მონიშნე — შეგატყობინებთ, როცა გაიხსნება გაყიდვები.', pickSeat3d: 'ადგილი 3D-ში', minutes: 'წთ',
    // added for the public demo
    langName: 'ქართული', langShort: 'ქარ', chooseLang: 'ენა', nothingFound: 'ვერაფერი მოიძებნა', careers: 'ვაკანსიები', from: 'დან', fromPrefix: '', cinemaWord: 'კინოთეატრი',
    weekEyebrow: 'ამ კვირაში ეკრანზე', premiumHalls: 'პრემიუმ დარბაზები', cities: 'თბილისი · ბათუმი', meters: 'მ', noSessionsShort: 'სეანსები არ არის', nothingHere: 'სეანსები არ არის',
    sessionsCount: n => `${n} სეანსი`, exitSign: 'გასასვლელი', audio: { GEO: 'ქარ', ENG: 'ინგ' },
    howMade: 'როგორ შეიქმნა', demoNote: 'კონცეფცია / სადემონსტრაციო პროექტი — არა ნამდვილი კინოთეატრი. ბილეთები და გადახდები არ არის ნამდვილი.',
    demoPhone: 'ტელეფონი: დემო', demoEmail: 'ელფოსტა: დემო', demoBadge: 'დემო', filmsFictional: 'ყველა ფილმი და პოსტერი გამოგონილია.',
    skipToContent: 'მთავარ შიგთავსზე გადასვლა', menu: 'მენიუ', notFoundTitle: 'გვერდი ვერ მოიძებნა', notFoundText: 'ეს გვერდი ვერ მოიძებნა — შესაძლოა ბმული შეიცვალა.', home: 'მთავარი',
    noJs: 'ეს საიტი JavaScript-ით მუშაობს — ჩართე ბრაუზერში და განაახლე გვერდი.',
    metaDesc: 'LUMIÈRE — სადემონსტრაციო კინოთეატრი: აირჩიე ადგილი 3D დარბაზში და ნახე ეკრანი შენი სავარძლიდან, სანამ ბილეთს იყიდი.',
  },
  en: {
    movies: 'Movies', sessions: 'Showtimes', cinemasNav: 'Cinemas', seats3d: '3D seats', club: 'Club', bar: 'Bar', contact: 'Contact', search: 'Search a movie...', login: 'Log in', ticketsBtn: 'Tickets',
    nowShowing: 'Now showing', allMovies: 'All movies', soon: 'Coming soon', all: 'All', notify: 'Notify me', notified: "We'll let you know", soonBadge: 'Soon', inDays: n => `in ${n} days`,
    ourCinemas: 'Our cinemas', cinemasLead: 'Five cinemas in Tbilisi and Batumi — from IMAX to boutique.', halls: n => `${n} halls`,
    tagline: 'Cinema, the way it should be. See the view from your seat — before you buy.', company: 'Company', about: 'About us', cinemas: 'Cinemas', services: 'Services',
    svc: ['Tickets', 'English sessions', 'Club card', 'Gift cards', 'Private screenings', 'Birthday parties'],
    contactUs: 'Contact us', rights: '© 2026 LUMIÈRE — a showcase project.', terms: 'Terms & conditions', privacy: 'Privacy',
    popular: 'Popular today', allSessions: 'All sessions', buy: 'Buy', seatsWord: 'seats',
    viewSessions: 'Showtimes', bookSeats: 'Pick your seat', trailer: 'Trailer', copyLink: 'Share', copied: 'Link copied', aboutFilm: 'About the film', director: 'Director', cast: 'Cast',
    info: 'Information', duration: 'Duration', genre: 'Genre', premiere: 'Premiere', rating: 'Rating', h: 'h', m: 'm', next: 'Next',
    sessionsTitle: 'Showtimes', sessionsLead: 'Pick a day, a format and a cinema. Then choose your seat in the 3D hall and see exactly how the screen will look.',
    today: 'Today', tomorrow: 'Tomorrow', noSessions: 'No sessions on this day — try another day', filterAll: 'All', allCinemas: 'All cinemas', english: 'In English',
    chooseSeats: 'Choose seats', screen: 'Screen', standard: 'Standard', vip: 'VIP', selected: 'Selected', sold: 'Taken', free: 'Free',
    orderDetails: 'Your order', selectedSeats: n => `Selected seats · ${n} ${n === 1 ? 'ticket' : 'tickets'}`, noSeats: 'No seats selected yet', promo: 'Promo code', apply: 'Apply',
    total: 'Total', buyGuest: 'Pay now', haveAccount: 'Club member? Log in', back: '← Back to the movie', hall: 'Hall', row: 'Row', seat: 'Seat',
    view3d: '3D hall', view2d: 'Seat map', yourView: 'Your view', allSeats: 'All seats', compare: 'Compare', otherSeats: 'Other seats', addSeat: 'Pick this seat', removeSeat: 'Remove',
    toScreen: 'm to the screen', fromCenter: 'm from center', skip: 'Skip', entering: 'Entering the hall', dragHint: 'Drag to look around', tapSeat: 'Tap a seat to see the view from it',
    viewScore: 'View quality', bestView: 'Best view', goodView: 'Good view', closeView: 'Close to screen', sideView: 'Side view',
    descStd: 'Velvet seat with a high back and a cup holder.', descVip: 'Power leather recliner with a footrest and extra room.',
    compareTitle: 'Compare seats', compareHint: 'Pick a second seat to compare', close: 'Close', price: 'Price',
    demoTitle: 'Your ticket is ready!', demoText: 'This is a showcase — no real payment was made.', done: 'Done', ticket: 'Ticket',
    unavailable: 'This part is not included in the showcase', newFeature: 'New', featCta: 'Try it now',
    seatTaken: 'This seat is already taken', maxSeats: 'Up to 8 tickets', tickets: n => `${n} ${n === 1 ? 'ticket' : 'tickets'}`, cont: 'Continue', lightMode: 'Switch theme',
    heroBook: 'Get tickets', heroMore: 'Details',
    featEyebrow: 'New · 3D hall', featTitle: 'See the screen from your seat — before you buy', featText: "Walk into the hall, pick a zone and sit in any seat. You'll see exactly how the film will look — who sits in front of you and how close the screen is.",
    featSteps: [['Pick a zone', 'Center, front rows, VIP — colour-coded like an arena'], ['Sit down', 'The camera walks you in and seats you'], ['Compare', 'Two seat views side by side']],
    formatsTitle: 'Formats', formatsLead: 'Every film deserves the right room.',
    fmt: { IMAX: ['IMAX with Laser', 'A giant curved screen, 12-channel sound and laser brightness.'], ScreenX: ['ScreenX 270°', 'The film spills onto the side walls — you end up inside the scene.'], VIP: ['VIP lounge', 'Leather recliners, blankets and drinks served to your seat.'] },
    clubTitle: 'LUMIÈRE Club', clubText: 'Earn points on every ticket, get free popcorn on your birthday and buy premiere tickets before anyone else.', clubCta: 'Join the club',
    soonLead: "Tap notify — we'll tell you when tickets go on sale.", pickSeat3d: 'Seat in 3D', minutes: 'min',
    langName: 'English', langShort: 'EN', chooseLang: 'Language', nothingFound: 'Nothing found', careers: 'Careers', from: 'from', fromPrefix: 'from ', cinemaWord: 'Cinema',
    weekEyebrow: 'On screen this week', premiumHalls: 'Premium halls', cities: 'Tbilisi · Batumi', meters: 'm', noSessionsShort: 'No sessions', nothingHere: 'Nothing here',
    sessionsCount: n => `${n} ${n === 1 ? 'session' : 'sessions'}`, exitSign: 'EXIT', audio: { GEO: 'GEO', ENG: 'ENG' },
    howMade: 'How this was made', demoNote: 'Concept / demo project — not a real cinema. No real tickets or payments.',
    demoPhone: 'Phone: demo', demoEmail: 'Email: demo', demoBadge: 'demo', filmsFictional: 'All films and posters are made up.',
    skipToContent: 'Skip to content', menu: 'Menu', notFoundTitle: 'Page not found', notFoundText: "This page wasn't found — the link may have changed.", home: 'Home',
    noJs: 'This site needs JavaScript — please turn it on and reload the page.',
    metaDesc: 'LUMIÈRE — a demo cinema: pick your seat in a 3D hall and see the screen from it before you buy a ticket.',
  },
  ru: {
    movies: 'Фильмы', sessions: 'Сеансы', cinemasNav: 'Кинотеатры', seats3d: 'Места в 3D', club: 'Клуб', bar: 'Бар', contact: 'Контакты', search: 'Найти фильм...', login: 'Войти', ticketsBtn: 'Билеты',
    nowShowing: 'Сейчас в кино', allMovies: 'Все фильмы', soon: 'Скоро', all: 'Все', notify: 'Сообщить мне', notified: 'Мы сообщим', soonBadge: 'Скоро', inDays: n => `через ${n} ${ruPlural(n, 'день', 'дня', 'дней')}`,
    ourCinemas: 'Наши кинотеатры', cinemasLead: 'Пять кинотеатров в Тбилиси и Батуми — от IMAX до бутик-кино.', halls: n => `${n} ${ruPlural(n, 'зал', 'зала', 'залов')}`,
    tagline: 'Кино, каким оно должно быть. Увидьте вид со своего места — до покупки.', company: 'Компания', about: 'О нас', cinemas: 'Кинотеатры', services: 'Услуги',
    svc: ['Билеты', 'Сеансы на английском', 'Клубная карта', 'Подарочные карты', 'Частные показы', 'Дни рождения'],
    contactUs: 'Связаться с нами', rights: '© 2026 LUMIÈRE — демонстрационный проект.', terms: 'Правила и условия', privacy: 'Конфиденциальность',
    popular: 'Популярно сегодня', allSessions: 'Все сеансы', buy: 'Купить', seatsWord: 'места',
    viewSessions: 'Сеансы', bookSeats: 'Выбрать место', trailer: 'Трейлер', copyLink: 'Поделиться', copied: 'Ссылка скопирована', aboutFilm: 'О фильме', director: 'Режиссёр', cast: 'В ролях',
    info: 'Информация', duration: 'Длительность', genre: 'Жанр', premiere: 'Премьера', rating: 'Рейтинг', h: 'ч', m: 'мин', next: 'Ближайший',
    sessionsTitle: 'Сеансы', sessionsLead: 'Выберите день, формат и кинотеатр. Затем — место в 3D-зале, где вы точно увидите, как будет выглядеть экран.',
    today: 'Сегодня', tomorrow: 'Завтра', noSessions: 'В этот день сеансов нет — попробуйте другой день', filterAll: 'Все', allCinemas: 'Все кинотеатры', english: 'На английском',
    chooseSeats: 'Выбор мест', screen: 'Экран', standard: 'Стандарт', vip: 'VIP', selected: 'Выбрано', sold: 'Занято', free: 'Свободно',
    orderDetails: 'Ваш заказ', selectedSeats: n => `Выбранные места · ${n} ${ruPlural(n, 'билет', 'билета', 'билетов')}`, noSeats: 'Места ещё не выбраны', promo: 'Промокод', apply: 'Применить',
    total: 'Итого', buyGuest: 'Оплатить', haveAccount: 'Вы в клубе? Войти', back: '← Назад к фильму', hall: 'Зал', row: 'Ряд', seat: 'Место',
    view3d: '3D-зал', view2d: 'Схема', yourView: 'Ваш вид', allSeats: 'Все места', compare: 'Сравнить', otherSeats: 'Другие места', addSeat: 'Выбрать это место', removeSeat: 'Убрать',
    toScreen: 'м до экрана', fromCenter: 'м от центра', skip: 'Пропустить', entering: 'Вы входите в зал', dragHint: 'Потяните — осмотритесь', tapSeat: 'Нажмите на место — увидите вид из кресла',
    viewScore: 'Качество обзора', bestView: 'Лучший обзор', goodView: 'Хороший обзор', closeView: 'Близко к экрану', sideView: 'Сбоку',
    descStd: 'Бархатное кресло с высокой спинкой и подстаканником.', descVip: 'Кожаное кресло-реклайнер с подставкой для ног и простором.',
    compareTitle: 'Сравнение мест', compareHint: 'Выберите второе место для сравнения', close: 'Закрыть', price: 'Цена',
    demoTitle: 'Билет готов!', demoText: 'Это демоверсия — настоящей оплаты не было.', done: 'Готово', ticket: 'Билет',
    unavailable: 'Этого раздела нет в демоверсии', newFeature: 'Новое', featCta: 'Попробовать',
    seatTaken: 'Это место уже занято', maxSeats: 'Не больше 8 билетов', tickets: n => `${n} ${ruPlural(n, 'билет', 'билета', 'билетов')}`, cont: 'Продолжить', lightMode: 'Сменить тему',
    heroBook: 'Купить билет', heroMore: 'Подробнее',
    featEyebrow: 'Новое · 3D-зал', featTitle: 'Увидьте экран со своего места — до покупки', featText: 'Войдите в зал, выберите зону и сядьте в любое кресло. Вы точно увидите, как будет выглядеть фильм — кто сидит впереди и насколько близко экран.',
    featSteps: [['Выберите зону', 'Центр, первые ряды, VIP — цветами, как на стадионе'], ['Садитесь', 'Камера проведёт вас и усадит в кресло'], ['Сравните', 'Вид с двух мест рядом']],
    formatsTitle: 'Форматы', formatsLead: 'Каждому фильму — свой зал.',
    fmt: { IMAX: ['IMAX с лазером', 'Огромный изогнутый экран, 12-канальный звук и лазерная яркость.'], ScreenX: ['ScreenX 270°', 'Фильм продолжается на боковых стенах — вы оказываетесь внутри сцены.'], VIP: ['VIP-ложа', 'Кожаные реклайнеры, пледы и напитки прямо к креслу.'] },
    clubTitle: 'Клуб LUMIÈRE', clubText: 'Копите баллы за каждый билет, получайте бесплатный попкорн в день рождения и покупайте билеты на премьеры раньше всех.', clubCta: 'Вступить',
    soonLead: 'Отметьте — мы сообщим, когда начнутся продажи.', pickSeat3d: 'Место в 3D', minutes: 'мин',
    langName: 'Русский', langShort: 'RU', chooseLang: 'Язык', nothingFound: 'Ничего не найдено', careers: 'Вакансии', from: 'от', fromPrefix: 'от ', cinemaWord: 'Кинотеатр',
    weekEyebrow: 'На экране на этой неделе', premiumHalls: 'Премиум-залы', cities: 'Тбилиси · Батуми', meters: 'м', noSessionsShort: 'Сеансов нет', nothingHere: 'Сеансов нет',
    sessionsCount: n => `${n} ${ruPlural(n, 'сеанс', 'сеанса', 'сеансов')}`, exitSign: 'ВЫХОД', audio: { GEO: 'ГРУЗ', ENG: 'АНГЛ' },
    howMade: 'Как это сделано', demoNote: 'Концепт / демонстрационный проект — не настоящий кинотеатр. Билеты и оплата не настоящие.',
    demoPhone: 'Телефон: демо', demoEmail: 'Почта: демо', demoBadge: 'демо', filmsFictional: 'Все фильмы и постеры вымышлены.',
    skipToContent: 'Перейти к содержимому', menu: 'Меню', notFoundTitle: 'Страница не найдена', notFoundText: 'Эта страница не найдена — возможно, ссылка изменилась.', home: 'Главная',
    noJs: 'Этому сайту нужен JavaScript — включите его и обновите страницу.',
    metaDesc: 'LUMIÈRE — демонстрационный кинотеатр: выберите место в 3D-зале и увидьте экран из кресла ещё до покупки билета.',
  },
};
