'use strict';
/* ==========================================================================
   Kite data layer. Everything is stored in localStorage behind `api`.
   To use a real server, swap the api method bodies for fetch() calls and
   remove the `sim` (demo bots) section.
   ========================================================================== */
const MIN = 60e3, HOUR = 3600e3, DAY = 86400e3;
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rand = (a, b) => a + Math.random() * (b - a);
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

// Images are referenced as "a:<name>". If a matching photo is in assets/ (embedded by build.py)
// it's used; otherwise a generated gradient artwork stands in, and avatars fall back to initials.
// Uploaded photos are stored as resized data URLs.
const ASSET = window.ASSETS || {};
const ART = {};
const PALETTES = [['#ff8a3d', '#7c2d92', '#ffc44d'], ['#2563eb', '#0f172a', '#5aa9ff'], ['#10b981', '#064e3b', '#a3e635'], ['#f472b6', '#4c1d95', '#fda4af'],
  ['#f59e0b', '#7c2d12', '#fde68a'], ['#06b6d4', '#1e1b4b', '#a78bfa'], ['#ef4444', '#1c1917', '#fb923c'], ['#8b5cf6', '#0c0a09', '#f0abfc']];
function art(key) {
  if (ART[key]) return ART[key];
  let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const r = () => (h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0, h / 4294967296);
  const [a, b, c] = PALETTES[h % PALETTES.length];
  const blob = (col, rad) => `<circle cx="${(r() * 600) | 0}" cy="${(r() * 750) | 0}" r="${rad}" fill="${col}" opacity="${(.55 + r() * .4).toFixed(2)}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="${r().toFixed(2)}" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="#050507"/></linearGradient><filter id="f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="80"/></filter></defs><rect width="600" height="750" fill="url(#g)"/><g filter="url(#f)">${blob(a, 230)}${blob(c, 170)}${blob(a, 140)}${blob(b, 200)}</g></svg>`;
  return ART[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
const src = v => {
  if (!v || typeof v !== 'string') return '';
  if (v.startsWith('a:')) { const k = v.slice(2); return ASSET[k] || (/^(av|pp)-/.test(k) ? '' : art(k)); }
  if (/^data:(image\/(png|jpe?g|webp|gif)|audio\/[\w.+-]+(;codecs=[\w.]+)?);base64,/.test(v)) return v;
  return '';
};

const WORLDS = [
  {id: 'run-clubs', name: 'Run clubs', color: '#ff8a3d', cover: 'a:p1018', base: 12400},
  {id: 'fashion', name: 'Fashion', color: '#ff5fa2', cover: 'a:p669', base: 48200},
  {id: 'internet-money', name: 'Internet money', color: '#34d399', cover: 'a:p431', base: 31800},
  {id: 'founders', name: 'Founders', color: '#ffc44d', cover: 'a:p513', base: 22100},
  {id: 'photography', name: 'Photography', color: '#5aa9ff', cover: 'a:p1015', base: 67300},
  {id: 'design', name: 'Design', color: '#a78bfa', cover: 'a:p948', base: 39900},
  {id: 'music', name: 'Music', color: '#f472b6', cover: 'a:p453', base: 58600},
  {id: 'outdoors', name: 'Outdoors', color: '#4ade80', cover: 'a:p1043', base: 44700},
  {id: 'food', name: 'Food & coffee', color: '#fb923c', cover: 'a:p835', base: 52300},
  {id: 'basketball', name: 'Basketball', color: '#f97316', cover: 'a:p441', base: 19800},
];
const world = id => WORLDS.find(w => w.id === id) || null;

const CITIES = {
  'Hemel Hempstead': [51.753, -0.449], 'London': [51.507, -0.128], 'Shoreditch, London': [51.526, -0.078], 'Brick Lane, London': [51.521, -0.072],
  'Southbank, London': [51.506, -0.116], 'St Albans': [51.752, -0.336], 'Watford': [51.657, -0.396], 'Luton': [51.879, -0.42], 'Oxford': [51.752, -1.258], 'Cambridge': [52.205, 0.122],
  'Birmingham': [52.486, -1.89], 'Manchester': [53.48, -2.242], 'Leeds': [53.8, -1.549], 'Bristol': [51.454, -2.588], 'Brighton': [50.822, -0.137],
  'Edinburgh': [55.953, -3.188], 'Glasgow': [55.864, -4.252], 'Highlands, Scotland': [57.12, -4.71], 'Cardiff': [51.481, -3.179], 'Belfast': [54.597, -5.93], 'Dublin': [53.35, -6.26],
  'Paris': [48.857, 2.352], 'Amsterdam': [52.37, 4.895], 'Berlin': [52.52, 13.405], 'Barcelona': [41.385, 2.173], 'Lisbon': [38.722, -9.139], 'Milan': [45.464, 9.19], 'Copenhagen': [55.676, 12.568],
  'New York': [40.713, -74.006], 'Brooklyn, New York': [40.678, -73.944], 'Los Angeles': [34.052, -118.244], 'Chicago': [41.878, -87.63], 'Toronto': [43.653, -79.383], 'Miami': [25.762, -80.192], 'Mexico City': [19.433, -99.133], 'São Paulo': [-23.551, -46.633],
  'Lagos': [6.524, 3.379], 'Accra': [5.603, -0.187], 'Nairobi': [-1.286, 36.817], 'Johannesburg': [-26.204, 28.047], 'Cape Town': [-33.925, 18.424], 'Dubai': [25.205, 55.271],
  'Mumbai': [19.076, 72.878], 'Singapore': [1.352, 103.82], 'Tokyo': [35.676, 139.65], 'Seoul': [37.566, 126.978], 'Sydney': [-33.869, 151.209], 'Melbourne': [-37.814, 144.963],
};
const cityLL = c => CITIES[c] || CITIES[Object.keys(CITIES).find(k => k.toLowerCase() === String(c || '').toLowerCase())] || null;
const distKm = (a, b) => {
  if (!a || !b) return 99999;
  const r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r;
  const h = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
function nextDow(dow, h, m = 0, extraWeeks = 0) { // next given weekday (0=Sun) at h:m local
  const d = new Date(); d.setHours(h, m, 0, 0);
  let add = (dow - d.getDay() + 7) % 7; if (add === 0 && d.getTime() < Date.now()) add = 7;
  d.setDate(d.getDate() + add + extraWeeks * 7); return d.getTime();
}

// ---------- seed ----------
function seed() {
  const now = Date.now();
  const users = {};
  const U = (id, handle, name, role, org, city, bio, interests, extra = {}) => users[id] = {
    id, handle, name, role, org, city, bio, interests, avatar: 'a:av-' + handle, portrait: 'a:pp-' + handle,
    verified: !!extra.v, bot: true, connectBase: extra.cb || 0, sparkBase: extra.sb || 0, joined: now - rand(120, 900) * DAY,
  };
  U('u_maya', 'maya', 'Maya Okafor', 'Founder', 'Gade Run Club', 'Hemel Hempstead', 'Started a run club with 4 people. Now we\'re 200. Sundays 8am, every pace welcome. Coffee after, always.', ['run-clubs', 'founders', 'food', 'outdoors'], {v: 1, cb: 214, sb: 3800});
  U('u_kai', 'kai', 'Kai Mensah', 'Photographer', 'Freelance', 'London', 'Shooting people, places and the light in between. 35mm when I can.', ['photography', 'fashion', 'design'], {v: 1, cb: 402, sb: 9100});
  U('u_ade', 'ade', 'Ade Bello', 'Designer', 'Studio Ọ̀nà', 'London', 'Product + brand designer. Collecting buildings that make me feel small.', ['design', 'photography', 'run-clubs'], {cb: 188, sb: 2700});
  U('u_jess', 'jess', 'Jess Moreau', 'Stylist', 'Second Skin', 'London', 'Vintage, thrift and my dad\'s old jackets. Saturday drops on Brick Lane.', ['fashion', 'music', 'internet-money'], {cb: 351, sb: 6400});
  U('u_leon', 'leon', 'Leon Hart', 'Founder', 'Ground Up Coffee', 'Hemel Hempstead', 'Coffee cart → coffee company (eventually). Host of Founder night.', ['founders', 'internet-money', 'food', 'basketball'], {v: 1, cb: 520, sb: 5200});
  U('u_nia', 'nia', 'Nia Costa', 'Musician', 'Independent', 'Lisbon', 'Songs about leaving and coming back. Rooftop sessions every other Friday.', ['music', 'photography'], {cb: 96, sb: 4100});
  U('u_theo', 'theo', 'Theo Brandt', 'Astrophotographer', 'Dark Sky Club', 'Edinburgh', 'Driving four hours for twenty minutes of clear sky.', ['photography', 'outdoors'], {cb: 143, sb: 3300});
  U('u_zara', 'zara', 'Zara Ali', 'Physio', 'Gade Run Club', 'Hemel Hempstead', 'Pacer on Sundays, physio the rest of the week. Stretch, please.', ['run-clubs', 'outdoors', 'food'], {cb: 77, sb: 900});

  const connects = [];
  const C = (a, b, ctx, ago) => connects.push({a: 'u_' + a, b: 'u_' + b, ctx, t: now - ago});
  C('maya', 'kai', 'Founder night', 60 * DAY); C('maya', 'ade', 'Sunday run club', 40 * DAY); C('maya', 'zara', 'Sunday run club', 200 * DAY);
  C('maya', 'leon', 'Founder night', 90 * DAY); C('kai', 'ade', 'a photo walk', 30 * DAY); C('kai', 'jess', 'a shoot on Brick Lane', 100 * DAY);
  C('ade', 'jess', 'Founder night', 20 * DAY); C('leon', 'kai', 'Founder night', 80 * DAY); C('leon', 'ade', 'Founder night', 50 * DAY);
  C('jess', 'nia', 'a gig in Lisbon', 300 * DAY); C('theo', 'kai', 'a dark sky trip', 150 * DAY); C('zara', 'leon', 'Sunday run club', 120 * DAY);

  const events = {};
  const E = (id, host, title, cover, start, place, city, world, desc, going, base, hours = 2) => {
    const ll = cityLL(city);
    events[id] = {id, host: 'u_' + host, title, cover, start, end: start + hours * HOUR, place, city, lat: ll[0] + rand(-.01, .01), lon: ll[1] + rand(-.01, .01), world, desc, going: going.map(g => 'u_' + g), goingBase: base, chat: 'c_' + id, created: now - 10 * DAY};
  };
  E('e_run', 'maya', 'Sunday run club', 'a:p1018', nextDow(0, 8), 'Gadebridge Park', 'Hemel Hempstead', 'run-clubs',
    'Two easy laps of Gadebridge (5k), every pace welcome. Pacers at 5, 6 and 7 min/km. Coffee at the café after. New faces: say hi to Zara at the start.', ['maya', 'ade', 'leon', 'zara'], 10);
  E('e_founder', 'leon', 'Founder night', 'a:p513', nextDow(4, 19, 0, 3), 'The Old Print Works', 'Shoreditch, London', 'founders',
    'No pitch decks, no panels. 30-ish people building things, one table, too much coffee. Bring one problem you\'re stuck on.', ['leon', 'kai', 'ade', 'maya'], 28, 3);
  E('e_drop', 'jess', 'Saturday drop', 'a:p669', nextDow(6, 12), 'Brick Lane Market', 'Brick Lane, London', 'fashion',
    '40 pieces of vintage outerwear, first come first served. Fit checks encouraged. Kai\'s shooting street portraits all afternoon.', ['jess', 'kai'], 61, 5);
  E('e_walk', 'kai', 'Golden hour photo walk', 'a:p405', nextDow(3, 16, 30), 'Southbank Centre steps', 'Southbank, London', 'photography',
    'Slow walk along the river, any camera (phones count). We\'ll swap shots at the end over chips.', ['kai', 'ade', 'jess'], 19);
  E('e_roof', 'nia', 'Rooftop session', 'a:p453', nextDow(5, 21), 'Terraço do Carmo', 'Lisbon', 'music',
    'Four songs, one rooftop, bring a jumper. Lisbon gets cold after dark.', ['nia', 'jess'], 74, 3);
  E('e_dark', 'theo', 'Dark sky night', 'a:p903', nextDow(5, 22, 0, 1), 'Glen Affric car park', 'Highlands, Scotland', 'outdoors',
    'New moon weekend. Red torches only. I\'ll bring two scopes and a flask.', ['theo', 'kai'], 12, 4);
  E('e_nyc', 'ade', 'Brooklyn design crawl', 'a:p520', nextDow(2, 18, 0, 2), 'DUMBO', 'Brooklyn, New York', 'design',
    'Studios, a type foundry and one very good pizza place. In town for a week, come say hi.', ['ade'], 23);
  E('e_lagos', 'maya', 'Founders brunch', 'a:p835', nextDow(0, 11, 0, 4), 'Ìkòyí', 'Lagos', 'founders',
    'Home for Christmas. Long brunch, small table, founders and the founder-curious.', ['maya'], 15);

  const posts = {};
  const P = (author, ago, text, opt = {}) => {
    const id = opt.id || 'p_' + uid();
    posts[id] = {id, author: 'u_' + author, kind: opt.img ? 'photo' : 'thread', text, image: opt.img || null, world: opt.w || null, eventId: opt.ev || null,
      created: now - ago, sparks: Object.keys(users).filter(k => k !== 'u_' + author && Math.random() < .4), saves: [], replyTo: opt.re || null,
      sparkBase: opt.sb ?? Math.floor(rand(20, 900)), saveBase: opt.sv ?? Math.floor(rand(2, 140))};
    return id;
  };
  const run = P('maya', 3 * HOUR, 'Day 41 of the run club. 23 people this morning, 6 new faces. Sunday 8am, come through. #runclub', {img: 'a:p1018', w: 'run-clubs', ev: 'e_run', sb: 2400, sv: 318});
  P('zara', 2.6 * HOUR, '6 new faces!! the club is growing 🧡', {re: run, sb: 41}); P('ade', 2.2 * HOUR, 'I\'ll be there Sunday. Someone hold me accountable.', {re: run, sb: 22});
  P('leon', 1.5 * HOUR, 'Coffee\'s on Ground Up for the first 10 finishers ☕️', {re: run, sb: 63});
  P('kai', 6 * HOUR, 'Shot this on the walk to Founder night. London does golden hour properly about twice a year.', {img: 'a:p405', w: 'photography', ev: 'e_walk', sb: 1210});
  P('jess', 8 * HOUR, 'Fit check at the Saturday drop 🧡 Beanie is vintage, jacket is my dad\'s, attitude is my own.', {img: 'a:p669', w: 'fashion', ev: 'e_drop', sb: 1890, sv: 402});
  const coffee = P('leon', 11 * HOUR, 'First £1,000 month from the coffee cart ☕️ Seven months, three rained-off Saturdays, one very patient landlord. #internetmoney', {img: 'a:p431', w: 'internet-money', sb: 3120, sv: 610});
  P('jess', 10 * HOUR, 'the patient landlord deserves a shoutout tbh', {re: coffee, sb: 88}); P('maya', 9 * HOUR, 'Told you the oat flat white would carry 🙌', {re: coffee, sb: 51});
  P('ade', 13 * HOUR, 'Looking up more this week. Brief to myself: find one building that makes you feel small.', {img: 'a:p948', w: 'design', sb: 740});
  P('theo', 16 * HOUR, 'Dark sky trip in the Highlands. Four hours of driving for twenty minutes of clear sky. Worth every mile.', {img: 'a:p903', w: 'outdoors', ev: 'e_dark', sb: 2650, sv: 530});
  P('nia', 19 * HOUR, 'Rooftop session Friday. Four new songs, one old one you know. Bring a jumper.', {img: 'a:p453', w: 'music', ev: 'e_roof', sb: 980});
  P('zara', 22 * HOUR, 'Sunday long route preview 🌄 Hills at mile 4. Sorry in advance. Stretch after, please.', {img: 'a:p667', w: 'run-clubs', ev: 'e_run', sb: 312});
  P('kai', 26 * HOUR, 'Norway, last summer. Still not over it.', {img: 'a:p1015', w: 'photography', sb: 4020, sv: 890});
  P('leon', 30 * HOUR, 'Founder night recap: 32 people, 0 pitch decks, far too much coffee. January\'s is booked. Link in my Afters.', {img: 'a:p395', w: 'founders', ev: 'e_founder', sb: 860});
  P('theo', 34 * HOUR, 'Aurora from Caithness. Phone photo, no edits, still shaking.', {img: 'a:p901', w: 'photography', sb: 5310, sv: 1200});
  P('jess', 38 * HOUR, 'Pocket squares are back and I will not be taking questions.', {img: 'a:p856', w: 'fashion', sb: 690});
  P('ade', 44 * HOUR, 'New studio corner. Plants: 3. Chairs that match: 0.', {img: 'a:p625', w: 'design', sb: 410});
  P('maya', 50 * HOUR, 'Post-run golden hour. This is why we do 8am.', {img: 'a:p777', w: 'run-clubs', sb: 1020});
  P('nia', 56 * HOUR, 'Soundcheck ✨', {img: 'a:p660', w: 'music', sb: 770});
  P('kai', 62 * HOUR, 'City at 5pm from the 14th floor of a building I wasn\'t technically allowed in.', {img: 'a:p441', w: 'photography', sb: 1440});
  P('zara', 70 * HOUR, 'Rest day = lake day.', {img: 'a:p1011', w: 'outdoors', sb: 520});
  P('leon', 75 * HOUR, 'First pour of the day hits different when you built the cart yourself.', {img: 'a:p1060', w: 'food', sb: 640});
  P('ade', 80 * HOUR, 'NYC next month for the design crawl. Who\'s around?', {img: 'a:p520', w: 'design', ev: 'e_nyc', sb: 380});
  P('theo', 90 * HOUR, 'Lighthouse, Sutherland. 2am. Took 140 frames to get one without a moth in it.', {img: 'a:p870', w: 'photography', sb: 2030});
  P('jess', 96 * HOUR, 'Weekend in the castle town, outfit planned around the turrets.', {img: 'a:p1040', w: 'fashion', sb: 860});
  P('maya', 100 * HOUR, 'Post-run cookies are a food group. Don\'t check.', {img: 'a:p835', w: 'food', sb: 930});
  P('kai', 110 * HOUR, 'Snow, mountains, a tent I definitely set up wrong.', {img: 'a:p1036', w: 'outdoors', sb: 1500});
  P('zara', 120 * HOUR, 'Yosemite trip dump, part one of many.', {img: 'a:p1043', w: 'outdoors', sb: 2110});
  P('nia', 130 * HOUR, 'Last night. I can still hear it.', {img: 'a:p452', w: 'music', sb: 1330});
  P('ade', 140 * HOUR, 'Flatiron, because obviously.', {img: 'a:p939', w: 'design', sb: 600});
  P('leon', 150 * HOUR, 'View from the investor meeting I didn\'t get. Nice view though.', {img: 'a:p1067', w: 'founders', sb: 2290});
  P('kai', 160 * HOUR, 'Street research for a shoot. Every corner had a story.', {img: 'a:p342', w: 'photography', sb: 450});
  P('maya', 170 * HOUR, 'Beach recovery walk with the club. Legs: gone. Spirits: high.', {img: 'a:p1001', w: 'run-clubs', sb: 380});
  P('zara', 180 * HOUR, 'Golden hour stretch session. Your hamstrings will thank me.', {img: 'a:p646', w: 'outdoors', sb: 270});
  P('theo', 190 * HOUR, 'Sunset at the coast before the clouds rolled in.', {img: 'a:p896', w: 'outdoors', sb: 980});
  // threads (text)
  const t1 = P('maya', 4 * HOUR, 'What\'s the one thing that made you stick with running? Asking for the six new faces 👀', {w: 'run-clubs', sb: 210});
  P('zara', 3.5 * HOUR, 'Having people waiting for me at 8am. Can\'t bail on a group chat.', {re: t1, sb: 40}); P('ade', 3 * HOUR, 'Honestly? The coffee after.', {re: t1, sb: 35});
  P('leon', 2.4 * HOUR, 'Not looking at pace for the first month. Just show up.', {re: t1, sb: 52});
  const t2 = P('ade', 7 * HOUR, 'Hot take: your portfolio\'s first project should be the one you\'d want to do again, not your "best" one. You\'ll get hired to do more of it.', {w: 'design', sb: 860});
  P('kai', 6 * HOUR, 'Same with photography. Show the work you want to be paid for.', {re: t2, sb: 71}); P('jess', 5.5 * HOUR, 'framing this', {re: t2, sb: 18});
  const t3 = P('leon', 12 * HOUR, 'Underrated founder skill: replying to emails within a day. That\'s it. That\'s the moat.', {w: 'founders', sb: 1540});
  P('maya', 11 * HOUR, 'Inbox zero is my love language', {re: t3, sb: 44});
  P('jess', 20 * HOUR, 'Selling vintage online: lessons from year one\n\n1. Good photos beat good prices\n2. Ship on the day\n3. Write the measurements. All of them.\n4. The weird pieces sell first', {w: 'internet-money', sb: 1280, sv: 640});
  P('kai', 28 * HOUR, 'Ask people before you take their portrait. Every time. The photo is better when they\'re in on it.', {w: 'photography', sb: 2330});
  P('theo', 48 * HOUR, 'Free tip: put your phone in night mode, rest it on something, and set a 3 second timer. You\'ll be amazed.', {w: 'photography', sb: 990});
  P('nia', 60 * HOUR, 'Writing songs in a language your parents speak and you only half do is a strange kind of homecoming.', {w: 'music', sb: 1710});
  P('zara', 72 * HOUR, 'PSA from your physio: the stretch you skip is the injury you get. Ten minutes. Please.', {w: 'run-clubs', sb: 650});
  P('leon', 90 * HOUR, 'Pickup basketball at the leisure centre, Thursday 7pm. We need two more. No one is good. That\'s the point.', {w: 'basketball', sb: 230});

  // event group chats (members = people going)
  const convs = {};
  for (const e of Object.values(events)) convs[e.chat] = {id: e.chat, kind: 'event', eventId: e.id, members: [...e.going], messages: [], unread: {}};
  const M = (cid, from, text, ago) => convs[cid].messages.push({id: uid(), from: 'u_' + from, text, created: now - ago});
  M('c_e_run', 'maya', 'Route for Sunday: two laps of Gadebridge, then coffee 🏃‍♀️☕️', 26 * HOUR);
  M('c_e_run', 'zara', 'Bringing my sister, she\'s new so be nice', 20 * HOUR);
  M('c_e_run', 'leon', 'Coffee\'s on Ground Up this week', 3 * HOUR);
  M('c_e_run', 'ade', 'meeting by the café at 7:50', 18 * MIN);
  M('c_e_founder', 'leon', 'Venue confirmed: The Old Print Works, Shoreditch 🎉', 2 * DAY);
  M('c_e_founder', 'kai', 'I\'ll bring the camera, low-key portraits for anyone who wants one', 1.5 * DAY);
  M('c_e_founder', 'leon', 'Host note: venue confirmed, Shoreditch. Doors 7pm sharp.', 1 * DAY);
  M('c_e_drop', 'jess', '40 pieces, mostly outerwear. Come early.', 9 * HOUR);
  M('c_e_walk', 'kai', 'Meet on the steps, I\'ll be the one with three cameras', 5 * HOUR);
  M('c_e_roof', 'nia', 'Setlist is done. You\'re going to cry at song three.', 7 * HOUR);
  M('c_e_dark', 'theo', 'Forecast looking good 🤞 red torches only please', 12 * HOUR);

  const stories = [];
  const S = (a, img, text, ago) => stories.push({id: 's_' + uid(), author: 'u_' + a, image: img, text, created: now - ago});
  S('maya', 'a:p777', 'post-run glow ☀️', 2 * HOUR); S('kai', 'a:p441', 'London today', 4 * HOUR); S('leon', 'a:p1060', 'first pour of the day', 1 * HOUR);
  S('zara', 'a:p1011', 'lake day', 6 * HOUR); S('nia', 'a:p660', 'soundcheck ✨', 9 * HOUR); S('jess', 'a:p856', 'new arrivals for saturday', 3 * HOUR);
  S('ade', null, 'redesigning my own site for the 7th time this year', 5 * HOUR);

  return {v: 2, me: null, users, connects, requests: [], posts, events, convs, notifs: [], stories, prefs: {}};
}

// ---------- persistence ----------
const KEY = 'kite.db.v2';
let db = load();
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 2) return d; } catch {}
  return seed();
}
let saveT = 0;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { toast?.('Storage is full. Delete some photos to free space.'); } }, 60);
}

// ---------- API ----------
const api = {
  me: () => db.users[db.me] || null,
  user: id => db.users[id] || null,
  byHandle: h => Object.values(db.users).find(u => u.handle.toLowerCase() === String(h).toLowerCase()) || null,
  post: id => db.posts[id] || null,
  event: id => db.events[id] || null,
  localAccounts: () => Object.values(db.users).filter(u => !u.bot),
  prefs() { return db.prefs[db.me] ||= {score: {}, hidden: {}, muted: {}, seen: {}}; },

  signUp(d) {
    const handle = String(d.handle || '').replace(/^@/, '').trim();
    if (!d.name?.trim()) throw new Error('Add your name.');
    if (!/^[A-Za-z0-9_]{2,15}$/.test(handle)) throw new Error('Handles are 2–15 letters, numbers or underscores.');
    if (api.byHandle(handle)) throw new Error('That handle is taken.');
    const id = 'u_' + uid();
    db.users[id] = {id, handle, name: d.name.trim().slice(0, 40), role: (d.role || '').trim().slice(0, 30), org: (d.org || '').trim().slice(0, 30),
      city: (d.city || '').trim().slice(0, 40), bio: (d.bio || '').slice(0, 200), interests: d.interests || [], avatar: d.avatar || '', portrait: '',
      verified: false, bot: false, connectBase: 0, sparkBase: 0, joined: Date.now()};
    db.me = id;
    const p = api.prefs(); for (const w of db.users[id].interests) p.score[w] = 2;
    // a warm start: two connects you "met", two people who want to connect, two Afters you're going to
    const now = Date.now();
    db.connects.push({a: id, b: 'u_maya', ctx: 'Sunday run club', t: now - 12 * DAY}, {a: id, b: 'u_kai', ctx: 'Founder night', t: now - 5 * DAY});
    db.requests.push({id: 'r_' + uid(), from: 'u_jess', to: id, ctx: 'Founder night', t: now - 3 * HOUR}, {id: 'r_' + uid(), from: 'u_leon', to: id, ctx: 'Founder night', t: now - 5 * HOUR});
    for (const ev of ['e_run', 'e_founder']) { const e = db.events[ev]; e.going.push(id); const c = db.convs[e.chat]; c.members.push(id); c.unread[id] = ev === 'e_run' ? 4 : 0; }
    const kc = api.dm('u_kai');
    kc.messages.push({id: uid(), from: 'u_kai', text: 'Good meeting you at Founder night! 🙌', created: now - 26 * HOUR}, {id: uid(), from: id, text: 'send me the lookbook when it\'s done 🙏', created: now - HOUR});
    save();
    setTimeout(() => { const c = api.dm('u_maya'); c.messages.push({id: uid(), from: 'u_maya', text: 'You coming Sunday? Bring Kai 🏃‍♀️', created: Date.now()}); c.unread[id] = 1; addNotif('dm', 'u_maya'); save(); refresh(); }, 3500);
    return db.users[id];
  },
  logIn(id) { if (db.users[id] && !db.users[id].bot) { db.me = id; save(); } },
  logOut() { db.me = null; save(); },
  updateProfile(patch) {
    const me = api.me();
    for (const k of ['name', 'role', 'org', 'city', 'bio']) if (patch[k] !== undefined) me[k] = String(patch[k]).trim().slice(0, k === 'bio' ? 200 : 40);
    if (patch.avatar !== undefined) me.avatar = patch.avatar;
    if (patch.interests) me.interests = patch.interests;
    if (!me.name) me.name = 'You';
    save();
  },

  // connections
  edge: (a, b) => db.connects.find(c => (c.a === a && c.b === b) || (c.a === b && c.b === a)) || null,
  isConnected: (id, by = db.me) => !!api.edge(id, by),
  connectsOf: id => db.connects.filter(c => c.a === id || c.b === id).map(c => c.a === id ? c.b : c.a),
  connectCount: id => (db.users[id]?.connectBase || 0) + api.connectsOf(id).length,
  mutuals(id) { const mine = new Set(api.connectsOf(db.me)); return api.connectsOf(id).filter(x => mine.has(x) && x !== db.me); },
  incoming: () => db.requests.filter(r => r.to === db.me),
  outgoing: () => db.requests.filter(r => r.from === db.me),
  pendingWith: id => db.requests.find(r => (r.from === db.me && r.to === id) || (r.to === db.me && r.from === id)) || null,
  requestConnect(id, ctx = '') {
    if (id === db.me || api.isConnected(id)) return;
    const inc = db.requests.find(r => r.from === id && r.to === db.me);
    if (inc) return api.accept(inc.id);
    if (api.pendingWith(id)) return;
    const r = {id: 'r_' + uid(), from: db.me, to: id, ctx: ctx || 'Kite', t: Date.now()};
    db.requests.push(r); save();
    if (db.users[id]?.bot) sim.acceptLater(r);
  },
  cancelRequest(id) { db.requests = db.requests.filter(r => !(r.from === db.me && r.to === id)); save(); },
  accept(rid) {
    const r = db.requests.find(x => x.id === rid); if (!r) return;
    db.requests = db.requests.filter(x => x.id !== rid);
    if (!api.edge(r.from, r.to)) db.connects.push({a: r.from, b: r.to, ctx: r.ctx, t: Date.now()});
    save();
    const other = r.from === db.me ? r.to : r.from;
    if (db.users[other]?.bot && r.to === db.me) sim.greet(other);
  },
  decline(rid) { db.requests = db.requests.filter(x => x.id !== rid); save(); },
  disconnect(id) { db.connects = db.connects.filter(c => !((c.a === id && c.b === db.me) || (c.b === id && c.a === db.me))); save(); },

  // posts
  createPost({text, image, world, eventId, replyTo}) {
    text = (text || '').trim();
    if (!text && !image) throw new Error('Add a photo or write something.');
    if (text.length > 500) throw new Error('Keep it under 500 characters.');
    const id = 'p_' + uid();
    db.posts[id] = {id, author: db.me, kind: image ? 'photo' : 'thread', text, image: image || null, world: world || null, eventId: eventId || null,
      created: Date.now(), sparks: [], saves: [], replyTo: replyTo || null, sparkBase: 0, saveBase: 0};
    save(); sim.react(db.posts[id]);
    return db.posts[id];
  },
  deletePost(id) {
    const p = db.posts[id]; if (!p || p.author !== db.me) return;
    for (const k in db.posts) if (db.posts[k].replyTo === id) delete db.posts[k];
    delete db.posts[id]; db.notifs = db.notifs.filter(n => n.post !== id); save();
  },
  toggleSpark(id) {
    const p = db.posts[id]; if (!p) return false;
    const i = p.sparks.indexOf(db.me);
    if (i >= 0) p.sparks.splice(i, 1); else { p.sparks.push(db.me); if (p.world) api.bump(p.world, 1); }
    save(); return i < 0;
  },
  toggleSave(id) {
    const p = db.posts[id]; if (!p) return false;
    const i = p.saves.indexOf(db.me);
    if (i >= 0) p.saves.splice(i, 1); else p.saves.push(db.me);
    save(); return i < 0;
  },
  sparked: id => !!db.posts[id]?.sparks.includes(db.me),
  saved: id => !!db.posts[id]?.saves.includes(db.me),
  sparkCount: p => p.sparks.length + (p.sparkBase || 0),
  saveCount: p => p.saves.length + (p.saveBase || 0),
  replies: id => Object.values(db.posts).filter(p => p.replyTo === id).sort((a, b) => a.created - b.created),
  commentCount(id) { let n = 0; for (const k in db.posts) if (db.posts[k].replyTo === id) n++; return n; },
  sparksReceived(uid_) { let n = db.users[uid_]?.sparkBase || 0; for (const k in db.posts) if (db.posts[k].author === uid_) n += db.posts[k].sparks.length; return n; },
  visible(p) { const pr = api.prefs(); return !pr.hidden[p.id] && !pr.muted[p.author]; },
  topLevel: () => Object.values(db.posts).filter(p => !p.replyTo && api.visible(p)),
  savedPosts: () => Object.values(db.posts).filter(p => p.saves.includes(db.me)).sort((a, b) => b.created - a.created),

  // interest learning
  bump(w, amt) { if (!w || !db.me) return; const s = api.prefs().score; s[w] = Math.max(-5, Math.min(30, (s[w] || 0) + amt)); save(); },
  score: w => api.prefs().score[w] || 0,
  hide(id) { const p = db.posts[id]; api.prefs().hidden[id] = 1; if (p?.world) api.bump(p.world, -2); save(); },
  mute(uid_) { api.prefs().muted[uid_] = 1; save(); },
  unmute(uid_) { delete api.prefs().muted[uid_]; save(); },

  forYou() {
    const me = api.me(), myLL = cityLL(me.city);
    const posts = api.topLevel().filter(p => p.author !== db.me || Date.now() - p.created < 2 * HOUR);
    const sc = p => {
      const hrs = (Date.now() - p.created) / HOUR, u = db.users[p.author];
      let s = Math.log10(1 + api.sparkCount(p)) * 1.2 + Math.log10(1 + api.commentCount(p.id));
      s += Math.max(-2, Math.min(4, api.score(p.world))) * .7;
      if (me.interests.includes(p.world)) s += 1.2;
      s += Math.min(3, api.mutuals(p.author).length) * .35 + (api.isConnected(p.author) ? .8 : 0);
      if (distKm(myLL, cityLL(u?.city)) < 60) s += .9;
      if (p.kind === 'photo') s += .4;
      if (p.author === db.me) s += 6;
      return s - hrs / 30 + Math.random() * .25;
    };
    return posts.map(p => [sc(p), p]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  },
  why(p) {
    const me = api.me(), u = db.users[p.author], w = world(p.world), out = [];
    if (w && (api.score(w.id) > 2 || me.interests.includes(w.id))) out.push(['spark', api.score(w.id) > 3 ? `You often watch and spark ${w.name} posts` : `${w.name} is one of your interests`]);
    const e = api.edge(p.author, db.me);
    if (e) out.push(['users', `You're connected · met at ${e.ctx}`]);
    const m = api.mutuals(p.author).length;
    if (m) out.push(['users', `You have ${m} mutual connect${m > 1 ? 's' : ''} with ${u.name.split(' ')[0]}`]);
    if (u.city && distKm(cityLL(me.city), cityLL(u.city)) < 60) out.push(['pin', `Based near you in ${u.city}`]);
    if (!out.length) out.push(['spark', w ? `Popular in ${w.name} right now` : 'Popular on Kite right now']);
    return out;
  },

  // events (Afters)
  goingCount: e => e.going.length + (e.goingBase || 0),
  isGoing: (e, id = db.me) => e.going.includes(id),
  knownGoing(e) { const mine = new Set(api.connectsOf(db.me)); return e.going.filter(g => mine.has(g)); },
  upcoming: () => Object.values(db.events).filter(e => e.end > Date.now()).sort((a, b) => a.start - b.start),
  toggleGoing(id) {
    const e = db.events[id]; if (!e) return false;
    const c = db.convs[e.chat];
    if (e.going.includes(db.me)) {
      if (e.host === db.me) return true;
      e.going = e.going.filter(x => x !== db.me); c.members = c.members.filter(x => x !== db.me); save(); return false;
    }
    e.going.push(db.me); if (!c.members.includes(db.me)) c.members.push(db.me);
    c.messages.push({id: uid(), sys: true, text: `${api.me().name.split(' ')[0]} is going`, created: Date.now()});
    if (e.world) api.bump(e.world, 1.5);
    save(); if (db.users[e.host]?.bot) sim.welcomeToEvent(e);
    return true;
  },
  hostEvent(d) {
    if (!d.title?.trim()) throw new Error('Give your After a name.');
    if (!d.start || isNaN(d.start)) throw new Error('Pick a date and time.');
    const ll = cityLL(d.city) || cityLL(api.me().city) || CITIES.London;
    const id = 'e_' + uid();
    db.events[id] = {id, host: db.me, title: d.title.trim().slice(0, 60), cover: d.cover || world(d.world)?.cover || 'a:p513', start: d.start, end: d.start + 2 * HOUR,
      place: (d.place || '').trim().slice(0, 60) || 'TBC', city: d.city || api.me().city || 'London', lat: ll[0], lon: ll[1], world: d.world || null, desc: (d.desc || '').slice(0, 600),
      going: [db.me], goingBase: 0, chat: 'c_' + id, created: Date.now()};
    db.convs['c_' + id] = {id: 'c_' + id, kind: 'event', eventId: id, members: [db.me], messages: [{id: uid(), sys: true, text: 'You created this After', created: Date.now()}], unread: {}};
    save(); sim.joinHosted(db.events[id]);
    return db.events[id];
  },
  deleteEvent(id) { const e = db.events[id]; if (!e || e.host !== db.me) return; delete db.convs[e.chat]; delete db.events[id]; save(); },
  hosted: id => Object.values(db.events).filter(e => e.host === id),

  // messages
  dm(other) {
    const id = 'c_' + [db.me, other].sort().join('~');
    return db.convs[id] ||= {id, kind: 'dm', members: [db.me, other], messages: [], unread: {}};
  },
  myConvs: () => Object.values(db.convs).filter(c => c.members.includes(db.me) && c.messages.length).sort((a, b) => (b.messages.at(-1)?.created || 0) - (a.messages.at(-1)?.created || 0)),
  canMessage(c) { if (c.kind === 'event') return true; const o = c.members.find(m => m !== db.me); return api.isConnected(o); },
  send(cid, m) {
    const c = db.convs[cid]; if (!c || !api.canMessage(c)) return;
    const msg = {id: uid(), from: db.me, text: (m.text || '').trim().slice(0, 2000), image: m.image || null, audio: m.audio || null, dur: m.dur || 0, created: Date.now()};
    if (!msg.text && !msg.image && !msg.audio) return;
    c.messages.push(msg); save(); sim.reply(c, msg);
  },
  markRead(cid) { const c = db.convs[cid]; if (c?.unread?.[db.me]) { c.unread[db.me] = 0; save(); } },
  unread: c => c.unread?.[db.me] || 0,
  unreadTotal: () => api.myConvs().reduce((n, c) => n + (api.unread(c) ? 1 : 0), 0),

  // notifications
  myNotifs: () => db.notifs.filter(n => n.to === db.me),
  unreadNotifs: () => db.notifs.filter(n => n.to === db.me && !n.read).length,
  readNotifs() { let ch = 0; for (const n of db.notifs) if (n.to === db.me && !n.read) { n.read = true; ch = 1; } if (ch) save(); },

  // stories
  stories: () => db.stories.filter(s => Date.now() - s.created < DAY),
  addStory(s) { db.stories.push({id: 's_' + uid(), author: db.me, image: s.image || null, text: (s.text || '').slice(0, 140), bg: s.bg, created: Date.now()}); save(); },
  delStory(id) { db.stories = db.stories.filter(s => !(s.id === id && s.author === db.me)); save(); },
  seen: id => !!api.prefs().seen[id],
  markSeen(id) { api.prefs().seen[id] = 1; save(); },
};

function addNotif(type, from, extra = {}) {
  if (!db.me) return;
  db.notifs.unshift({id: uid(), to: db.me, type, from, created: Date.now(), read: false, ...extra});
  if (db.notifs.length > 300) db.notifs.length = 300;
}

// ---------- demo bots ----------
const COMMENTS = ['This is so good 🙌', 'Saving this for later', 'Okay this is a vibe', 'Need more of this on my feed', 'Ha, same.', 'Congrats!! 🎉', 'Tell me more 👀', 'Underrated post', 'Big agree', 'Wait this is actually brilliant', 'See you Sunday?', 'The light in this 😮‍💨'];
const DMS = ['haha yes', 'omg I was literally just thinking about that', 'sounds good to me', 'let me check and get back to you', 'wait really??', '100%', 'that\'s amazing, tell me everything', 'lol stop 😂', 'yes!! let\'s do it', 'sending you the link in a sec', 'see you Sunday? 🏃‍♀️', 'deal 🤝'];
const typing = {};
const sim = {
  alive: me => db.me === me,
  react(post) {
    const me = db.me, bots = shuffle(Object.values(db.users).filter(u => u.bot));
    bots.slice(0, Math.floor(rand(2, 6))).forEach((b, i) => setTimeout(() => {
      if (!sim.alive(me) || !db.posts[post.id] || post.sparks.includes(b.id)) return;
      post.sparks.push(b.id); addNotif('spark', b.id, {post: post.id}); save(); refresh();
    }, rand(1800, 7000) + i * 1600));
    if (!post.replyTo || db.posts[post.replyTo]?.author !== db.me) {
      const target = post.replyTo ? db.users[db.posts[post.replyTo]?.author] : (Math.random() < .6 ? bots[0] : null);
      if (target?.bot) setTimeout(() => {
        if (!sim.alive(me) || !db.posts[post.id]) return;
        const id = 'p_' + uid();
        db.posts[id] = {id, author: target.id, kind: 'thread', text: pick(COMMENTS), image: null, world: null, eventId: null, created: Date.now(), sparks: [], saves: [], replyTo: post.id, sparkBase: 0, saveBase: 0};
        addNotif('comment', target.id, {post: post.id}); save(); refresh();
      }, rand(5000, 11000));
    }
  },
  acceptLater(r) {
    const me = db.me;
    setTimeout(() => {
      if (!sim.alive(me) || !db.requests.includes(r)) return;
      if (Math.random() < .85) { db.requests = db.requests.filter(x => x !== r); db.connects.push({a: r.from, b: r.to, ctx: r.ctx, t: Date.now()}); addNotif('accepted', r.to); sim.greet(r.to, 2500); }
      save(); refresh();
    }, rand(2500, 6500));
  },
  greet(bot, delay = 1500) {
    const me = db.me;
    setTimeout(() => {
      if (!sim.alive(me)) return;
      const c = api.dm(bot), u = db.users[bot];
      if (c.messages.length) return;
      c.messages.push({id: uid(), from: bot, text: pick([`Hey! Good to connect 👋`, `Yay, connected! Come to ${u.handle === 'maya' ? 'run club' : 'the next After'} sometime`, `Hi! Saw you're into ${world(api.me().interests[0])?.name || 'cool stuff'} too 👀`]), created: Date.now()});
      c.unread[me] = (c.unread[me] || 0) + 1; addNotif('dm', bot); save(); refresh();
    }, delay);
  },
  reply(c, msg) {
    const me = db.me, bots = c.members.filter(m => m !== me && db.users[m]?.bot);
    if (!bots.length || (c.kind === 'event' && Math.random() < .35)) return;
    const who = pick(bots);
    setTimeout(() => { typing[c.id] = who; refresh(); }, rand(700, 1400));
    setTimeout(() => {
      typing[c.id] = null;
      if (!sim.alive(me)) return;
      const text = msg.audio ? pick(['haha love a voice note', 'okay I\'m listening on repeat 😂', 'noted 🫡']) : msg.image && !msg.text ? pick(['wow 😍', 'love that', 'where is this??']) : pick(DMS);
      c.messages.push({id: uid(), from: who, text, created: Date.now()});
      if (!location.hash.includes(encodeURIComponent(c.id)) && !location.hash.includes(c.id)) c.unread[me] = (c.unread[me] || 0) + 1;
      save(); refresh();
    }, rand(2400, 4600));
  },
  welcomeToEvent(e) {
    const me = db.me;
    setTimeout(() => {
      if (!sim.alive(me) || !e.going.includes(me)) return;
      db.convs[e.chat].messages.push({id: uid(), from: e.host, text: pick([`Welcome ${api.me().name.split(' ')[0]}! 🙌`, 'Yesss see you there', 'Love that you\'re coming!']), created: Date.now()});
      save(); refresh();
    }, rand(2500, 5000));
  },
  joinHosted(e) {
    const me = db.me;
    shuffle(Object.values(db.users).filter(u => u.bot)).slice(0, Math.floor(rand(2, 5))).forEach((b, i) => setTimeout(() => {
      if (!sim.alive(me) || !db.events[e.id] || e.going.includes(b.id)) return;
      e.going.push(b.id); db.convs[e.chat].members.push(b.id);
      db.convs[e.chat].messages.push({id: uid(), sys: true, text: `${b.name.split(' ')[0]} is going`, created: Date.now()});
      addNotif('going', b.id, {event: e.id}); save(); refresh();
    }, rand(3000, 8000) + i * 3500));
  },
};

// Keep bot stories fresh between visits.
(function refreshStories() {
  db.stories = db.stories.filter(s => Date.now() - s.created < 2 * DAY);
  const live = new Set(api.stories().map(s => s.author));
  const pool = {u_maya: ['a:p777', 'a:p835'], u_kai: ['a:p441', 'a:p342'], u_leon: ['a:p1060', 'a:p395'], u_zara: ['a:p1011', 'a:p646'], u_nia: ['a:p660', 'a:p452'], u_jess: ['a:p856', 'a:p1040'], u_theo: ['a:p901', 'a:p870'], u_ade: ['a:p625', 'a:p939']};
  for (const u of Object.values(db.users)) if (u.bot && !live.has(u.id) && Math.random() < .7) db.stories.push({id: 's_' + uid(), author: u.id, image: pick(pool[u.id] || ['a:p1067']), text: '', created: Date.now() - rand(.3, 14) * HOUR});
  save();
})();
