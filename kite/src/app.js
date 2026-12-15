'use strict';
/* Kite — views and interactions. Talks to `api` (data.js) only. */

// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const first = u => (u?.name || '').split(' ')[0];
const fmtN = n => n < 1000 ? String(n) : n < 1e6 ? (n / 1000).toFixed(n < 1e4 ? 1 : 0).replace(/\.0$/, '') + 'k' : (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'm';
function rel(t) {
  const d = Date.now() - t;
  if (d < 45e3) return 'now'; if (d < HOUR) return Math.floor(d / MIN) + 'm'; if (d < DAY) return Math.floor(d / HOUR) + 'h';
  if (d < 7 * DAY) return new Date(t).toLocaleDateString(undefined, {weekday: 'short'});
  return new Date(t).toLocaleDateString(undefined, {day: 'numeric', month: 'short'});
}
const clock = t => new Date(t).toLocaleTimeString(undefined, {hour: 'numeric', minute: '2-digit'});
function when(t) {
  const d = new Date(t);
  return {dow: d.toLocaleDateString('en-GB', {weekday: 'short'}).toUpperCase(), day: d.getDate(), mon: d.toLocaleDateString('en-GB', {month: 'short'}).toUpperCase(),
    time: d.toLocaleTimeString('en-GB', {hour: 'numeric', minute: '2-digit'}), long: d.toLocaleDateString(undefined, {weekday: 'long', day: 'numeric', month: 'long'})};
}
const whenLabel = t => { const w = when(t); return `${w.dow} ${w.day} ${w.mon} · ${w.time}`; };
function soon(t) { const d = t - Date.now(); if (d < 0) return 'Happening now'; if (d < DAY) return 'Today'; if (d < 2 * DAY) return 'Tomorrow'; if (d < 7 * DAY) return 'This ' + new Date(t).toLocaleDateString(undefined, {weekday: 'long'}); return when(t).long; }
const TAGW = {runclub: 'run-clubs', running: 'run-clubs', fashion: 'fashion', internetmoney: 'internet-money', founders: 'founders', photography: 'photography', design: 'design', music: 'music', outdoors: 'outdoors', coffee: 'food', food: 'food', basketball: 'basketball'};
function linkify(text) {
  return esc(text).replace(/(https?:\/\/[^\s<]+[^\s<.,:;"')\]!?])|(^|[^\w&])#([A-Za-z]\w{0,40})|(^|[^\w])@([A-Za-z0-9_]{2,15})/g, (m, url, p1, tag, p2, h) => {
    if (url) return `<a href="${url}" target="_blank" rel="noopener noreferrer">${url.replace(/^https?:\/\//, '').slice(0, 36)}…</a>`;
    if (tag) { const w = TAGW[tag.toLowerCase()]; return `${p1}<a href="${w ? '#/w/' + w : '#/explore?q=' + encodeURIComponent('#' + tag)}">#${tag}</a>`; }
    if (h) return api.byHandle(h) ? `${p2}<a href="#/u/${h.toLowerCase()}">@${h}</a>` : m;
    return m;
  });
}

// ---------- icons ----------
const I = {
  home: '<path d="M3.5 10.2 12 3.5l8.5 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-6v6H5A1.5 1.5 0 0 1 3.5 19z"/>',
  homef: '<path fill="currentColor" stroke="none" d="M12.6 2.9a1 1 0 0 0-1.2 0L3 9.6a1.5 1.5 0 0 0-.5 1.1V19A2.5 2.5 0 0 0 5 21.5h3.5a1 1 0 0 0 1-1V15h5v5.5a1 1 0 0 0 1 1H19a2.5 2.5 0 0 0 2.5-2.5v-8.3a1.5 1.5 0 0 0-.5-1.1z"/>',
  threads: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h9A2.5 2.5 0 0 1 18 5.5v6a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.5V14h0a2 2 0 0 1-2-2z"/><path d="M21 9.5v6a2 2 0 0 1-2 2v3l-3.5-3h-4"/>',
  threadsf: '<path fill="currentColor" stroke="none" d="M6.5 2.5h9a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-5.3l-3.6 3.1A.9.9 0 0 1 5 17v-2.6a2.6 2.6 0 0 1-1.5-2.4v-6.5a3 3 0 0 1 3-3z"/><path d="M21 9.5v6a2 2 0 0 1-2 2v3l-3.5-3h-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  cal: '<rect x="3.5" y="4.5" width="17" height="16" rx="3"/><path d="M3.5 9.5h17M8 2.5v4M16 2.5v4"/>',
  calf: '<path fill="currentColor" stroke="none" d="M8 2a1 1 0 0 1 1 1v.5h6V3a1 1 0 1 1 2 0v.5h.5A3.5 3.5 0 0 1 21 7v1H3V7a3.5 3.5 0 0 1 3.5-3.5H7V3a1 1 0 0 1 1-1zM3 10h18v8a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 18z"/>',
  send: '<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/>',
  sendf: '<path fill="currentColor" stroke="none" d="M21.7 2.3a1 1 0 0 0-1-.2l-18 6.4a1 1 0 0 0-.1 1.8l7.3 3.8 3.8 7.3a1 1 0 0 0 1.8-.1l6.4-18a1 1 0 0 0-.2-1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>',
  spark: '<path d="M12 2.8c.5 4.9 3.3 7.8 8.2 8.2.4 0 .4.6 0 .6-4.9.5-7.7 3.3-8.2 8.2 0 .4-.6.4-.6 0-.5-4.9-3.3-7.7-8.2-8.2-.4 0-.4-.6 0-.6 4.9-.4 7.7-3.3 8.2-8.2 0-.4.6-.4.6 0z"/>',
  sparkf: '<path fill="currentColor" d="M12 2.8c.5 4.9 3.3 7.8 8.2 8.2.4 0 .4.6 0 .6-4.9.5-7.7 3.3-8.2 8.2 0 .4-.6.4-.6 0-.5-4.9-3.3-7.7-8.2-8.2-.4 0-.4-.6 0-.6 4.9-.4 7.7-3.3 8.2-8.2 0-.4.6-.4.6 0z"/>',
  cmt: '<path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.4L3.5 20.5l1.6-4.4a8.4 8.4 0 1 1 15.4-4.5z"/>',
  save: '<path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.5L5.5 20.5v-16a1 1 0 0 1 1-1z"/>',
  savef: '<path fill="currentColor" d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.5L5.5 20.5v-16a1 1 0 0 1 1-1z"/>',
  more: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5"/><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 18.5v2M18.5 14h2"/>',
  share: '<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 13v5.5A2 2 0 0 0 7 20.5h10a2 2 0 0 0 2-2V13"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
  pin: '<path d="M12 21s-7-6-7-11.5a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.2.8 3.5 2.9 3.5 5.7"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
  locate: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/>',
  nav: '<path d="M3.5 11 20.5 3.5 13 20.5l-2-7.5z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  image: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="9" cy="9" r="1.8"/><path d="m20.5 15.5-4.5-4.5-9.5 9.5"/>',
  play: '<path fill="currentColor" stroke="none" d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/>',
  pause: '<path fill="currentColor" stroke="none" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  flag: '<path d="M5 21V4.5M5 4.5h11l-2 4 2 4H5"/>',
  ban: '<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A9.6 9.6 0 0 1 12 5c5 0 8.5 4.5 9.5 7a13 13 0 0 1-2.6 3.7M6.6 6.6C4.4 8 3 10.3 2.5 12c1 2.5 4.5 7 9.5 7 1.8 0 3.4-.6 4.7-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  pen: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  userplus: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M19 8v6M16 11h6"/>',
  usercheck: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 11l2 2 4-4"/>',
  logout: '<path d="M9.5 20.5H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h3.5M16 16.5l4.5-4.5L16 7.5M20.5 12H9.5"/>',
  download: '<path d="M12 3.5V15M7.5 10.5 12 15l4.5-4.5M4.5 20.5h15"/>',
  upload: '<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M4.5 20.5h15"/>',
  trash: '<path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5l1 14h10l1-14"/>',
  chev: '<path d="m9 5 7 7-7 7"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4L11.5 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.5-1.5"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="3"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
  calplus: '<rect x="3.5" y="4.5" width="17" height="16" rx="3"/><path d="M3.5 9.5h17M8 2.5v4M16 2.5v4M12 12.5v5M9.5 15h5"/>',
  flip: '<path d="M4 9a8 8 0 0 1 14.3-3.3L20 7.5M20 4v3.5h-3.5M20 15a8 8 0 0 1-14.3 3.3L4 16.5M4 20v-3.5h3.5"/>',
  camera: '<path d="M3.5 8.5A2 2 0 0 1 5.5 6.5h2l1.5-2.5h6l1.5 2.5h2a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.8"/>',
  bell: '<path d="M6 9a6 6 0 1 1 12 0c0 6.5 2.5 8 2.5 8h-17S6 15.5 6 9z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  story: '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3.5 2.6"/><path d="M12 8v8M8 12h8"/>',
  list: '<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12"/><circle cx="4.2" cy="6.5" r="1" fill="currentColor"/><circle cx="4.2" cy="12" r="1" fill="currentColor"/><circle cx="4.2" cy="17.5" r="1" fill="currentColor"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  ext: '<path d="M7 17 17 7M8.5 7H17v8.5"/>',
  badge: '<path fill="currentColor" stroke="none" d="M12 1.8l2.4 1.8 3-.2.9 2.9 2.5 1.7-.9 2.9.9 2.9-2.5 1.7-.9 2.9-3-.2L12 20.2l-2.4-1.8-3 .2-.9-2.9-2.5-1.7.9-2.9-.9-2.9 2.5-1.7.9-2.9 3 .2z"/><path d="m8.6 11.3 2.3 2.3 4.5-4.6" stroke="#000" stroke-width="2.1"/>',
  kite: '<path fill="currentColor" stroke="none" d="M12 1.5 20 9.8 12 22.5 4 9.8z"/><path d="M4 9.8h16M12 1.5v21" stroke="#000" stroke-width="1.3"/>',
};
Object.assign(I, {
  mSpark: '<path d="M12 3.5 13.9 10.1 20.5 12 13.9 13.9 12 20.5 10.1 13.9 3.5 12 10.1 10.1Z"/>',
  mSparkF: '<path fill="currentColor" d="M12 3.5 13.9 10.1 20.5 12 13.9 13.9 12 20.5 10.1 13.9 3.5 12 10.1 10.1Z"/>',
  mCmt: '<path d="M20 11.6c0 4-3.6 7.1-8 7.1-1.1 0-2.1-.2-3-.5L4.5 19.5l1.3-3.4C4.7 14.9 4 13.3 4 11.6 4 7.6 7.6 4.5 12 4.5s8 3.1 8 7.1Z"/>',
  mSave: '<path d="M7 4.5h10v15l-5-3.6-5 3.6Z"/>',
  mSaveF: '<path fill="currentColor" d="M7 4.5h10v15l-5-3.6-5 3.6Z"/>',
  mMore: '<circle cx="6" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
});
const icon = (n, s = 22, w = 1.8) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;
const vf = (u, s = 16) => u?.verified ? `<span class="vf" title="Verified">${icon('badge', s)}</span>` : '';

function av(u, s = 40, extra = '') {
  if (!u) return `<span class="av" style="width:${s}px;height:${s}px"></span>`;
  const im = src(u.avatar);
  if (im) return `<img class="av" src="${im}" alt="" style="width:${s}px;height:${s}px" ${extra}>`;
  const ini = u.name.split(/\s+/).map(w => [...w][0] || '').join('').slice(0, 2).toUpperCase();
  const c = world(u.interests?.[0])?.color || '#5aa9ff';
  return `<span class="av" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .38)}px;background:linear-gradient(145deg,${c},#1b1b22)" ${extra}>${esc(ini)}</span>`;
}
const uLink = (u, inner) => `<a href="#/u/${esc(u.handle.toLowerCase())}">${inner}</a>`;
const headline = u => [u.role, u.org].filter(Boolean).join(' · ');
function worldChip(id, cls = 'glass-l') {
  const w = world(id); if (!w) return '';
  return `<a class="chip sm ${cls}" href="#/w/${w.id}"><span class="dot" style="background:${w.color}"></span>${esc(w.name)}</a>`;
}
function eventChip(eid) {
  const e = api.event(eid); if (!e) return '';
  return `<a class="chip sm on" href="#/a/${e.id}">${icon('cal', 14, 2)}${esc(e.title.split(' ').slice(0, 2).join(' '))} · ${api.goingCount(e)} going</a>`;
}

// ---------- partials that patch in place ----------
function sparkBtn(p, v) {
  const on = api.sparked(p.id), n = fmtN(api.sparkCount(p));
  if (v === 'rail') return `<button class="ra spark ${on ? 'on' : ''}" data-act="spark" data-id="${p.id}" data-pp="${p.id}" data-k="spark" data-v="rail" aria-label="Spark"><span class="ic">${icon(on ? 'mSparkF' : 'mSpark', 25, 1.6)}</span><span class="n">${n}</span></button>`;
  return `<button class="act spark ${on ? 'on' : ''}" data-act="spark" data-id="${p.id}" data-pp="${p.id}" data-k="spark" data-v="${v}" aria-label="Spark"><span class="ic">${icon(on ? 'sparkf' : 'spark', 21, 1.7)}</span>${n}</button>`;
}
function saveBtn(p, v) {
  const on = api.saved(p.id), n = fmtN(api.saveCount(p));
  if (v === 'rail') return `<button class="ra ${on ? 'on' : ''}" style="${on ? 'color:#fff' : ''}" data-act="save" data-id="${p.id}" data-pp="${p.id}" data-k="save" data-v="rail" aria-label="Save"><span class="ic">${icon(on ? 'mSaveF' : 'mSave', 24, 1.6)}</span><span class="n">${n}</span></button>`;
  return `<button class="act bm ${on ? 'on' : ''}" data-act="save" data-id="${p.id}" data-pp="${p.id}" data-k="save" data-v="${v}" aria-label="Save"><span class="ic">${icon(on ? 'savef' : 'save', 20, 1.7)}</span>${v === 'nocount' ? '' : n}</button>`;
}
function cmtBtn(p, v) {
  const n = api.commentCount(p.id);
  if (v === 'rail') return `<button class="ra" data-act="comments" data-id="${p.id}" data-pp="${p.id}" data-k="cmt" data-v="rail" aria-label="Comments"><span class="ic">${icon('mCmt', 24, 1.6)}</span><span class="n">${fmtN(n)}</span></button>`;
  return `<button class="act" data-act="comments" data-id="${p.id}" data-pp="${p.id}" data-k="cmt" data-v="${v}" aria-label="Comments"><span class="ic">${icon('cmt', 20, 1.7)}</span>${n ? fmtN(n) : ''}</button>`;
}
function connectBtn(u, v = 'pill') {
  if (!u || u.id === db.me) return '';
  const con = api.isConnected(u.id), pend = api.pendingWith(u.id), inc = pend && pend.from === u.id;
  const a = `data-cn="${u.id}" data-v="${v}"`;
  if (v === 'pill') {
    if (con) return `<span ${a}></span>`;
    return `<button class="btn sm ${pend && !inc ? 'gl' : 'o'}" style="${pend && !inc ? '' : 'box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.8)'}" data-act="connect" data-uid="${u.id}" ${a}>${inc ? 'Accept' : pend ? 'Requested' : 'Connect'}</button>`;
  }
  if (v === 'text') {
    if (con) return `<span ${a}></span>`;
    return `<button class="clink" data-act="connect" data-uid="${u.id}" ${a}>${inc ? 'Accept' : pend ? 'Requested' : 'Connect'}</button>`;
  }
  if (v === 'rail') return `<span class="add ${con ? 'ok' : ''}" ${a} ${con || pend ? '' : `data-act="connect" data-uid="${u.id}"`}>${icon(con ? 'check' : pend ? 'clock' : 'plus', 10, 3.2)}</span>`;
  if (v === 'big') {
    if (con) return `<button class="btn g" data-act="connmenu" data-uid="${u.id}" ${a}>${icon('usercheck', 18)} Connected</button>`;
    return `<button class="btn ${pend && !inc ? 'g' : 'w'}" data-act="connect" data-uid="${u.id}" ${a}>${icon(pend && !inc ? 'clock' : 'userplus', 18)} ${inc ? 'Accept' : pend ? 'Requested' : 'Connect'}</button>`;
  }
  if (v === 'card') {
    if (con) return `<button class="btn gl" data-act="dm" data-uid="${u.id}" ${a}>${icon('send', 15)} Message</button>`;
    return `<button class="btn ${pend && !inc ? 'gl' : 'w'}" data-act="connect" data-uid="${u.id}" ${a}>${icon(pend && !inc ? 'clock' : 'userplus', 15)} ${inc ? 'Accept' : pend ? 'Sent' : 'Connect'}</button>`;
  }
  return '';
}
function patchPost(id) {
  const p = api.post(id); if (!p) return;
  for (const el of $$(`[data-pp="${id}"]`)) {
    const k = el.dataset.k, v = el.dataset.v;
    const html = k === 'spark' ? sparkBtn(p, v) : k === 'save' ? saveBtn(p, v) : cmtBtn(p, v);
    const t = document.createElement('div'); t.innerHTML = html; el.replaceWith(t.firstElementChild);
  }
}
function patchUser(id) {
  const u = api.user(id);
  for (const el of $$(`[data-cn="${id}"]`)) { const t = document.createElement('div'); t.innerHTML = connectBtn(u, el.dataset.v) || '<span></span>'; const n = t.firstElementChild; if (n.outerHTML !== el.outerHTML) n.classList.add('swap'); el.replaceWith(n); }
}

// ---------- UI state ----------
const ui = {fyScroll: 0, exploreW: 'all', threadsF: 'all', inboxF: 'all', afterMode: 'globe', afterF: 'everyone', profTab: {}, worldTab: {}, sel: null, drafts: {}, ob: null, lastRoute: ''};
let globe = null;

function route() {
  const h = location.hash.slice(1) || '/foryou';
  const [path, qs] = h.split('?');
  return {p: path.split('/').filter(Boolean).map(decodeURIComponent), q: new URLSearchParams(qs || ''), key: h};
}
function setAmb(url) { const a = $('#amb'); if (a) a.style.backgroundImage = url ? `url("${url}")` : 'none'; }

// ---------- chrome ----------
function nav(r) {
  const p = r.p[0];
  const home = ['foryou', 'connects', 'explore', 'search', 'watch'].includes(p), inbox = ['inbox', 'requests', 'activity'].includes(p);
  const n = api.unreadTotal() + api.incoming().length + api.unreadNotifs();
  const it = (href, ic, lbl, on, badge = 0) => `<a href="${href}" class="${on ? 'on' : ''}">${icon(on ? ic + 'f' in I ? ic + 'f' : ic : ic, 23, on ? 2 : 1.7)}<span>${lbl}</span>${badge ? `<span class="badge" data-badge>${badge > 99 ? '99+' : badge}</span>` : '<span class="badge" data-badge hidden></span>'}</a>`;
  return `<nav class="nav glass" aria-label="Main">
    ${it('#/foryou', home ? 'homef' : 'home', 'Home', home)}${it('#/threads', p === 'threads' ? 'threadsf' : 'threads', 'Threads', p === 'threads')}
    <button class="plus" data-act="plus" aria-label="Create">${icon('plus', 24, 2.4)}</button>
    ${it('#/afters', p === 'afters' ? 'calf' : 'cal', 'Afters', p === 'afters')}${it('#/inbox', inbox ? 'sendf' : 'send', 'Inbox', inbox, n)}</nav>`;
}
function topTabs(cur, over = false) {
  const me = api.me();
  return `<header class="top ${over ? 'over' : ''}">
    <a class="me" href="#/u/${esc(me.handle.toLowerCase())}" aria-label="Your profile">${av(me, 36)}</a>
    <nav class="tabs3">${[['connects', 'Connects'], ['foryou', 'For You'], ['explore', 'Explore']].map(([k, l]) => `<a href="#/${k}" class="${cur === k ? 'on' : ''}">${l}</a>`).join('')}</nav>
    <a class="ib" href="${cur === 'foryou' ? '#/search' : '#/explore?focus=1'}" aria-label="Search">${icon('search', 22, 2)}</a></header>`;
}
function bar(title, {right = '', over = false, back = true} = {}) {
  return `<header class="bar ${over ? 'over' : ''}">${back ? `<button class="ib" data-act="back" aria-label="Back">${icon('back', 22, 2)}</button>` : '<span style="width:40px"></span>'}<div class="t">${title}</div>${right || '<span style="width:40px"></span>'}</header>`;
}
function empty(ic, h, p, btn = '') { return `<div class="empty"><div class="i">${icon(ic, 30)}</div><h2>${h}</h2><p>${p}</p>${btn}</div>`; }
function updateBadges() {
  const n = api.unreadTotal() + api.incoming().length + api.unreadNotifs();
  $$('[data-badge]').forEach(b => { const inbox = b.closest('a')?.getAttribute('href') === '#/inbox'; if (!inbox) return; b.hidden = !n; b.textContent = n > 99 ? '99+' : n; });
  document.title = (n ? `(${n}) ` : '') + 'Kite';
}

// ---------- For You ----------
function slide(p) {
  const u = api.user(p.author), w = world(p.world), m = api.mutuals(u.id).length;
  const img = src(p.image), bgImg = img || src(u.portrait) || src(u.avatar);
  const meta = [u.role, u.city, u.id === db.me ? 'Your post' : m ? `${m} mutual${m > 1 ? 's' : ''}` : (api.isConnected(u.id) ? 'Connected' : '')].filter(Boolean).join(' · ');
  return `<section class="slide" data-pid="${p.id}" data-img="${bgImg}">
    ${img ? `<img class="bg" src="${img}" alt="" loading="lazy" decoding="async">` : `<div class="bgblur" style="${bgImg ? `background-image:url('${bgImg}')` : `background:radial-gradient(120% 80% at 20% 15%,${w?.color || '#5aa9ff'}55,transparent 60%),radial-gradient(90% 70% at 90% 90%,#8b5cf644,transparent 60%)`}"></div><div class="ttext"><p><span class="q">“</span>${linkify(p.text)}</p></div>`}
    <div class="shade"></div>
    <div class="rail">
      <div class="who">${uLink(u, av(u, 38))}${api.isConnected(u.id) || u.id === db.me ? '' : connectBtn(u, 'rail')}</div>
      ${sparkBtn(p, 'rail')}${cmtBtn(p, 'rail')}${saveBtn(p, 'rail')}
      <button class="ra" data-act="why" data-id="${p.id}" aria-label="More"><span class="ic">${icon('mMore', 22)}</span></button>
    </div>
    <div class="info" data-act="expand">
      <div class="nm">${uLink(u, esc(u.name))}${vf(u, 14)}${u.id === db.me || api.isConnected(u.id) ? '' : `<span class="dotsep">·</span>${connectBtn(u, 'text')}`}</div>
      ${img && p.text ? `<div class="cap">${linkify(p.text)}</div>` : ''}
      <div class="more"><div>
        <div class="meta">${esc(meta)}</div>
        ${w || p.eventId ? `<div class="row">${w ? worldChip(w.id) : ''}${p.eventId ? eventChip(p.eventId) : ''}</div>` : ''}
      </div></div>
    </div>
    <div class="prog"><i></i></div>
  </section>`;
}
function viewForYou() {
  const items = api.forYou().slice(0, 40);
  const end = `<section class="slide fy-empty"><div><div class="empty" style="padding:0"><div class="i">${icon('check', 30, 2.2)}</div><h2>You're all caught up</h2><p>Find more people and Afters in Explore.</p><a class="btn w lg" href="#/explore">Explore</a></div></div></section>`;
  return {html: topTabs('foryou', true) + `<div class="fy">${items.map(slide).join('')}${end}</div>`, after: () => setupFY('fy'), live: true};
}
// ---------- For You search (its own page) and the full-screen results viewer ----------
function searchPosts(q) {
  const ql = q.trim().toLowerCase().replace(/^[@#]/, ''); if (!ql) return [];
  return api.topLevel().filter(p => {
    const u = api.user(p.author), w = world(p.world), e = p.eventId && api.event(p.eventId);
    return [p.text, u?.name, u?.handle, u?.city, w?.name, e?.title].join(' ').toLowerCase().includes(ql);
  }).sort((a, b) => api.sparkCount(b) - api.sparkCount(a));
}
function viewSearch(r) {
  const q = r.q.get('q') || '';
  return {html: `<div class="page"><div class="sbar">
      <button class="ib" data-act="back" aria-label="Back">${icon('back', 22, 2)}</button>
      <form class="search" data-form="fysearch">${icon('search', 18, 2)}<input id="fq" name="q" value="${esc(q)}" placeholder="Search For You" autocomplete="off" enterkeyhint="search">${q ? `<button type="button" class="clr" data-act="fqclear" aria-label="Clear">${icon('x', 15, 2.4)}</button>` : ''}</form>
    </div><div id="fres">${searchBody(q)}</div></div>`, after: () => { if (!q) $('#fq')?.focus(); }};
}
function searchBody(q) {
  if (!q.trim()) {
    const recent = api.prefs().recent || [];
    const mine = api.me().interests.map(world).filter(Boolean);
    const tags = ['run club', 'fit check', 'golden hour', 'founder night', 'coffee', 'aurora'];
    return `${recent.length ? `<div class="sec"><h2>Recent</h2><button class="lnk" data-act="fqclearall">Clear</button></div>${recent.map(t => `<div class="srow2" data-act="fqgo" data-q="${esc(t)}">${icon('clock', 19)}<span>${esc(t)}</span><button class="x" data-act="fqdel" data-q="${esc(t)}" aria-label="Remove">${icon('x', 15, 2.2)}</button></div>`).join('')}` : ''}
      <div class="sec"><h2>Your worlds</h2></div><div class="chips" style="flex-wrap:wrap;padding-bottom:4px">${mine.map(w => `<button class="chip" data-act="fqgo" data-q="${esc(w.name)}"><span class="dot" style="background:${w.color}"></span>${esc(w.name)}</button>`).join('')}</div>
      <div class="sec"><h2>Trending</h2></div>${tags.map((t, i) => `<div class="srow2" data-act="fqgo" data-q="${esc(t)}"><span class="rk">${i + 1}</span><span>${esc(t)}</span>${icon('ext', 16)}</div>`).join('')}`;
  }
  const res = searchPosts(q);
  if (!res.length) return empty('search', `No posts for “${esc(q)}”`, 'Try a world, a place or a name.');
  return `<div class="lbl" style="padding-top:2px">${res.length} post${res.length > 1 ? 's' : ''}</div><div class="rgrid">${res.map((p, i) => {
    const u = api.user(p.author), img = src(p.image);
    return `<a class="rtile ${img ? '' : 'text'}" href="#/watch?q=${encodeURIComponent(q)}&i=${i}">${img ? `<img src="${img}" alt="" loading="lazy">` : `<p>${esc(p.text)}</p>`}
      <span class="ft">${av(u, 18)}<span class="nm">${esc(first(u))}</span><span class="sp">${icon('mSpark', 13, 2)}${fmtN(api.sparkCount(p))}</span></span></a>`;
  }).join('')}</div>`;
}
function remember(q) {
  q = q.trim(); if (!q) return;
  const pr = api.prefs(); pr.recent = [q, ...(pr.recent || []).filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 8); save();
}
function viewWatch(r) {
  const q = r.q.get('q') || '', i = +r.q.get('i') || 0, res = searchPosts(q);
  return {html: `<header class="top over wt"><button class="ib" data-act="back" aria-label="Back">${icon('back', 22, 2)}</button>
      <a class="qpill glass" href="#/search?q=${encodeURIComponent(q)}">${icon('search', 15, 2.2)}<span>${esc(q)}</span></a><span style="width:40px"></span></header>
    <div class="fy">${res.map(slide).join('') || `<section class="slide fy-empty"><div>${empty('search', 'Nothing here', '')}</div></section>`}</div>`,
    after: () => setupFY('w:' + q, i), live: true};
}

let fyObs = null, fyAct = null, fyT0 = 0, fyRaf = 0, fyTap = {t: 0, el: null};
function setupFY(key = 'fy', start = 0) {
  const sc = $('.fy'); if (!sc) return;
  ui.scroll ||= {};
  sc.scrollTop = ui.scroll[key] ?? (key === 'fy' ? ui.fyScroll : start * sc.clientHeight);
  sc.addEventListener('scroll', () => { ui.scroll[key] = sc.scrollTop; if (key === 'fy') ui.fyScroll = sc.scrollTop; }, {passive: true});
  // Mouse wheel / trackpad: one smooth page per gesture instead of jittery snapping.
  let lockUntil = 0;
  sc.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) < 3 || e.ctrlKey) return;
    e.preventDefault(); const now = performance.now();
    if (now < lockUntil) { lockUntil = Math.max(lockUntil, now + 160); return; } // still the same gesture / momentum
    lockUntil = now + 650;
    sc.scrollTo({top: (Math.round(sc.scrollTop / sc.clientHeight) + Math.sign(e.deltaY)) * sc.clientHeight, behavior: 'smooth'});
  }, {passive: false});
  fyObs?.disconnect(); fyAct = null;
  fyObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio >= .6) fyActivate(e.target); }), {root: sc, threshold: [.6]});
  $$('.slide', sc).forEach(s => fyObs.observe(s));
  cancelAnimationFrame(fyRaf);
  const tick = () => {
    if (!sc.isConnected) { fyLeave(); return; }
    if (fyAct) { const b = fyAct.querySelector('.prog i'); if (b) b.style.width = Math.min(100, (performance.now() - fyT0) / 80) + '%'; }
    fyRaf = requestAnimationFrame(tick);
  };
  fyRaf = requestAnimationFrame(tick);
}
function fyActivate(s) {
  if (fyAct === s) return; fyLeave(); fyAct = s; fyT0 = performance.now();
  if (s.dataset.img) setAmb(s.dataset.img);
}
function fyLeave() {
  if (!fyAct) return;
  const dt = performance.now() - fyT0, p = api.post(fyAct.dataset.pid);
  if (p?.world && db.me) api.bump(p.world, dt < 1200 ? -.15 : Math.min(dt / 8000, 1) * .6);
  const b = fyAct.querySelector('.prog i'); if (b) b.style.width = '0';
  fyAct = null;
}
function burst(x, y, host) {
  const b = document.createElement('div'); b.className = 'burst'; b.style.left = x + 'px'; b.style.top = y + 'px';
  b.innerHTML = icon('sparkf', 110, 0); host.appendChild(b); setTimeout(() => b.remove(), 900);
}

// ---------- Connects ----------
function storiesRow() {
  const me = api.me(), st = api.stories(), by = {};
  for (const s of st) (by[s.author] ||= []).push(s);
  const conns = api.connectsOf(me.id);
  const ring = (u, list, label) => `<button class="st" data-act="story" data-uid="${u.id}"><span class="ring ${list?.some(s => !api.seen(s.id)) ? 'new' : ''}"><span class="in">${av(u, 60)}</span></span><span class="nm">${esc(label || first(u))}</span></button>`;
  const order = conns.filter(c => by[c]).sort((a, b) => (by[a].every(s => api.seen(s.id)) - by[b].every(s => api.seen(s.id))));
  const rest = conns.filter(c => !by[c]);
  return `<div class="srow">
    <button class="st" data-act="qr"><span class="qr">${icon('qr', 24)}</span><span class="nm">My QR</span></button>
    ${by[me.id] ? ring(me, by[me.id], 'Your story') : `<button class="st" data-act="newstory"><span class="ring"><span class="in">${av(me, 60)}</span><span class="plus">${icon('plus', 13, 3)}</span></span><span class="nm">Your story</span></button>`}
    ${order.map(c => ring(api.user(c), by[c])).join('')}
    ${rest.map(c => `<a class="st" href="#/u/${api.user(c).handle}"><span class="ring" style="background:var(--s3)"><span class="in">${av(api.user(c), 60)}</span></span><span class="nm">${esc(first(api.user(c)))}</span></a>`).join('')}
  </div>`;
}
function feedCard(p, ctxLine) {
  const u = api.user(p.author), e = api.edge(u.id, db.me), img = src(p.image);
  const sub = ctxLine || [u.role, e ? `met at ${e.ctx}` : u.city, rel(p.created)].filter(Boolean).join(' · ');
  return `<article class="card" data-open="${p.id}">
    <div class="ch">${uLink(u, av(u, 42))}<div class="who"><div class="nm">${uLink(u, esc(u.name))}${vf(u)}</div><div class="sub">${esc(sub)}</div></div>
      <button class="ib" data-act="why" data-id="${p.id}" aria-label="More">${icon('more', 20)}</button></div>
    ${img ? `<div class="media" data-dbl="${p.id}"><img src="${img}" alt="" loading="lazy" decoding="async">${p.text ? `<div class="cap">${linkify(p.text)}</div>` : ''}</div>` : `<div class="ptext">${linkify(p.text)}</div>`}
    ${p.eventId && api.event(p.eventId) ? afterMini(api.event(p.eventId)) : ''}
    <div class="cf">${sparkBtn(p, 'act')}${cmtBtn(p, 'act')}${saveBtn(p, 'nocount')}<span class="sp"></span>
      ${u.id !== db.me ? (api.isConnected(u.id) ? `<button class="btn w sm" data-act="dm" data-uid="${u.id}">Message</button>` : connectBtn(u, 'pill')) : ''}</div>
  </article>`;
}
function afterMini(e) {
  const w = when(e.start), k = api.knownGoing(e).length;
  return `<div class="after-mini" data-href="#/a/${e.id}"><div class="datetile"><small>${w.dow}</small><b>${w.day}</b></div>
    <div style="flex:1;min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.title)}</b><span class="mute" style="font-size:13px">${w.time} · ${esc(e.place)} · ${api.goingCount(e)} going${k ? ` · ${k} you know` : ''}</span></div>
    ${icon('chev', 18)}</div>`;
}
function viewConnects() {
  const me = api.me(), conns = new Set(api.connectsOf(me.id));
  const posts = api.topLevel().filter(p => conns.has(p.author) || p.author === me.id).sort((a, b) => b.created - a.created);
  const evs = api.upcoming().filter(e => e.going.some(g => conns.has(g)) && !api.isGoing(e)).slice(0, 3);
  let html = '', ei = 0;
  posts.slice(0, 60).forEach((p, i) => {
    html += feedCard(p);
    if ((i === 1 || i === 5 || i === 10) && evs[ei]) {
      const e = evs[ei++], k = api.knownGoing(e), hu = api.user(k[0]);
      html += `<article class="card" style="padding:14px"><div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><div class="avs">${k.slice(0, 3).map(x => av(api.user(x), 26)).join('')}</div>
        <span style="font-size:15px"><b>${esc(first(hu))}</b>${k.length > 1 ? ` and ${k.length - 1} other${k.length > 2 ? 's' : ''}` : ''} ${k.length > 1 ? 'are' : 'is'} going</span></div>
        <div class="media" data-href="#/a/${e.id}" style="margin:0"><img src="${src(e.cover)}" alt="" style="aspect-ratio:16/10" loading="lazy"><div class="cap"><span class="when">${whenLabel(e.start)}</span><b style="display:block;font-size:20px;letter-spacing:-.01em;margin-top:2px">${esc(e.title)}</b><span class="mute">${esc(e.place)}</span></div></div>
        <div style="display:flex;gap:8px;margin-top:12px"><button class="btn w" style="flex:1" data-act="going" data-id="${e.id}">I'm going</button><a class="btn g" style="flex:1" href="#/a/${e.id}">Details</a></div></article>`;
    }
  });
  const body = conns.size ? (html || empty('users', 'Nothing yet', 'When your connects post, it shows up here.')) :
    empty('qr', 'Connect with people you meet', 'Share your QR at your next After, or find people in Explore.', '<button class="btn w lg" data-act="qr">Show my QR</button>');
  return {html: `<div class="page">${topTabs('connects')}${storiesRow()}${body}</div>`};
}

// ---------- Explore ----------
function acard(e) {
  const k = api.knownGoing(e), g = e.going.slice(0, 3);
  return `<div class="acard" data-href="#/a/${e.id}"><div class="cv"><img src="${src(e.cover)}" alt="" loading="lazy"></div><div class="bd">
    <div class="when">${whenLabel(e.start)}</div><h3>${esc(e.title)}</h3><div class="pl">${esc(e.place)} · hosted by ${esc(first(api.user(e.host)))}</div>
    <div class="going"><div class="avs">${g.map(x => av(api.user(x), 24)).join('')}</div>${api.goingCount(e)} going${k.length ? ` · ${k.length} you know` : ''}</div></div></div>`;
}
function pcard(u) {
  const m = api.mutuals(u.id).length;
  return `<div class="pcard" data-href="#/u/${u.handle}"><img src="${src(u.portrait) || src(u.avatar) || art('u-' + u.handle)}" alt="" loading="lazy"><div class="bd">
    <b>${esc(first(u))}${vf(u, 16)}</b><div class="r">${icon('pin', 13, 2)}${esc(u.city)}${m ? ` · ${m} mutual${m > 1 ? 's' : ''}` : ''}</div>
    <div class="btns">${connectBtn(u, 'card')}${api.isConnected(u.id) ? '' : `<button class="btn gl" data-act="dm" data-uid="${u.id}">${icon('send', 15)}</button>`}</div></div></div>`;
}
function tile(p) {
  const u = api.user(p.author), img = src(p.image);
  if (!img) return `<div class="tile text" data-href="#/p/${p.id}"><p>${esc(p.text)}</p><div class="u" style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--mute)">${av(u, 20)}${esc(first(u))}</div></div>`;
  const h = [118, 140, 125, 150, 132][p.id.charCodeAt(3) % 5];
  return `<div class="tile" data-href="#/p/${p.id}"><img src="${img}" alt="" style="aspect-ratio:100/${h}" loading="lazy"><div class="ov"><div class="u">${av(u, 20)}${esc(first(u))}</div>${p.text ? `<p>${esc(p.text)}</p>` : ''}</div></div>`;
}
function suggestPeople() {
  const me = api.me(), my = cityLL(me.city);
  return Object.values(db.users).filter(u => u.id !== me.id && !api.isConnected(u.id) && !api.prefs().muted[u.id]).map(u => {
    const shared = (u.interests || []).filter(i => me.interests.includes(i)).length;
    return [api.mutuals(u.id).length * 2 + shared + (distKm(my, cityLL(u.city)) < 80 ? 2 : 0), u];
  }).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
function viewExplore(r) {
  const q = r.q.get('q') || '', W = ui.exploreW;
  const chips = `<div class="chips">${[['all', 'All'], ...WORLDS.map(w => [w.id, w.name])].map(([k, l]) => `<button class="chip ${W === k ? 'on' : ''}" data-act="xw" data-w="${k}">${esc(l)}</button>`).join('')}</div>`;
  const me = api.me(), hr = new Date().getHours(), tod = hr < 5 ? 'Up late' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const html = `<div class="page">${topTabs('explore')}
    ${q ? '' : `<div class="greet"><div class="kick">${tod}</div><h1>Where shall we <em>wander</em>, ${esc(first(me))}?</h1><div class="loc">${icon('nav', 13, 2.2)}${esc(me.city)}</div></div>`}
    ${q ? '' : weekVault()}
    <form class="search" data-form="search">${icon('search', 19, 2)}<input id="xq" name="q" value="${esc(q)}" placeholder="Search people, worlds, Afters" autocomplete="off" enterkeyhint="search"></form>
    ${chips}<div id="xres">${exploreBody(q, W)}</div></div>`;
  return {html, after: () => { if (r.q.get('focus')) $('#xq')?.focus(); }};
}
function weekVault() {
  const wk = api.upcoming().filter(e => e.start - Date.now() < 7 * DAY), mine = wk.filter(e => api.isGoing(e));
  const next = (mine.length ? mine : wk).slice(0, 2);
  return vault({label: 'This week near you', pill: wk.some(e => e.start < Date.now()) ? 'Live now' : mine.length ? `${mine.length} going` : '', pillKind: 'live',
    big: `<a class="vbig" href="#/afters">${bigNum(wk.length, wk.length === 1 ? 'After' : 'Afters')}</a>`,
    stack: next.map(e => { const w = when(e.start); return {href: '#/a/' + e.id, l: `<em class="dt">${w.dow} ${w.day}</em>${esc(e.title)}`, r: `${api.goingCount(e)} GOING`}; })});
}
function exploreBody(q, W) {
  const me = api.me(), my = cityLL(me.city);
  if (q.trim()) {
    const ql = q.trim().toLowerCase().replace(/^[@#]/, '');
    const people = Object.values(db.users).filter(u => u.id !== me.id && (u.name + ' ' + u.handle + ' ' + u.role + ' ' + u.org + ' ' + u.city).toLowerCase().includes(ql));
    const worlds = WORLDS.filter(w => w.name.toLowerCase().includes(ql) || w.id.includes(ql));
    const evs = api.upcoming().filter(e => (e.title + ' ' + e.place + ' ' + e.city).toLowerCase().includes(ql));
    const posts = api.topLevel().filter(p => (p.text || '').toLowerCase().includes(ql)).slice(0, 30);
    if (!people.length && !worlds.length && !evs.length && !posts.length) return empty('search', `No results for “${esc(q)}”`, 'Try a name, a city or something like “run club”.');
    return (people.length ? `<div class="sec"><h2>People</h2></div>${people.slice(0, 6).map(u => `<div class="rowu" data-href="#/u/${u.handle}">${av(u, 46)}<div class="b"><b>${esc(u.name)}${vf(u)}</b><span>${esc(headline(u))} · ${esc(u.city)}</span></div>${connectBtn(u, 'pill')}</div>`).join('')}` : '') +
      (worlds.length ? `<div class="sec"><h2>Worlds</h2></div><div class="hscroll">${worlds.map(wcard).join('')}</div>` : '') +
      (evs.length ? `<div class="sec"><h2>Afters</h2></div><div class="hscroll">${evs.map(acard).join('')}</div>` : '') +
      (posts.length ? `<div class="sec"><h2>Posts</h2></div><div class="masonry">${posts.map(tile).join('')}</div>` : '');
  }
  const inW = x => W === 'all' || x.world === W;
  const evs = api.upcoming().filter(inW).sort((a, b) => distKm(my, [a.lat, a.lon]) / 50 + (a.start - Date.now()) / DAY - distKm(my, [b.lat, b.lon]) / 50 - (b.start - Date.now()) / DAY);
  const people = suggestPeople().filter(u => W === 'all' || u.interests.includes(W)).slice(0, 8);
  const posts = api.topLevel().filter(inW).filter(p => p.kind === 'photo' || W !== 'all').sort((a, b) => (api.sparkCount(b) / (1 + (Date.now() - b.created) / DAY)) - (api.sparkCount(a) / (1 + (Date.now() - a.created) / DAY))).slice(0, 24);
  return (evs.length ? `<div class="sec"><h2>Afters near you</h2><a href="#/afters">See all</a></div><div class="hscroll">${evs.map(acard).join('')}</div>` : '') +
    (people.length ? `<div class="sec"><h2>People you might know</h2></div><div class="hscroll">${people.map(pcard).join('')}</div>` : '') +
    (W === 'all' ? `<div class="sec"><h2>Worlds</h2></div><div class="hscroll">${WORLDS.map(wcard).join('')}</div>` : '') +
    `<div class="sec"><h2>Trending near you</h2></div>${posts.length ? `<div class="masonry">${posts.map(tile).join('')}</div>` : empty('spark', 'Quiet here', 'Be the first to post in this world.')}`;
}
function wcard(w) {
  const joined = api.me().interests.includes(w.id);
  return `<a class="wcard" href="#/w/${w.id}"><img src="${src(w.cover)}" alt="" loading="lazy">${joined ? '<small>Joined</small>' : ''}<b>${esc(w.name)}</b></a>`;
}

// ---------- Threads ----------
function threadList() {
  const F = ui.threadsF, q = (ui.threadsQ || '').trim().toLowerCase().replace(/^[@#]/, ''), conns = new Set(api.connectsOf(db.me));
  let list = api.topLevel().filter(p => p.kind === 'thread');
  if (F === 'connects') list = list.filter(p => conns.has(p.author) || p.author === db.me);
  else if (F !== 'all') list = list.filter(p => p.world === F);
  if (q) list = list.filter(p => { const u = api.user(p.author); return [p.text, u?.name, u?.handle, world(p.world)?.name].join(' ').toLowerCase().includes(q); });
  return list.sort((a, b) => (b.created - a.created) + (api.commentCount(b.id) - api.commentCount(a.id)) * HOUR);
}
function ago(t) {
  const d = Date.now() - t;
  if (d < HOUR) return Math.max(1, Math.floor(d / MIN)) + (Math.floor(d / MIN) === 1 ? ' minute ago' : ' minutes ago');
  if (d < DAY) return Math.floor(d / HOUR) + (Math.floor(d / HOUR) === 1 ? ' hour ago' : ' hours ago');
  if (d < 7 * DAY) return Math.floor(d / DAY) + (Math.floor(d / DAY) === 1 ? ' day ago' : ' days ago');
  return new Date(t).toLocaleDateString(undefined, {day: 'numeric', month: 'long'});
}
function igPost(p) {
  const u = api.user(p.author), img = src(p.image), w = world(p.world), reps = api.replies(p.id), n = api.sparkCount(p);
  const sparkers = p.sparks.filter(x => x !== db.me).map(api.user).filter(Boolean), by = sparkers.find(x => api.isConnected(x.id)) || sparkers[0];
  const on = api.sparked(p.id), sv = api.saved(p.id);
  return `<article class="ig" data-pid="${p.id}">
    <header>${uLink(u, av(u, 34))}<div class="who"><div class="nm">${uLink(u, esc(u.handle))}${vf(u, 13)}${!api.isConnected(u.id) && u.id !== db.me ? `<span class="dotsep">·</span>${connectBtn(u, 'text')}` : ''}</div>${w ? `<a class="sub" href="#/w/${w.id}">${esc(w.name)}</a>` : ''}</div>
      <button class="ib s" data-act="why" data-id="${p.id}" aria-label="More">${icon('mMore', 20)}</button></header>
    ${img ? `<div class="igm" data-dbl="${p.id}"><img src="${img}" alt="" loading="lazy"></div>` : `<div class="igt" data-dbl="${p.id}" style="--wc:${w?.color || '#8b8b99'}"><p>${linkify(p.text)}</p></div>`}
    <div class="iga"><button class="${on ? 'on' : ''}" data-act="igspark" data-id="${p.id}" aria-label="Spark">${icon(on ? 'mSparkF' : 'mSpark', 25, 1.7)}</button>
      <button data-act="comments" data-id="${p.id}" aria-label="Reply">${icon('mCmt', 24, 1.7)}</button>
      <button data-act="share" data-id="${p.id}" aria-label="Share">${icon('send', 23, 1.7)}</button><span class="sp"></span>
      <button class="${sv ? 'on sv' : ''}" data-act="igsave" data-id="${p.id}" aria-label="Save">${icon(sv ? 'mSaveF' : 'mSave', 24, 1.7)}</button></div>
    <div class="igb">
      ${n ? `<div class="likes">${by ? `${av(by, 18)}Sparked by <b>${esc(by.handle)}</b>${n > 1 ? ` and <b>${fmtN(n - 1)} others</b>` : ''}` : `<b>${fmtN(n)} spark${n > 1 ? 's' : ''}</b>`}</div>` : ''}
      ${img && p.text ? `<p class="cap"><b>${esc(u.handle)}</b> ${linkify(p.text)}</p>` : ''}
      ${reps.length > 2 ? `<a class="all" href="#/p/${p.id}">View all ${reps.length} replies</a>` : ''}
      ${reps.slice(-2).map(r => { const ru = api.user(r.author); return ru ? `<p class="rp"><b>${esc(ru.handle)}</b> ${linkify(r.text)}</p>` : ''; }).join('')}
      <button class="addr" data-act="comments" data-id="${p.id}">${av(api.me(), 22)}<span>Add a reply…</span></button>
      <time>${ago(p.created)}</time>
    </div></article>`;
}
function viewThreads() {
  const F = ui.threadsF, q = ui.threadsQ || '';
  const chips = `<div class="chips" style="margin-bottom:4px">${[['all', 'All'], ['connects', 'Connects'], ...WORLDS.map(w => [w.id, w.name])].map(([k, l]) => `<button class="chip ${F === k ? 'on' : ''}" data-act="tf" data-f="${k}">${esc(l)}</button>`).join('')}</div>`;
  return {html: `<div class="page"><div class="hdr"><h1>Threads</h1><button class="ib s" data-act="newthread" aria-label="New thread">${icon('pen', 20)}</button></div>
    <form class="search" data-form="tsearch">${icon('search', 18, 2)}<input id="tq" value="${esc(q)}" placeholder="Search threads" autocomplete="off" enterkeyhint="search">${q ? `<button type="button" class="clr" data-act="tqclear" aria-label="Clear">${icon('x', 15, 2.4)}</button>` : ''}</form>
    ${chips}<div id="tlist">${threadsBody()}</div></div>`};
}
function threadsBody() {
  const list = threadList();
  if (!list.length) return ui.threadsQ ? empty('search', `No threads for “${esc(ui.threadsQ)}”`, 'Try another word or world.') : empty('threads', 'No threads yet', 'Start one. Ask a question, share a take.', '<button class="btn w lg" data-act="newthread">Start a thread</button>');
  return list.map(igPost).join('');
}
function patchIg(id) {
  const el = $(`.ig[data-pid="${id}"]`), p = api.post(id); if (!el || !p) return;
  const t = document.createElement('div'); t.innerHTML = igPost(p); const n = t.firstElementChild;
  for (const k of ['.iga', '.igb']) el.querySelector(k).replaceWith(n.querySelector(k));
}

// ---------- post detail ----------
function viewPost(id) {
  const p = api.post(id);
  if (!p) return {html: `<div class="page">${bar('Post')}${empty('x', 'Post not found', 'It may have been deleted.', '<a class="btn w" href="#/foryou">Home</a>')}</div>`};
  const u = api.user(p.author), img = src(p.image), parent = p.replyTo ? api.post(p.replyTo) : null;
  const reps = api.replies(id);
  const html = `<div class="page" style="padding-bottom:110px">${img ? '' : bar(p.kind === 'thread' ? 'Thread' : 'Post', {right: `<button class="ib" data-act="why" data-id="${p.id}">${icon('more', 22)}</button>`})}
    ${img ? `${bar('', {over: true, right: `<button class="ib" data-act="why" data-id="${p.id}">${icon('more', 22)}</button>`})}<div class="pd-media" data-dbl="${p.id}"><img src="${img}" alt="" data-act="lightbox"><div class="ov">${p.world ? worldChip(p.world) : ''} ${p.eventId ? eventChip(p.eventId) : ''}</div></div>` : ''}
    ${parent ? `<a class="rowu" href="#/p/${parent.id}" style="padding-top:12px;color:var(--mute)">${icon('back', 16)}<span style="font-size:13px">Replying to ${esc(api.user(parent.author)?.name)}</span></a>` : ''}
    <div class="pd-body"><div class="who">${uLink(u, av(u, 44))}<div class="tx"><b>${uLink(u, esc(u.name))}${vf(u)}</b><span>${esc([headline(u), rel(p.created)].filter(Boolean).join(' · '))}</span></div>${connectBtn(u, 'pill')}</div>
      ${p.text ? `<div class="ptxt ${img ? '' : 'big'}">${linkify(p.text)}</div>` : ''}
      ${!img && (p.world || p.eventId) ? `<div style="display:flex;gap:8px;margin-top:12px">${p.world ? worldChip(p.world, '') : ''}${p.eventId ? eventChip(p.eventId) : ''}</div>` : ''}</div>
    <div class="pd-acts">${sparkBtn(p, 'act')}${cmtBtn(p, 'act')}${saveBtn(p, 'act')}<span class="sp"></span><button class="act" data-act="share" data-id="${p.id}">${icon('share', 20)}</button></div>
    <div id="replies">${repliesHTML(id)}</div></div>
    <form class="composer-bar" data-form="reply" data-id="${id}" style="position:fixed;left:0;right:0;bottom:0;max-width:var(--col);margin:0 auto;z-index:30">
      ${av(api.me(), 34)}<div class="field"><textarea id="ta-reply" data-draft="reply-${id}" rows="1" placeholder="Add a comment…">${esc(ui.drafts['reply-' + id] || '')}</textarea></div>
      <button class="ib send" type="submit" aria-label="Send">${icon('send', 19, 2)}</button></form>`;
  return {html, amb: img || src(u.avatar), nonav: true};
}
function repliesHTML(id) {
  const reps = api.replies(id);
  if (!reps.length) return `<div class="lockn">${icon('cmt', 16)} No comments yet. Start the conversation.</div>`;
  return reps.map(r => {
    const u = api.user(r.author); if (!u) return '';
    return `<div class="reply ${r.author === db.me ? 'mine' : ''}">${uLink(u, av(u, 34))}<div class="b"><div class="h"><b>${esc(u.name)}${vf(u, 13)}</b><span>${rel(r.created)}</span></div><p>${linkify(r.text)}</p>
      <div class="ra"><button class="${api.sparked(r.id) ? 'on' : ''}" data-act="spark" data-id="${r.id}">${icon(api.sparked(r.id) ? 'sparkf' : 'spark', 14)} ${api.sparkCount(r) || ''}</button><button data-act="replyto" data-h="${esc(u.handle)}">Reply</button>${r.author === db.me ? `<button data-act="delreply" data-id="${r.id}">Delete</button>` : ''}</div></div></div>`;
  }).join('');
}

// ---------- profile ----------
function viewProfile(r) {
  const u = api.byHandle(r.p[1] || '');
  if (!u) return {html: `<div class="page">${bar('')}${empty('users', 'Account not found', 'Try searching for someone else.', '<a class="btn w" href="#/explore">Explore</a>')}</div>`};
  const me = u.id === db.me, tab = ui.profTab[u.id] || 'posts';
  const e = api.edge(u.id, db.me), mut = api.mutuals(u.id);
  const hosted = api.hosted(u.id).length;
  const glow = src(u.portrait) || src(u.avatar);
  let content = '';
  if (tab === 'posts' || tab === 'threads' || tab === 'saved') {
    let ps = tab === 'saved' ? api.savedPosts() : Object.values(db.posts).filter(p => p.author === u.id && !p.replyTo && (tab === 'threads' ? p.kind === 'thread' : true));
    ps.sort((a, b) => b.created - a.created);
    content = ps.length ? `<div class="grid3">${ps.map(p => src(p.image) ? `<div class="g" data-href="#/p/${p.id}"><img src="${src(p.image)}" alt="" loading="lazy"><span class="n">${icon('sparkf', 12)}${fmtN(api.sparkCount(p))}</span></div>` : `<div class="g text" data-href="#/p/${p.id}"><p>${esc(p.text)}</p><span class="n">${icon('sparkf', 12)}${fmtN(api.sparkCount(p))}</span></div>`).join('')}</div>`
      : empty(tab === 'saved' ? 'save' : 'image', tab === 'saved' ? 'Nothing saved yet' : me ? 'Share your first post' : 'No posts yet', tab === 'saved' ? 'Tap the bookmark on any post to keep it here.' : me ? 'Photos and threads you post show up here.' : `When ${esc(first(u))} posts, it shows up here.`, me && tab !== 'saved' ? '<button class="btn w" data-act="plus">Create</button>' : '');
  } else {
    const evs = Object.values(db.events).filter(x => x.host === u.id || x.going.includes(u.id)).sort((a, b) => b.start - a.start);
    content = evs.length ? `<div style="padding-top:12px">${evs.map(lcard).join('')}</div>` : empty('cal', 'No Afters yet', me ? 'Host something small. A walk, a coffee, a pickup game.' : 'Afters they host or go to show up here.', me ? '<button class="btn w" data-act="host">Host an After</button>' : '');
  }
  const tabs = me ? [['posts', 'Posts'], ['afters', 'Afters'], ['saved', 'Saved']] : [['posts', 'Posts'], ['afters', 'Afters'], ['threads', 'Threads']];
  const html = `<div class="page">${bar('@' + esc(u.handle), {back: !me || history.length > 1, right: me ? `<a class="ib" href="#/settings" aria-label="Settings">${icon('sliders', 22)}</a>` : `<button class="ib" data-act="usermenu" data-uid="${u.id}">${icon('more', 22)}</button>`})}
    <div class="prof">${glow ? `<div class="glow" style="background-image:url('${glow}')"></div>` : ''}
      <div class="head"><div class="avw">${av(u, 92)}${me ? `<button class="st" data-act="newstory" style="position:absolute;right:-2px;bottom:-2px;width:auto"><span class="plus" style="position:static;width:28px;height:28px">${icon('plus', 15, 3)}</span></button>` : ''}</div>
        <div style="min-width:0"><h1>${esc(first(u))}${vf(u, 22)}</h1>${headline(u) ? `<div class="hl">${esc(headline(u))}</div>` : ''}${u.city ? `<div class="loc">${icon('pin', 13, 2)}${esc(u.city)}</div>` : ''}</div></div>
      ${u.bio ? `<p class="bio">${linkify(u.bio)}</p>` : ''}
      ${u.interests?.length ? `<div class="tags">${u.interests.map(i => worldChip(i, '')).join('')}</div>` : ''}
      ${e ? `<div class="ctx">${icon('usercheck', 17)}<span>Connected · met at <b>${esc(e.ctx)}</b> · ${new Date(e.t).toLocaleDateString(undefined, {month: 'short', year: 'numeric'})}</span></div>` : ''}
      ${vault({label: me ? 'Your network' : 'Network', pill: me ? 'Active' : e ? 'Connected' : api.pendingWith(u.id) ? 'Pending' : '', pillKind: me || e ? 'live' : 'wait',
        big: `<button class="vbig" data-act="connlist" data-uid="${u.id}">${bigNum(api.connectCount(u.id), 'connects')}</button>`,
        stack: [{act: ` data-act="proftab" data-uid="${u.id}" data-tab="posts"`, l: `${icon('sparkf', 16)}${fmtN(api.sparksReceived(u.id))}`, r: 'SPARKS'},
                {act: ` data-act="proftab" data-uid="${u.id}" data-tab="afters"`, l: `${icon('cal', 16, 2.2)}${hosted} hosted`, r: 'AFTERS'}]})}
      ${!me && mut.length ? `<div class="mutuals"><div class="avs">${mut.slice(0, 3).map(x => av(api.user(x), 24)).join('')}</div><span>Connected with ${mut.slice(0, 2).map(x => esc(first(api.user(x)))).join(', ')}${mut.length > 2 ? ` +${mut.length - 2}` : ''}</span></div>` : ''}
      <div class="pbtns">${me ? `<button class="btn g" data-act="editcard">Edit card</button><button class="btn w" data-act="qr">${icon('qr', 18)} Share my QR</button>` : `${connectBtn(u, 'big')}<button class="btn g" data-act="dm" data-uid="${u.id}">${icon('send', 17)} Message</button>`}</div>
    </div>
    <div class="ptabs" style="top:calc(var(--sat) + 56px)">${tabs.map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="proftab" data-uid="${u.id}" data-tab="${k}">${l}</button>`).join('')}</div>
    ${content}</div>`;
  return {html, amb: glow, after: () => { if (r.q.get('c') && !me && !api.isConnected(u.id) && api.pendingWith(u.id)?.from !== db.me) connectPrompt(u, 'scanned their QR'); }};
}
// Glossy black "vault" card: big two-tone number, a status pill, and up to two stacked glowing cards.
function bigNum(n, unit) {
  return `<b class="bn">${Number(n).toLocaleString('en-GB')}<i> ${unit}</i></b>`;
}
function vault({label, pill = '', pillKind = 'live', big, stack = []}) {
  return `<div class="vault"><div class="vh"><span>${label}</span>${pill ? `<span class="vpill ${pillKind}">${pill}</span>` : ''}</div>${big}
    ${stack.length ? `<div class="vstack">${stack.map((c, i) => `<${c.href ? `a href="${c.href}"` : `button${c.act || ''}`} class="vc v${i + 1}"><span class="l">${c.l}</span><span class="r">${c.r}</span></${c.href ? 'a' : 'button'}>`).join('')}</div>` : ''}</div>`;
}
function connectPrompt(u, ctx) {
  sheet(`<div class="who" style="flex-direction:column;text-align:center;padding:10px 0 16px">${av(u, 84)}<div><b style="font-size:20px;margin-top:10px">${esc(u.name)}${vf(u)}</b><span>${esc(headline(u))} · ${esc(u.city)}</span></div></div>
    <button class="btn w lg block" data-act="connect" data-uid="${u.id}" data-ctx="${esc(ctx)}" data-close="1">${icon('userplus', 18)} Connect with ${esc(first(u))}</button>
    <button class="btn g lg block" style="margin-top:8px" data-act="close">Not now</button>`);
}

// ---------- worlds ----------
function viewWorld(id) {
  const w = world(id); if (!w) return {html: `<div class="page">${bar('')}${empty('globe', 'World not found', '')}</div>`};
  const tab = ui.worldTab[id] || 'posts', joined = api.me().interests.includes(id);
  const members = Object.values(db.users).filter(u => u.interests?.includes(id));
  let content;
  if (tab === 'posts') { const ps = api.topLevel().filter(p => p.world === id).sort((a, b) => api.sparkCount(b) - api.sparkCount(a)); content = ps.length ? `<div class="masonry" style="padding-top:14px">${ps.map(tile).join('')}</div>` : empty('spark', 'No posts yet', 'Be the first to post here.'); }
  else if (tab === 'afters') { const es = api.upcoming().filter(e => e.world === id); content = es.length ? `<div style="padding-top:14px">${es.map(lcard).join('')}</div>` : empty('cal', 'No Afters yet', 'Host the first one.', '<button class="btn w" data-act="host">Host an After</button>'); }
  else content = members.map(u => `<div class="rowu" data-href="#/u/${u.handle}">${av(u, 46)}<div class="b"><b>${esc(u.name)}${vf(u)}</b><span>${esc(headline(u))} · ${esc(u.city)}</span></div>${connectBtn(u, 'pill')}</div>`).join('');
  const html = `<div class="page">${bar('', {over: true})}<div class="hero"><img src="${src(w.cover)}" alt=""><div class="on">
    <span class="chip sm glass-l"><span class="dot" style="background:${w.color}"></span>World</span><h1>${esc(w.name)}</h1>
    <div style="display:flex;align-items:center;gap:12px;margin-top:12px"><div class="avs">${members.slice(0, 4).map(u => av(u, 28)).join('')}</div><span class="mute" style="flex:1">${fmtN(w.base + members.length)} members</span>
    <button class="btn ${joined ? 'gl' : 'w'}" data-act="joinworld" data-w="${id}">${joined ? icon('check', 16, 2.4) + ' Joined' : 'Join'}</button></div></div></div>
    <div class="ptabs" style="top:0;margin-top:8px">${[['posts', 'Posts'], ['afters', 'Afters'], ['people', 'People']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="worldtab" data-w="${id}" data-tab="${k}">${l}</button>`).join('')}</div>${content}</div>`;
  return {html, amb: src(w.cover)};
}

// ---------- Afters ----------
function lcard(e) {
  const w = when(e.start), k = api.knownGoing(e), going = api.isGoing(e), past = e.end < Date.now();
  return `<div class="lcard" data-href="#/a/${e.id}" style="${past ? 'opacity:.55' : ''}"><div class="cvr"><img src="${src(e.cover)}" alt="" loading="lazy"></div>
    <div class="tx"><div class="when">${w.dow} ${w.day} ${w.mon} · ${w.time}</div><h3>${esc(e.title)}</h3><div class="pl">${esc(e.place)} · ${esc(e.city)}</div>
    <div class="going" style="margin-top:8px"><div class="avs">${e.going.slice(0, 3).map(x => av(api.user(x), 22)).join('')}</div>${api.goingCount(e)} going${k.length ? ` · ${k.length} you know` : ''}</div></div>
    ${past ? '' : going ? `<span style="color:var(--green)">${icon('check', 22, 2.4)}</span>` : ''}</div>`;
}
function tline(title, es) {
  return `<div class="sec"><h2>${title}</h2><span class="cnt">${es.length} After${es.length > 1 ? 's' : ''}</span></div><div class="tl">${es.map((e, i) => `<div class="tli"><span class="num">${i + 1}</span>${lcard(e)}</div>`).join('')}</div>`;
}
function afterFilter() {
  const F = ui.afterF, conns = new Set(api.connectsOf(db.me));
  let es = api.upcoming();
  if (F === 'connects') es = es.filter(e => conns.has(e.host) || e.going.some(g => conns.has(g)));
  if (F === 'week') es = es.filter(e => e.start - Date.now() < 7 * DAY);
  if (F === 'going') es = es.filter(e => api.isGoing(e));
  return es;
}
function aftersHeader() {
  return `<div class="hdr" style="padding-bottom:10px"><h1>Afters</h1><button class="btn w" data-act="host">${icon('plus', 17, 2.4)} Host</button></div>
    <div class="seg"><button class="${ui.afterMode === 'globe' ? 'on' : ''}" data-act="amode" data-m="globe">Globe</button><button class="${ui.afterMode === 'list' ? 'on' : ''}" data-act="amode" data-m="list">List</button></div>
    <div class="chips" style="margin-top:12px">${[['everyone', 'Everyone'], ['connects', 'Connects'], ['week', 'This week'], ['going', 'Going']].map(([k, l]) => `<button class="chip ${ui.afterF === k ? 'on' : ''} ${ui.afterMode === 'globe' && ui.afterF !== k ? 'glass' : ''}" data-act="af" data-f="${k}">${l}</button>`).join('')}</div>`;
}
function viewAfters() {
  const es = afterFilter();
  if (ui.afterMode === 'list') {
    const wk = es.filter(e => e.start - Date.now() < 7 * DAY), later = es.filter(e => e.start - Date.now() >= 7 * DAY);
    const mine = api.hosted(db.me).filter(e => e.end > Date.now());
    return {html: `<div class="page">${aftersHeader()}
      ${mine.length && ui.afterF === 'everyone' ? tline('You’re hosting', mine) : ''}
      ${wk.length ? tline('This week', wk) : ''}${later.length ? tline('Coming up', later) : ''}
      ${es.length ? '' : empty('cal', 'Nothing here yet', 'Try another filter, or host something yourself.', '<button class="btn w lg" data-act="host">Host an After</button>')}</div>`};
  }
  const cards = es.map(e => {
    const w = when(e.start), k = api.knownGoing(e), going = api.isGoing(e);
    return `<div class="ac2 glass" data-eid="${e.id}" data-href="#/a/${e.id}"><div class="cvr"><img src="${src(e.cover)}" alt=""><div class="d">${w.dow}<b>${w.day}</b></div></div>
      <div class="tx"><b>${esc(e.title)}</b><span>${w.time} · ${esc(e.place)}</span><span>${api.goingCount(e)} going${k.length ? ` · ${esc(first(api.user(k[0])))}${k.length > 1 ? ` and ${k.length - 1} more you know` : ' is going'}` : ''}</span></div>
      <button class="btn ${going ? 'gl' : 'w'} sm" data-act="going" data-id="${e.id}">${going ? icon('check', 15, 2.6) + ' Going' : "I'm going"}</button></div>`;
  }).join('');
  return {html: `<div class="globe-wrap" id="gw"></div><div class="globe-ui">${aftersHeader()}</div>
    <div class="gtools"><button class="ib glass" data-act="locate" aria-label="My location">${icon('locate', 22)}</button><button class="ib glass" data-act="nextev" aria-label="Next After">${icon('nav', 20)}</button></div>
    <div class="acarousel">${es.length ? `<div class="hscroll" id="acs">${cards}</div>` : `<div class="ac2 glass" style="margin:0 14px;width:auto"><div class="tx"><b>No Afters match</b><span>Try another filter or host one.</span></div><button class="btn w sm" data-act="host">Host</button></div>`}</div>`,
    after: () => setupGlobe(es), live: true};
}
function setupGlobe(es) {
  const wrap = $('#gw'); if (!wrap) return;
  const me = api.me(), ll = cityLL(me.city) || CITIES.London;
  globe = new Globe(wrap, window.LAND_DOTS || [], {lat: ll[0] - 8, lon: ll[1], zoom: ui.gz || 1.1, cy: .5,
    onTap: () => { ui.sel = null; markSel(); },
    onCluster: (p, n) => { let b = p.el.querySelector('.cb'); if (n > 1) { if (!b) { b = document.createElement('span'); b.className = 'cb'; b.style.cssText = 'position:absolute;top:-8px;right:-10px;min-width:22px;height:22px;border-radius:11px;padding:0 6px;background:#fff;color:#000;font-size:11px;font-weight:700;display:grid;place-items:center;box-shadow:0 2px 8px rgba(0,0,0,.4)'; p.el.appendChild(b); } b.textContent = '+' + (n - 1); p.el.dataset.cl = n; } else { b?.remove(); delete p.el.dataset.cl; } }});
  if (ui.gview) { globe.lat = ui.gview[0]; globe.lon = ui.gview[1]; globe.zoom = ui.gview[2]; }
  const pins = [];
  for (const e of es) {
    const el = document.createElement('button'); el.className = 'ev'; el.dataset.eid = e.id;
    el.innerHTML = `<span class="ic">${icon('cal', 14, 2.3)}</span>${api.goingCount(e)}`; el.dataset.t = e.title;
    el.style.zIndex = 3;
    el.onclick = ev => { ev.stopPropagation(); if (el.dataset.cl > 1 && !el.classList.contains('sel')) return clusterTap(el, e.lat, e.lon); selectEvent(e.id, true); };
    pins.push({id: e.id, lat: e.lat, lon: e.lon, el, z: 2});
  }
  if (ui.afterF !== 'going') {
    const placed = {};
    for (const c of api.connectsOf(db.me)) {
      const u = api.user(c), l = cityLL(u.city); if (!l) continue;
      const k = placed[u.city] = (placed[u.city] || 0) + 1;
      const el = document.createElement('a'); el.className = 'pp'; el.href = '#/u/' + u.handle; el.innerHTML = av(u, 34);
      el.style.zIndex = 2;
      el.onclick = ev => { if (el.dataset.cl > 1) { ev.preventDefault(); clusterTap(el, l[0], l[1]); } };
      pins.push({id: c, lat: l[0] + .05 * Math.sin(k * 2.1), lon: l[1] + .08 * Math.cos(k * 2.1), el, z: 1});
    }
  }
  const mel = document.createElement('span'); mel.className = 'me'; mel.style.zIndex = 1;
  pins.push({id: 'me', lat: ll[0], lon: ll[1], el: mel, solo: true, z: 3});
  globe.setPins(pins);
  const acs = $('#acs');
  if (acs) {
    let t = 0;
    acs.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { const card = acs.firstElementChild; if (!card) return; const i = Math.round(acs.scrollLeft / (card.offsetWidth + 10)); const e = es[i]; if (e && e.id !== ui.sel) selectEvent(e.id, false); }, 140); }, {passive: true});
  }
  if (ui.sel && es.some(e => e.id === ui.sel)) { markSel(); const i = es.findIndex(e => e.id === ui.sel); if (acs) acs.scrollLeft = i * (acs.firstElementChild.offsetWidth + 10); }
  const keep = () => { if (globe && $('#gw')) { ui.gview = [globe.lat, globe.lon, globe.zoom]; setTimeout(keep, 500); } };
  keep();
}
// Zoom into a cluster; once zooming can't split it (same neighbourhood), list what's there.
function clusterTap(el, lat, lon) {
  if (globe.zoom < 5) return globe.flyTo(lat, lon, Math.min(globe.zoom * 2.8, 8));
  const lead = globe.pins.find(p => p.el === el);
  const near = globe.pins.filter(p => p.id !== 'me' && Math.hypot(p.x - lead.x, p.y - lead.y) < 50);
  const evs = near.map(p => api.event(p.el.dataset.eid)).filter(Boolean), ppl = near.filter(p => !p.el.dataset.eid).map(p => api.user(p.id)).filter(Boolean);
  const towns = [...new Set([...evs.map(e => e.city), ...ppl.map(u => u.city)].map(c => String(c).split(',').pop().trim()))];
  sheet(`<h3>Around ${esc(towns.slice(0, 2).join(' & ') || 'here')}</h3>${evs.length ? evs.map(lcard).join('') : ''}
    ${ppl.length ? `<div class="lbl">Your connects here</div><div style="margin:0 -14px">${ppl.map(u => `<div class="rowu" data-href="#/u/${u.handle}">${av(u, 44)}<div class="b"><b>${esc(u.name)}${vf(u)}</b><span>${esc(headline(u))}</span></div></div>`).join('')}</div>` : ''}`);
}
function markSel() {
  if (!globe) return;
  for (const p of globe.pins) { if (!p.el.dataset.eid) continue; const on = p.el.dataset.eid === ui.sel; p.el.classList.toggle('sel', on); p.solo = on; p.z = on ? 5 : 2; p.el.style.zIndex = on ? 10 : 3; }
}
function selectEvent(id, scroll) {
  const e = api.event(id); if (!e || !globe) return;
  ui.sel = id; markSel(); globe.auto = false;
  globe.flyTo(e.lat - .9 / Math.max(1, globe.zoom / 4), e.lon, Math.max(globe.zoom, 5.5));
  if (scroll) { const c = $(`#acs [data-eid="${id}"]`); c?.scrollIntoView({behavior: 'smooth', inline: 'start', block: 'nearest'}); }
}

function viewAfter(id) {
  const e = api.event(id);
  if (!e) return {html: `<div class="page">${bar('')}${empty('cal', 'After not found', 'It may have been cancelled.', '<a class="btn w" href="#/afters">See Afters</a>')}</div>`};
  const h = api.user(e.host), w = when(e.start), going = api.isGoing(e), mine = e.host === db.me, k = api.knownGoing(e), past = e.end < Date.now();
  const goingUsers = [...e.going].sort((a, b) => (api.isConnected(b) - api.isConnected(a))).map(api.user).filter(Boolean);
  const posts = api.topLevel().filter(p => p.eventId === id);
  const html = `<div class="page" style="padding-bottom:180px">${bar('', {over: true, right: `<button class="ib" data-act="shareev" data-id="${id}">${icon('share', 21)}</button>`})}
    <div class="hero"><img src="${src(e.cover)}" alt=""><div class="on"><div class="when">${past ? 'Ended' : soon(e.start)} · ${w.time}</div><h1>${esc(e.title)}</h1>
      <div style="display:flex;align-items:center;gap:10px;margin-top:12px">${uLink(h, av(h, 32))}<span style="font-size:15px">Hosted by ${uLink(h, `<b>${esc(h.name)}</b>`)}${vf(h, 14)}</span></div></div></div>
    <div class="kv"><span>Status</span><b>${past ? '<i class="sd off"></i>Ended' : e.start < Date.now() ? '<i class="sd live"></i>Happening now' : `<i class="sd"></i>${going ? 'You’re going' : 'Open'}`}</b></div>
    <div class="kv"><span>When</span><b>${past ? 'Ended' : esc(soon(e.start))}</b></div>
    <div class="kv"><span>Host</span><b>${esc(h.name)}</b></div>
    <div class="facts">
      <div><span class="ic">${icon('cal', 20)}</span><div style="flex:1"><b>${esc(w.long)}</b><span>${w.time} – ${when(e.end).time}</span></div><button class="ib s" data-act="ics" data-id="${id}" aria-label="Add to calendar">${icon('calplus', 19)}</button></div>
      <div><span class="ic">${icon('pin', 20)}</span><div style="flex:1"><b>${esc(e.place)}</b><span>${esc(e.city)}${distKm(cityLL(api.me().city), [e.lat, e.lon]) < 5000 ? ` · ${Math.round(distKm(cityLL(api.me().city), [e.lat, e.lon]))} km away` : ''}</span></div><a class="ib s" href="https://maps.google.com/?q=${encodeURIComponent(e.place + ', ' + e.city)}" target="_blank" rel="noopener noreferrer" aria-label="Open in maps">${icon('ext', 18)}</a></div>
      <div data-act="goinglist" data-id="${id}" style="cursor:pointer"><span class="ic">${icon('users', 20)}</span><div style="flex:1"><b>${api.goingCount(e)} going</b><span>${k.length ? k.slice(0, 2).map(x => esc(first(api.user(x)))).join(', ') + (k.length > 2 ? ` and ${k.length - 2} more` : '') + ' you know' : 'Be one of the first'}</span></div><div class="avs">${goingUsers.slice(0, 4).map(u => av(u, 28)).join('')}</div></div>
      ${e.world ? `<div><span class="ic" style="color:${world(e.world).color}">${icon('globe', 20)}</span><div style="flex:1"><b>${esc(world(e.world).name)}</b><span>World</span></div>${icon('chev', 18)}</div>`.replace('<div>', `<div data-href="#/w/${e.world}" style="cursor:pointer">`) : ''}
    </div>
    ${e.desc ? `<div class="tip"><div class="k">Host note</div>${linkify(e.desc)}</div>` : ''}
    ${posts.length ? `<div class="sec"><h2>From this After</h2></div><div class="masonry">${posts.map(tile).join('')}</div>` : ''}
    ${mine ? `<div style="padding:24px 14px 0"><button class="btn g block" style="color:#ff7b72" data-act="delevent" data-id="${id}">${icon('trash', 17)} Cancel this After</button></div>` : ''}
    </div>
    ${past ? '' : `<div class="stickybtm">${going ? `<a class="btn w" href="#/chat/${encodeURIComponent(e.chat)}">${icon('cmt', 18)} Open chat</a>${mine ? '' : `<button class="btn glass" data-act="going" data-id="${id}">${icon('check', 17, 2.4)} Going</button>`}` : `<button class="btn w" data-act="going" data-id="${id}">I'm going</button>`}</div>`}`;
  return {html, amb: src(e.cover)};
}

// ---------- Inbox ----------
function viewInbox() {
  const F = ui.inboxF, inc = api.incoming(), notifs = api.unreadNotifs();
  let convs = api.myConvs();
  if (F === 'connects') convs = convs.filter(c => c.kind === 'dm');
  if (F === 'afters') convs = convs.filter(c => c.kind === 'event');
  const rows = convs.map(c => {
    const last = c.messages.at(-1), un = api.unread(c);
    const from = last.sys ? '' : last.from === db.me ? 'You: ' : c.kind === 'event' ? first(api.user(last.from)) + ': ' : '';
    const body = last.audio ? `Sent a voice note · ${fmtDur(last.dur)}` : last.image && !last.text ? 'Sent a photo' : last.text;
    if (c.kind === 'event') {
      const e = api.event(c.eventId); if (!e) return '';
      const w = when(e.start);
      return `<div class="conv ${un ? 'unread' : ''}" data-href="#/chat/${encodeURIComponent(c.id)}"><div class="evtile"><small>${w.dow}</small><b>${w.day}</b></div>
        <div class="tx"><b>${esc(e.title)}</b><span>${esc(from + body)}</span></div><div class="rt">${rel(last.created)}${un ? `<span class="cnt">${un}</span>` : ''}</div></div>`;
    }
    const o = api.user(c.members.find(m => m !== db.me)); if (!o) return '';
    return `<div class="conv ${un ? 'unread' : ''}" data-href="#/chat/${encodeURIComponent(c.id)}">${av(o, 54)}<div class="tx"><b>${esc(o.name)}${vf(o, 15)}</b><span>${esc(from + body)}</span></div><div class="rt">${rel(last.created)}${un ? '<span class="dotu"></span>' : ''}</div></div>`;
  }).join('');
  const chips = `<div class="chips" style="margin:4px 0 12px">${[['all', 'All'], ['connects', 'Connects'], ['afters', 'Afters']].map(([k, l]) => `<button class="chip ${F === k ? 'on' : ''}" data-act="if" data-f="${k}">${l}</button>`).join('')}<a class="chip" href="#/requests">Requests${inc.length ? ` <b style="color:var(--gold)">${inc.length}</b>` : ''}</a></div>`;
  const reqb = inc.length ? `<div class="reqbanner" data-href="#/requests"><div class="avs">${inc.slice(0, 2).map(r => av(api.user(r.from), 40)).join('')}</div><div class="tx"><b>${inc.length} ${inc.length === 1 ? 'person wants' : 'people want'} to connect</b>
    <span>${inc.slice(0, 2).map(r => esc(first(api.user(r.from)))).join(' and ')}${inc.length > 2 ? ` +${inc.length - 2}` : ''}${inc.every(r => r.ctx === inc[0].ctx) ? ` · ${inc.length > 1 ? 'both' : ''} from ${esc(inc[0].ctx)}` : ''}</span></div>${icon('chev', 18)}</div>` : '';
  const act = `<div class="actrow" data-href="#/activity"><div class="ico">${icon('sparkf', 22)}</div><div style="flex:1"><b style="display:block">Activity</b><span class="mute" style="font-size:13px">${notifs ? `${notifs} new · sparks, comments and connects` : 'Sparks, comments and connects'}</span></div>${notifs ? `<span class="badge" style="position:static;box-shadow:none">${notifs}</span>` : ''}${icon('chev', 18)}</div>`;
  return {html: `<div class="page"><div class="hdr"><h1>Inbox</h1><button class="ib s" data-act="newdm" aria-label="New message">${icon('pen', 20)}</button></div>${chips}${F === 'all' ? reqb + act : ''}
    ${rows || empty('send', 'No messages yet', 'Message one of your connects, or join an After to get into its chat.', '<button class="btn w" data-act="newdm">New message</button>')}
    <div class="lockn">${icon('lock', 15)} Only your connects can message you</div></div>`};
}
const fmtDur = s => `${Math.floor((s || 0) / 60)}:${String(Math.round(s || 0) % 60).padStart(2, '0')}`;
function viewRequests() {
  const inc = api.incoming(), out = api.outgoing();
  const row = (r, incoming) => {
    const u = api.user(incoming ? r.from : r.to), m = api.mutuals(u.id).length;
    return `<div class="rowu" data-href="#/u/${u.handle}">${av(u, 52)}<div class="b"><b>${esc(u.name)}${vf(u)}</b><span>${esc(headline(u))}</span><span style="color:var(--gold)">${incoming ? 'Met' : 'Sent'} at ${esc(r.ctx)}${m ? ` · ${m} mutual${m > 1 ? 's' : ''}` : ''}</span></div>
      ${incoming ? `<button class="ib s" data-act="decline" data-id="${r.id}" aria-label="Decline">${icon('x', 18, 2.2)}</button><button class="btn w sm" data-act="accept" data-id="${r.id}">Accept</button>` : `<button class="btn g sm" data-act="cancelreq" data-uid="${u.id}">Cancel</button>`}</div>`;
  };
  return {html: `<div class="page">${bar('Requests')}${inc.length ? `<div class="lbl" style="padding-top:6px">Want to connect</div>${inc.map(r => row(r, true)).join('')}` : ''}
    ${out.length ? `<div class="lbl">Sent</div>${out.map(r => row(r, false)).join('')}` : ''}
    ${!inc.length && !out.length ? empty('userplus', 'No requests', 'When someone you meet wants to connect, it shows up here.', '<button class="btn w" data-act="qr">Show my QR</button>') : ''}</div>`};
}
function viewActivity() {
  const list = api.myNotifs().filter(n => n.type !== 'dm');
  setTimeout(() => { api.readNotifs(); updateBadges(); }, 1500);
  const K = {spark: ['sparkf', 'var(--gold)', 'sparked your post'], comment: ['cmt', 'var(--blue)', 'commented on your post'], accepted: ['usercheck', 'var(--green)', 'accepted your connect'], going: ['cal', 'var(--gold)', 'is going to']};
  const rows = list.map(n => {
    const u = api.user(n.from), k = K[n.type]; if (!u || !k) return '';
    const p = n.post ? api.post(n.post) : null, e = n.event ? api.event(n.event) : null;
    const href = p ? `#/p/${p.id}` : e ? `#/a/${e.id}` : `#/u/${u.handle}`;
    return `<div class="notif ${n.read ? '' : 'unread'}" data-href="${href}"><div class="ki">${av(u, 44)}<span class="k" style="background:${k[1]};color:#000">${icon(k[0], 12, 2.4)}</span></div>
      <div class="tx"><b>${esc(u.name)}</b> ${k[2]}${e ? ` <b>${esc(e.title)}</b>` : ''} <span class="t">· ${rel(n.created)}</span>${p && !src(p.image) && p.text ? `<div class="mute" style="margin-top:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(p.text)}</div>` : ''}</div>
      ${p && src(p.image) ? `<img class="th" src="${src(p.image)}" alt="">` : n.type === 'accepted' ? `<button class="btn g sm" data-act="dm" data-uid="${u.id}">Message</button>` : ''}</div>`;
  }).join('');
  return {html: `<div class="page">${bar('Activity')}${rows || empty('spark', 'Nothing yet', 'Sparks, comments and connects show up here. Try posting something.')}</div>`};
}

// ---------- chat ----------
const players = {};
function viewChat(cid) {
  const c = db.convs[cid];
  if (!c || !c.members.includes(db.me)) return {html: `<div class="page">${bar('')}${empty('send', 'Chat not found', '', '<a class="btn w" href="#/inbox">Inbox</a>')}</div>`};
  api.markRead(cid);
  const ev = c.kind === 'event' ? api.event(c.eventId) : null, o = ev ? null : api.user(c.members.find(m => m !== db.me));
  let html = '', lastDay = '', prev = null;
  c.messages.forEach((m, i) => {
    const day = new Date(m.created).toDateString();
    if (day !== lastDay) { html += `<div class="dsep">${day === new Date().toDateString() ? 'Today' : new Date(m.created).toLocaleDateString(undefined, {weekday: 'long', day: 'numeric', month: 'short'})}</div>`; lastDay = day; prev = null; }
    if (m.sys) { html += `<div class="sysmsg">${esc(m.text)}</div>`; prev = null; return; }
    const mine = m.from === db.me, u = api.user(m.from), next = c.messages[i + 1];
    const lastOfRun = !next || next.from !== m.from || next.sys || next.created - m.created > 5 * MIN;
    const img = src(m.image), aud = src(m.audio);
    let inner = '';
    if (aud) { const bars = Array.from({length: 26}, (_, k) => 4 + Math.abs(Math.sin((m.id.charCodeAt(k % m.id.length) || 7) * (k + 1))) * 20); inner = `<div class="voice" data-vid="${m.id}"><button class="pb" data-act="play" data-id="${m.id}">${icon('play', 16)}</button><div class="wave">${bars.map(h => `<i style="height:${h}px"></i>`).join('')}</div><span class="d">${fmtDur(m.dur)}</span></div>`; players[m.id] = aud; }
    if (img) inner += `<img src="${img}" alt="" data-act="lightbox">`;
    if (m.text) inner += linkify(m.text);
    const bub = `<div class="bub ${mine ? 'me' : ''} ${img && !m.text ? 'img-only' : ''}">${inner}</div>`;
    if (ev && !mine) {
      if (prev !== m.from) html += `<div class="from">${esc(first(u))}</div>`;
      html += `<div class="mrow">${lastOfRun ? av(u, 30) : '<span style="width:30px;flex:none"></span>'}${bub}</div>`;
    } else html += bub;
    if (lastOfRun) html += `<div class="mtime ${mine ? 'me' : ''}" style="${ev && !mine ? 'margin-left:44px' : ''}">${clock(m.created)}</div>`;
    prev = m.from;
  });
  if (typing[cid]) html += `<div class="typing"><i></i><i></i><i></i></div>`;
  if (!c.messages.length && o) html = `<div class="empty" style="margin:auto">${av(o, 72)}<h2 style="margin-top:14px">${esc(o.name)}</h2><p>${esc(headline(o))}</p></div>`;
  const head = ev ? `<div class="evtile" style="width:42px;height:42px;border-radius:14px"><small style="font-size:11px">${when(ev.start).dow}</small><b style="font-size:15px">${when(ev.start).day}</b></div><div class="tx" data-href="#/a/${ev.id}"><b>${esc(ev.title)}</b><span>${api.goingCount(ev)} going · ${when(ev.start).time} · ${esc(ev.place)}</span></div>`
    : `${uLink(o, av(o, 40))}<div class="tx" data-href="#/u/${o.handle}"><b>${esc(o.name)}${vf(o, 15)}</b><span>${typing[cid] ? 'typing…' : esc(headline(o) || o.city)}</span></div>`;
  const can = api.canMessage(c), key = 'chat-' + cid, img = ui.drafts[key + '-img'];
  const composer = can ? `${img ? `<div class="preview-img"><img src="${img}" alt=""><button data-act="rmchatimg" data-key="${key}">${icon('x', 14, 2.4)}</button></div>` : ''}
    <form class="composer-bar" data-form="chat" data-cid="${esc(cid)}" id="cbar">
      <label class="ib" aria-label="Photo">${icon('image', 22)}<input type="file" accept="image/*" class="sr" data-chatimg="${esc(key)}"></label>
      <div class="field"><textarea id="ta-chat" data-draft="${esc(key)}" rows="1" placeholder="Message" enterkeyhint="send">${esc(ui.drafts[key] || '')}</textarea><button type="button" class="ib" data-act="rec" aria-label="Voice note">${icon('mic', 21)}</button></div>
      <button class="ib send" type="submit" aria-label="Send">${icon('send', 19, 2)}</button></form>`
    : `<div class="composer-bar" style="justify-content:center;flex-direction:column;align-items:stretch;gap:8px;padding-top:14px"><div class="lockn" style="padding:0">${icon('lock', 15)} Connect with ${esc(first(o))} to message</div>${connectBtn(o, 'big')}</div>`;
  return {html: `<div class="chat"><div class="hd"><button class="ib" data-act="back">${icon('back', 22, 2)}</button>${head}</div><div class="msgs" id="msgs">${html}</div>${composer}</div>`, nonav: true, chat: true};
}

// ---------- settings ----------
function viewSettings(r) {
  const me = api.me();
  if (r.p[1] === 'muted') {
    const muted = Object.keys(api.prefs().muted).map(api.user).filter(Boolean);
    return {html: `<div class="page">${bar('Hidden people')}${muted.length ? muted.map(u => `<div class="rowu">${av(u, 44)}<div class="b"><b>${esc(u.name)}</b><span>${esc(headline(u))}</span></div><button class="btn g sm" data-act="unmute" data-uid="${u.id}">Show again</button></div>`).join('') : empty('eyeoff', 'No one hidden', 'People you hide from For You show up here.')}</div>`};
  }
  return {html: `<div class="page">${bar('Settings')}
    <div style="display:flex;align-items:center;gap:14px;padding:8px 18px 18px">${av(me, 56)}<div><b style="font-size:17px">${esc(me.name)}</b><div class="mute">@${esc(me.handle)}</div></div></div>
    <div class="setgrp"><button class="setrow" data-act="editcard">${icon('pen', 20)}<span class="tx">Edit card<small>Name, photo, role, city, bio</small></span>${icon('chev', 18)}</button>
      <button class="setrow" data-act="interests">${icon('spark', 20)}<span class="tx">Manage your interests<small>${me.interests.length} worlds · shapes For You</small></span>${icon('chev', 18)}</button>
      <a class="setrow" href="#/settings/muted">${icon('eyeoff', 20)}<span class="tx">Hidden people<small>${Object.keys(api.prefs().muted).length} hidden</small></span>${icon('chev', 18)}</a>
      <button class="setrow" data-act="resethidden">${icon('ban', 20)}<span class="tx">Reset "Not interested"<small>${Object.keys(api.prefs().hidden).length} posts hidden</small></span></button></div>
    <div class="setgrp"><div class="setrow">${icon('lock', 20)}<span class="tx">Who can message you<small>Only your connects. Afters chats are open to people going.</small></span></div>
      <button class="setrow" data-act="qr">${icon('qr', 20)}<span class="tx">My QR code</span>${icon('chev', 18)}</button></div>
    <div class="setgrp"><button class="setrow" data-act="export">${icon('download', 20)}<span class="tx">Export my data</span></button>
      <label class="setrow" style="cursor:pointer">${icon('upload', 20)}<span class="tx">Import a backup</span><input type="file" accept="application/json" class="sr" data-import></label>
      <button class="setrow" data-act="reset" style="color:#ff7b72">${icon('trash', 20)}<span class="tx">Reset demo</span></button></div>
    ${SIGNUP_ENABLED ? `<div class="setgrp"><button class="setrow" data-act="logout">${icon('logout', 20)}<span class="tx">Log out</span></button></div>` : ''}
    <p class="mute" style="padding:6px 22px;font-size:13px;line-height:1.5">Kite is a front-end demo. Everyone else here is a friendly bot that reacts to what you do. Everything stays on this device. Photos from Unsplash.</p></div>`};
}

// ---------- welcome + onboarding ----------
function viewWelcome() {
  if (ui.ob) return viewOnboarding();
  const imgs = ['p1018', 'p669', 'p405', 'p431', 'p903', 'p453', 'p948', 'p777', 'p513', 'p1015', 'p856', 'p660'].map(k => src('a:' + k));
  const col = i => { const l = imgs.filter((_, j) => j % 3 === i); return `<div class="c">${[...l, ...l, ...l, ...l].map(s => `<img src="${s}" alt="">`).join('')}</div>`; };
  const accts = api.localAccounts();
  return {html: `<div class="wel"><div class="cols">${col(0)}${col(1)}${col(2)}</div><div class="fade"></div><div class="bd">
    <div class="logo">${icon('kite', 30)} Kite</div>
    <h1>Meet people IRL.<br>Keep them.</h1>
    <p>Connect with people you actually meet, find Afters near you, and see what your worlds are up to.</p>
    ${accts.length ? `<div class="accts">${accts.map(u => `<button class="acct glass" data-act="login" data-uid="${u.id}">${av(u, 40)}<span style="flex:1"><b style="display:block">Continue as ${esc(first(u))}</b><span class="mute" style="font-size:13px">@${esc(u.handle)}</span></span>${icon('chev', 18)}</button>`).join('')}</div>` : ''}
    <button class="btn w lg block" data-act="start">Create your card</button>
    <p style="font-size:12px;margin:14px 0 0;text-align:center;color:rgba(255,255,255,.5)">No email or password. Your account lives on this device.</p></div></div>`, nonav: true, amb: imgs[4]};
}
function viewOnboarding() {
  const o = ui.ob, d = o.d, step = o.step;
  const steps = `<div class="steps">${[0, 1, 2].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  let body, next = 'Continue', ok = true;
  if (step === 0) {
    body = `<h2>What should people call you?</h2><p class="l">This is the name on your card.</p>
      <label class="field"><span>Name</span><input id="ob-name" value="${esc(d.name || '')}" maxlength="40" autocomplete="name" placeholder="Your name" autofocus></label>
      <label class="field"><span>Handle</span><input id="ob-handle" value="${esc(d.handle || '')}" maxlength="15" autocapitalize="off" spellcheck="false" placeholder="yourname"><div class="hint">kite/@${esc(d.handle || 'yourname')}</div></label>
      <label class="field" style="display:flex;align-items:center;gap:14px"><span style="flex:1;margin:0">Photo <small style="display:block;font-weight:400">Optional, but people connect faster with a face</small></span>
        <span style="position:relative;cursor:pointer">${d.avatar ? `<img class="av" src="${d.avatar}" style="width:64px;height:64px">` : `<span class="av" style="width:64px;height:64px;border:1.5px dashed rgba(255,255,255,.3);background:none">${icon('camera', 24)}</span>`}<input type="file" accept="image/*" class="sr" data-obavatar></span></label>`;
  } else if (step === 1) {
    body = `<h2>What do you do?</h2><p class="l">Shown under your name, like “Founder · Ground Up”.</p>
      <label class="field"><span>Role</span><input id="ob-role" value="${esc(d.role || '')}" maxlength="30" placeholder="Founder, Designer, Student…"></label>
      <label class="field"><span>Where (company, club, school)</span><input id="ob-org" value="${esc(d.org || '')}" maxlength="30" placeholder="Optional"></label>
      <label class="field"><span>City</span><input id="ob-city" value="${esc(d.city || '')}" list="cities" maxlength="40" placeholder="e.g. Hemel Hempstead"><div class="hint">Used to find Afters and people near you.</div></label>
      <label class="field"><span>Bio</span><textarea id="ob-bio" rows="3" maxlength="200" placeholder="A line or two about you">${esc(d.bio || '')}</textarea></label>`;
  } else {
    const n = (d.interests || []).length; ok = n >= 3; next = ok ? 'Start exploring' : `Pick ${3 - n} more`;
    body = `<h2>Pick your worlds</h2><p class="l">Choose at least 3. They shape For You and the Afters you see.</p>
      <div class="ipick">${WORLDS.map(w => `<button class="chip ${d.interests?.includes(w.id) ? 'on' : ''}" data-act="obpick" data-w="${w.id}"><span class="dot" style="background:${w.color}"></span>${esc(w.name)}</button>`).join('')}</div>`;
  }
  return {html: `<div class="ob"><div class="fb"><div style="display:flex;align-items:center;gap:12px"><button class="ib s" data-act="obback">${icon('back', 20, 2)}</button><div style="flex:1">${steps}</div></div>${body}<div class="err" id="ob-err"></div></div>
    <div class="foot"><button class="btn w lg block" data-act="obnext" ${ok ? '' : 'disabled'}>${next}</button></div></div>${citiesList()}`, nonav: true};
}
const citiesList = () => `<datalist id="cities">${Object.keys(CITIES).map(c => `<option value="${esc(c)}">`).join('')}</datalist>`;
function obCollect() {
  const d = ui.ob.d;
  for (const k of ['name', 'handle', 'role', 'org', 'city', 'bio']) { const el = $('#ob-' + k); if (el) d[k] = el.value; }
}

// ---------- render ----------
// Sign-up is switched off for now: open straight into a demo account.
// Set SIGNUP_ENABLED = true to bring back the welcome + onboarding screens.
const SIGNUP_ENABLED = false;
function autoUser() {
  const a = api.localAccounts()[0];
  if (a) return api.logIn(a.id);
  api.signUp({name: 'Alex Morgan', handle: 'alex', role: 'Founder', org: 'Kite', city: 'Hemel Hempstead', bio: 'Trying every run club in Herts.', interests: ['run-clubs', 'founders', 'fashion', 'internet-money']});
}
let rr = 0;
// ---------- skeleton loaders ----------
// Data is local today, so screens are instant. Skeletons show on the first visit to a screen and on
// pull-to-refresh, the way they will once a server sits behind `api`. Set to 0 to turn them off.
const SKELETON_MS = 520;
const SK_ROUTES = ['foryou', 'connects', 'explore', 'threads', 'inbox', 'requests', 'activity', 'afters', 'u', 'p', 'w', 'a'];
ui.loaded = new Set();
const L = (w, h = 12, r = 6, extra = '') => `<i class="sk" style="width:${w};height:${h}px;border-radius:${r}px;${extra}"></i>`;
const C = d => L(d + 'px', d, d / 2, 'flex:none');
const rows = (n, d = 52) => Array.from({length: n}, (_, i) => `<div class="skrow">${C(d)}<div class="skcol">${L(['46%', '58%', '38%', '52%'][i % 4], 13)}${L(['78%', '64%', '84%', '70%'][i % 4], 11)}</div></div>`).join('');
const head = t => `<div class="hdr"><h1>${t}</h1></div>`;
function skeleton(r) {
  const p = r.p[0];
  switch (p) {
    case 'foryou': return topTabs('foryou', true) + `<div class="fy skfy"><div class="sk skslide"></div>
      <div class="skrail">${C(34)}${C(26)}${C(26)}${C(26)}</div><div class="skinfo"><div class="skrow" style="padding:0">${C(30)}${L('34%', 13)}</div>${L('86%', 12)}${L('60%', 12)}</div></div>`;
    case 'connects': return `<div class="page">${topTabs('connects')}<div class="skstories">${Array.from({length: 5}, () => `<div>${C(62)}${L('44px', 9)}</div>`).join('')}</div>
      ${[0, 1].map(() => `<div class="skcard"><div class="skrow">${C(40)}<div class="skcol">${L('40%', 13)}${L('26%', 10)}</div></div>${L('100%', 340, 22)}<div class="skrow">${L('22%', 12)}${L('16%', 12)}</div></div>`).join('')}</div>`;
    case 'explore': return `<div class="page">${topTabs('explore')}<div class="greet">${L('22%', 10)}${L('82%', 34, 8, 'margin-top:14px')}${L('48%', 34, 8, 'margin-top:8px')}</div>
      <div class="sk skvault"></div>${L('calc(100% - 36px)', 48, 24, 'margin:0 18px 14px')}<div class="skchips">${['40px', '86px', '72px', '112px'].map(w => L(w, 34, 17)).join('')}</div>
      <div class="skhs">${L('272px', 250, 24, 'flex:none')}${L('272px', 250, 24, 'flex:none')}</div></div>`;
    case 'threads': return `<div class="page">${head('Threads')}${L('calc(100% - 36px)', 48, 24, 'margin:4px 18px 14px')}
      ${[0, 1].map(() => `<div class="skig"><div class="skrow">${C(36)}<div class="skcol">${L('30%', 12)}${L('20%', 10)}</div></div>${L('100%', 420, 0)}<div class="skrow">${L('24px', 24, 6)}${L('24px', 24, 6)}${L('24px', 24, 6)}</div>${L('60%', 12, 6, 'margin:0 16px')}</div>`).join('')}</div>`;
    case 'inbox': return `<div class="page">${head('Inbox')}<div class="skchips">${['44px', '96px', '76px', '104px'].map(w => L(w, 34, 17)).join('')}</div>${L('calc(100% - 28px)', 84, 22, 'margin:4px 14px 10px')}${rows(6)}</div>`;
    case 'afters': return `<div class="page">${head('Afters')}${L('calc(100% - 36px)', 46, 23, 'margin:6px 18px 12px')}<div class="skchips">${['92px', '96px', '96px', '72px'].map(w => L(w, 34, 17)).join('')}</div>
      ${[0, 1, 2].map(() => `<div class="skrow" style="align-items:flex-start">${L('34px', 34, 11, 'flex:none')}<div class="sklc">${L('76px', 88, 16, 'flex:none')}<div class="skcol">${L('50%', 10)}${L('80%', 20)}${L('60%', 11)}</div></div></div>`).join('')}</div>`;
    case 'u': return `<div class="page">${bar('')}<div class="skrow" style="padding:12px 18px">${C(92)}<div class="skcol">${L('54%', 30, 8)}${L('40%', 12)}${L('30%', 11)}</div></div>
      <div style="padding:6px 18px">${L('90%', 12)}${L('70%', 12, 6, 'margin-top:8px')}</div><div class="sk skvault" style="height:250px"></div><div class="skgrid">${Array.from({length: 6}, () => '<i class="sk"></i>').join('')}</div></div>`;
    case 'a': return `<div class="page">${bar('', {over: true})}<div class="sk" style="display:block;height:min(62vh,520px)"></div><div style="padding:18px">${L('30%', 10)}${L('76%', 30, 8, 'margin-top:12px')}</div>${rows(3, 38)}</div>`;
    default: return `<div class="page">${bar('')}${rows(7)}</div>`;
  }
}
// Stop an image slot's shimmer once its picture has painted.
const SLOT = '.tile,.acard .cv,.lcard .cvr,.ac2 .cvr,.wcard,.grid3 .g,.rtile,.media,.igm,.pcard,.hero';
document.addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.closest(SLOT)?.classList.add('ld'); }, true);
const markLoaded = () => $$('#app img').forEach(i => { if (i.complete && i.naturalWidth) i.closest(SLOT)?.classList.add('ld'); });
const SKELETON_SWITCH_MS = 300;   // shorter skeleton when coming back to a screen you've already opened
// How long to show a skeleton for this render: every screen change (longer the first time), and pull-to-refresh.
function wantsSkeleton(r) {
  if (!SKELETON_MS || !api.me() || !SK_ROUTES.includes(r.p[0])) return 0;
  if (r.p[0] === 'afters' && ui.afterMode === 'globe') return 0;
  const force = ui.forceSk; ui.forceSk = false;
  if (!force && r.key.split('?')[0] === ui.lastRoute.split('?')[0]) return 0;
  const k = r.p.slice(0, 2).join('/'), firstTime = !ui.loaded.has(k);
  ui.loaded.add(k);
  return force || firstTime ? SKELETON_MS : SKELETON_SWITCH_MS;
}
// Which way the new screen should arrive: tabs slide sideways, pages push in, back slides from the left.
function navAnim(r) {
  const prevTab = TABS.indexOf((ui.lastRoute.split('?')[0].split('/')[1]) || ''), nextTab = TABS.indexOf(r.p[0]);
  let c = '';
  if (prevTab >= 0 && nextTab >= 0 && prevTab !== nextTab) c = nextTab > prevTab ? 'in-r' : 'in-l';
  else if (r.key.split('?')[0] !== ui.lastRoute.split('?')[0]) c = ui.goingBack ? 'pg-back' : ROOT_PAGES.includes(r.p[0]) || !ui.lastRoute ? 'pg-in' : 'pg-push';
  ui.goingBack = false; return c;
}
function render() {
  if (!SIGNUP_ENABLED && !api.me()) autoUser();
  const r = route(), app = $('#app');
  if (r.key !== ui.lastRoute) { fyLeave(); }
  const same = r.key === ui.lastRoute;
  const y = scrollY, ae = document.activeElement, fid = ae?.id && app.contains(ae) ? ae.id : null, sel = fid && 'selectionStart' in ae ? [ae.selectionStart, ae.selectionEnd] : null;
  const mEl = $('#msgs'), atBottom = mEl ? mEl.scrollHeight - mEl.scrollTop - mEl.clientHeight < 80 : true, mTop = mEl?.scrollTop;
  const skMs = wantsSkeleton(r);
  if (skMs) {
    if (r.key !== ui.lastRoute) fyLeave();
    const moved = r.key.split('?')[0] !== ui.lastRoute.split('?')[0], anim = navAnim(r);
    app.innerHTML = `<div class="skwrap">${skeleton(r)}</div>` + nav(r);
    if (anim) $('.skwrap > .page, .skwrap > .fy')?.classList.add(anim);
    if (moved) { $('.nav a.on')?.classList.add('bump'); scrollTo(0, 0); }
    ui.lastRoute = r.key; ui.live = true; updateBadges();
    clearTimeout(ui.skT);
    const swap = () => {
      if (route().key !== r.key) return;
      if (ui.touching) { ui.skT = setTimeout(swap, 80); return; } // never swap the DOM under a finger
      render(); $('#app')?.classList.add('sk-done'); setTimeout(() => $('#app')?.classList.remove('sk-done'), 450);
    };
    ui.skT = setTimeout(swap, skMs);
    return;
  }
  let v;
  if (!api.me()) v = viewWelcome();
  else {
    const p = r.p;
    switch (p[0]) {
      case 'foryou': v = viewForYou(); break;
      case 'connects': v = viewConnects(); break;
      case 'explore': v = viewExplore(r); break;
      case 'threads': v = viewThreads(); break;
      case 'search': v = viewSearch(r); break;
      case 'watch': v = viewWatch(r); break;
      case 'p': v = viewPost(p[1]); break;
      case 'u': v = viewProfile(r); break;
      case 'w': v = viewWorld(p[1]); break;
      case 'afters': v = viewAfters(); break;
      case 'a': v = viewAfter(p[1]); break;
      case 'inbox': v = viewInbox(); break;
      case 'requests': v = viewRequests(); break;
      case 'activity': v = viewActivity(); break;
      case 'chat': v = viewChat(p[1]); break;
      case 'settings': v = viewSettings(r); break;
      default: v = {html: `<div class="page">${bar('')}${empty('x', 'Page not found', '', '<a class="btn w" href="#/foryou">Home</a>')}</div>`};
    }
  }
  const anim = navAnim(r);
  app.innerHTML = v.html + (v.nonav || !api.me() ? '' : nav(r));
  if (anim) $('#app > .page, #app > .chat, #app > .fy')?.classList.add(anim);
  if (r.p[0] !== (ui.lastRoute.split('?')[0].split('/')[1] || '')) $('.nav a.on')?.classList.add('bump');
  ui.live = !!v.live; ui.chat = !!v.chat;
  if (!v.live) setAmb(v.amb || '');
  if (same && !v.live) scrollTo(0, y); else if (!same) scrollTo(0, 0);
  ui.lastRoute = r.key;
  if (fid) { const el = document.getElementById(fid); if (el) { el.focus({preventScroll: true}); if (sel) try { el.setSelectionRange(...sel); } catch {} } }
  $$('textarea[data-draft]').forEach(grow);
  const m = $('#msgs'); if (m) m.scrollTop = !same || atBottom ? m.scrollHeight : mTop;
  v.after?.();
  updateBadges();
  requestAnimationFrame(markLoaded);
}
// Serif headings with the last word set in italic accent, e.g. "Afters near *you*".
function accent(root) {
  for (const h of root.querySelectorAll('.hdr h1, .sec h2, .sheet h3')) {
    if (h.children.length || h.dataset.acc) continue;
    const t = h.textContent.trim(), i = t.lastIndexOf(' ');
    h.dataset.acc = 1; if (i < 0) continue;
    h.innerHTML = esc(t.slice(0, i + 1)) + '<em>' + esc(t.slice(i + 1)) + '</em>';
  }
}
// Background changes (bots, timers): re-render gently, never under the user's feet.
function refresh() {
  cancelAnimationFrame(rr);
  rr = requestAnimationFrame(() => {
    updateBadges();
    if (!api.me()) return;
    const sh = $('#layer .sheet[data-comments]'); if (sh) { const l = $('#cmts', sh); if (l) l.innerHTML = repliesHTML(sh.dataset.comments); }
    for (const id of Object.keys(db.posts)) if ($(`[data-pp="${id}"]`)) patchPost(id);
    if (route().p[0] === 'threads' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { const l = $('#tlist'); if (l && !$('#layer').children.length) { const y = scrollY; l.innerHTML = threadsBody(); scrollTo(0, y); } return; }
    for (const el of $$('[data-cn]')) patchUser(el.dataset.cn);
    if (ui.live || $('#layer').children.length || $('.sv')) return;
    if (!ui.chat && /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    render();
  });
}
addEventListener('hashchange', () => { closeLayer(); render(); });
const grow = t => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 140) + 'px'; };

// ---------- swipe between the Home tabs ----------
const TABS = ['connects', 'foryou', 'explore'];
addEventListener('touchstart', () => { ui.touching = true; }, {capture: true, passive: true});
for (const t of ['touchend', 'touchcancel']) addEventListener(t, () => { ui.touching = false; }, {capture: true, passive: true});
document.addEventListener('touchend', () => { ui.touching = false; }, {capture: true, passive: true});
let sw = null;
const swTarget = () => $('#app > .fy') || $('#app > .page') || $('.skwrap > .fy') || $('.skwrap > .page');
addEventListener('touchstart', e => {
  sw = null;
  if (e.touches.length > 1 || !TABS.includes(route().p[0]) || $('#layer').children.length || $('.sv')) return;
  if (e.target.closest('.hscroll,.chips,.srow,input,textarea,.rail,.nav')) return;
  sw = {x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now(), lock: null, dx: 0};
}, {passive: true});
addEventListener('touchmove', e => {
  if (!sw) return;
  const dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y;
  if (!sw.lock && Math.hypot(dx, dy) > 10) sw.lock = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
  if (sw.lock !== 'x') return;
  const i = TABS.indexOf(route().p[0]), edge = (dx > 0 && i === 0) || (dx < 0 && i === TABS.length - 1);
  sw.dx = edge ? dx * .25 : dx;
  const el = swTarget(); if (el) { el.style.transition = 'none'; el.style.transform = `translateX(${sw.dx * .92}px)`; el.style.opacity = 1 - Math.min(.35, Math.abs(sw.dx) / 900); }
}, {passive: true});
addEventListener('touchend', () => {
  if (!sw || sw.lock !== 'x') { sw = null; return; }
  const {dx, t} = sw; sw = null;
  const i = TABS.indexOf(route().p[0]), v = Math.abs(dx) / (performance.now() - t), j = i + (dx < 0 ? 1 : -1);
  const el = swTarget();
  if ((Math.abs(dx) > 70 || (v > .45 && Math.abs(dx) > 25)) && j >= 0 && j < TABS.length) {
    // carry the finger's momentum: glide the current tab off, then the next one glides in from the other side
    if (el) { el.style.transition = 'transform .2s cubic-bezier(.4,0,.7,1), opacity .2s'; el.style.transform = `translateX(${dx < 0 ? -42 : 42}%)`; el.style.opacity = '0'; }
    setTimeout(() => { location.hash = '#/' + TABS[j]; }, 150); return;
  }
  if (el) { el.style.transition = 'transform .42s cubic-bezier(.2,.9,.25,1.1), opacity .3s'; el.style.transform = ''; el.style.opacity = ''; }
});
addEventListener('touchcancel', () => { sw = null; const el = swTarget(); if (el) { el.style.transform = ''; el.style.opacity = ''; } });

// ---------- touch gestures: pull to refresh, swipe down to close, edge swipe back ----------
const ptr = document.createElement('div'); ptr.id = 'ptr'; ptr.innerHTML = '<i></i>'; document.body.appendChild(ptr);
const rubber = (d, max) => max * (1 - Math.exp(-d / (max * 1.6)));  // feels like iOS: easy at first, heavier the further you pull
const springBack = (el, extra = '') => { if (!el) return; el.style.transition = 'transform .38s cubic-bezier(.2,.9,.25,1.15)' + extra; el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 400); };
let g = null;
const ROOT_PAGES = ['foryou', 'connects', 'explore', 'threads', 'afters', 'inbox'];
addEventListener('touchstart', e => {
  g = null;
  if (e.touches.length > 1 || $('.lightbox') || $('.sv')) return;
  const t = e.touches[0], x = t.clientX, y = t.clientY, tgt = e.target;
  const layer = $('#layer').firstElementChild;
  if (layer) {
    // Sheets: drag down from the handle, or anywhere once the sheet is scrolled to its top.
    const sh = tgt.closest('.sheet'), fh = tgt.closest('.full .fh');
    if (sh && (tgt.closest('.grab') || sh.scrollTop <= 0) && !tgt.closest('input,textarea,.hscroll,.chips')) g = {k: 'sheet', el: sh, scrim: sh.parentElement, x, y, t: performance.now()};
    else if (fh) g = {k: 'sheet', el: fh.parentElement, x, y, t: performance.now()};
    return;
  }
  if (tgt.closest('input,textarea,.globe-wrap,.gtools,.acarousel')) return;
  const p = route().p[0];
  // Edge swipe back on pages you got to from somewhere (there's no browser back gesture in the installed app).
  if (x < 28 && !ROOT_PAGES.includes(p) && !TABS.includes(p)) { g = {k: 'back', el: $('#app > .page, #app > .chat, #app > .fy'), x, y, t: performance.now()}; return; }
  if (tgt.closest('.hscroll,.rail,.nav,#msgs') || p === 'chat') return;
  const sc = $('#app > .fy');
  if ((sc ? sc.scrollTop : scrollY) > 0) return;
  g = {k: 'pull', el: swTarget(), sc, x, y, t: performance.now()};
}, {passive: true});
addEventListener('touchmove', e => {
  if (!g) return;
  const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
  if (!g.lock) {
    if (Math.hypot(dx, dy) < 8) return;
    g.lock = g.k === 'back' ? (dx > Math.abs(dy) ? 1 : -1) : (dy > Math.abs(dx) * 1.2 ? 1 : -1);
    if (g.lock < 0 || !g.el) { g = null; return; }
    if (g.k === 'pull' && (g.sc ? g.sc.scrollTop : scrollY) > 0) { g = null; return; }
    g.el.style.transition = 'none'; if (g.scrim) g.scrim.style.transition = 'none';
  }
  if (e.cancelable) e.preventDefault();
  if (g.k === 'pull') {
    g.d = rubber(Math.max(0, dy), 120);
    g.el.style.transform = `translateY(${g.d}px)`;
    const k = Math.min(1, g.d / 70);
    ptr.style.opacity = k; ptr.style.transform = `translate(-50%, ${g.d * .55 - 20}px) rotate(${g.d * 3}deg) scale(${.6 + k * .4})`;
    ptr.classList.toggle('ready', g.d >= 70);
  } else if (g.k === 'sheet') {
    g.d = Math.max(0, dy) || -rubber(Math.max(0, -dy), 20);
    g.el.style.transform = `translateY(${g.d}px)`;
    if (g.scrim) g.scrim.style.backgroundColor = `rgba(0,0,0,${.55 * Math.max(0, 1 - g.d / 500)})`;
  } else {
    g.d = Math.max(0, dx);
    g.el.style.transform = `translateX(${g.d}px)`; g.el.style.boxShadow = '-20px 0 40px rgba(0,0,0,.5)';
  }
}, {passive: false});
addEventListener('touchend', () => {
  if (!g) return;
  const G = g; g = null; if (!G.lock || G.lock < 0 || !G.el) return;
  const v = (G.d || 0) / (performance.now() - G.t);
  if (G.k === 'pull') {
    if (G.d >= 70) {
      ptr.classList.add('spin'); ptr.style.transition = 'transform .3s, opacity .3s'; ptr.style.transform = 'translate(-50%, 22px)';
      G.el.style.transition = 'transform .3s cubic-bezier(.2,.9,.3,1)'; G.el.style.transform = 'translateY(56px)';
      setTimeout(() => { pullRefresh(); hidePtr(); springBack(swTarget()); }, 750);
    } else { hidePtr(); springBack(G.el); }
  } else if (G.k === 'sheet') {
    if (G.d > 120 || (v > .5 && G.d > 40)) {
      G.el.style.transition = 'transform .24s cubic-bezier(.4,0,1,1)'; G.el.style.transform = 'translateY(110%)';
      if (G.scrim) { G.scrim.style.transition = 'background-color .24s'; G.scrim.style.backgroundColor = 'rgba(0,0,0,0)'; }
      setTimeout(() => closeLayer(true), 230);
    } else { springBack(G.el); if (G.scrim) { G.scrim.style.transition = 'background-color .3s'; G.scrim.style.backgroundColor = ''; } }
  } else {
    if (G.d > 110 || (v > .5 && G.d > 40)) {
      G.el.style.transition = 'transform .22s cubic-bezier(.4,0,1,1)'; G.el.style.transform = 'translateX(100%)';
      ui.goingBack = true; setTimeout(() => A.back(), 200);
    } else { springBack(G.el); setTimeout(() => { if (G.el) G.el.style.boxShadow = ''; }, 400); }
  }
});
addEventListener('touchcancel', () => { if (g?.el) springBack(g.el); hidePtr(); g = null; });
function hidePtr() { ptr.classList.remove('ready', 'spin'); ptr.style.transition = 'transform .3s, opacity .25s'; ptr.style.opacity = 0; ptr.style.transform = 'translate(-50%, -20px)'; setTimeout(() => { ptr.style.transition = ''; }, 320); }
// Nothing comes from a server yet, so a refresh re-reads local data: new bot activity, fresh times, re-ranked feed.
function pullRefresh() {
  const before = api.unreadTotal() + api.unreadNotifs() + api.incoming().length;
  const r = route();
  if (r.p[0] === 'foryou') ui.scroll.fy = 0;
  ui.forceSk = true;
  render();
  setTimeout(() => { const after = api.unreadTotal() + api.unreadNotifs() + api.incoming().length; toast(after > before ? `${after - before} new` : 'You’re up to date', 'check'); }, SKELETON_MS + 60);
}

// ---------- layers: sheets, full screens, toast, lightbox ----------
function sheet(html, {data = ''} = {}) {
  const l = $('#layer');
  l.innerHTML = `<div class="scrim" data-ov><div class="sheet" ${data}><div class="grab"></div>${html}</div></div>`;
  document.body.style.overflow = 'hidden';
  return $('.sheet', l);
}
function full(html) {
  const l = $('#layer');
  l.innerHTML = `<div class="full">${html}</div>`;
  document.body.style.overflow = 'hidden';
  $$('textarea', l).forEach(grow);
  setTimeout(() => $('[autofocus]', l)?.focus(), 60);
  return $('.full', l);
}
function closeLayer(instant = false) {
  const l = $('#layer'); if (!l.innerHTML) return;
  const node = l.firstElementChild; l.innerHTML = ''; document.body.style.overflow = ''; stopScan?.(); stopCam();
  if (instant || !node || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Play the exit on a detached copy so the layer is free for whatever opens next.
  node.classList.add('leaving'); node.style.pointerEvents = 'none'; document.body.appendChild(node);
  setTimeout(() => node.remove(), 260);
}
let toastT = 0;
function toast(msg, ic = '') { const t = $('#toast'); t.innerHTML = (ic ? icon(ic, 17, 2.2) : '') + `<span>${esc(msg)}</span>`; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2300); }
function lightbox(s) {
  const el = document.createElement('div'); el.className = 'lightbox'; el.innerHTML = `<img src="${s}" alt="">`; document.body.appendChild(el);
  const img = el.firstElementChild, shut = () => { el.classList.add('leaving'); setTimeout(() => el.remove(), 200); };
  let y0 = null, d = 0;
  el.onclick = () => { if (!d) shut(); };
  el.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; d = 0; img.style.transition = 'none'; }, {passive: true});
  el.addEventListener('touchmove', e => { if (y0 === null) return; d = e.touches[0].clientY - y0; e.preventDefault(); img.style.transform = `translateY(${d}px) scale(${1 - Math.min(.2, Math.abs(d) / 1200)})`; el.style.backgroundColor = `rgba(0,0,0,${.94 * Math.max(.2, 1 - Math.abs(d) / 400)})`; }, {passive: false});
  el.addEventListener('touchend', () => { y0 = null; if (Math.abs(d) > 110) { img.style.transition = 'transform .2s ease-in'; img.style.transform = `translateY(${Math.sign(d) * 60}vh)`; shut(); } else { img.style.transition = 'transform .3s cubic-bezier(.2,.9,.25,1.15)'; img.style.transform = ''; el.style.backgroundColor = ''; setTimeout(() => { d = 0; }, 50); } });
}
function resizeImage(file, max = 1280, q = .82) {
  return new Promise((res, rej) => {
    if (!file?.type.startsWith('image/')) return rej(new Error('Pick an image file.'));
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', q)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Couldn’t read that image.')); };
    img.src = url;
  });
}
async function shareLink(url, text) {
  if (navigator.share) { try { await navigator.share({title: 'Kite', text, url}); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast('Link copied', 'check'); } catch { toast(url); }
}
const baseURL = () => location.href.split('#')[0];

// comments sheet
function openComments(pid) {
  const p = api.post(pid); if (!p) return;
  const sh = sheet(`<h3>${api.commentCount(pid)} comments</h3><div id="cmts" style="margin:0 -14px;max-height:52dvh;overflow-y:auto">${repliesHTML(pid)}</div>
    <form class="composer-bar" data-form="reply" data-id="${pid}" style="margin:10px -14px -16px;border-radius:0">${av(api.me(), 34)}<div class="field"><textarea id="ta-sheet" data-draft="reply-${pid}" rows="1" placeholder="Add a comment…">${esc(ui.drafts['reply-' + pid] || '')}</textarea></div><button class="ib send" type="submit">${icon('send', 19, 2)}</button></form>`, {data: `data-comments="${pid}"`});
  if (matchMedia('(hover:hover)').matches) $('#ta-sheet', sh)?.focus();
}
// why am I seeing this
function openWhy(pid) {
  const p = api.post(pid); if (!p) return;
  const u = api.user(p.author), mine = p.author === db.me;
  sheet(`<div class="who">${av(u, 46)}<div><b>${esc(u.name)}</b><span>${esc(p.text || 'Photo')}</span></div></div>
    ${mine ? '' : `<div class="why"><b>Why you're seeing this</b>${api.why(p).map(([ic, t]) => `<div>${icon(ic, 18)}<span>${esc(t)}</span></div>`).join('')}<a href="#" data-act="interests">Manage your interests</a></div>`}
    <div class="grp">${mine ? `<button data-act="delpost" data-id="${pid}" class="danger">${icon('trash', 20)} Delete post</button>` : `<button data-act="notint" data-id="${pid}">${icon('ban', 20)} Not interested</button><button data-act="mute" data-uid="${u.id}">${icon('eyeoff', 20)} Hide posts from ${esc(first(u))}</button>`}
      <button data-act="share" data-id="${pid}">${icon('share', 20)} Share</button><button data-act="copylink" data-id="${pid}">${icon('link', 20)} Copy link</button>
      ${mine ? '' : `<button data-act="report" data-id="${pid}" class="danger">${icon('flag', 20)} Report</button>`}</div>
    <button class="btn w lg block" data-act="close">Done</button>`);
}
function openQR() {
  const me = api.me(), url = baseURL() + '#/u/' + me.handle.toLowerCase() + '?c=1';
  sheet(`<div style="padding-top:44px"><div class="qrcard">${av(me, 72)}<b>${esc(me.name)}</b><span>@${esc(me.handle)}${headline(me) ? ' · ' + esc(headline(me)) : ''}</span>${QR.svg(url)}</div></div>
    <p class="mute" style="text-align:center;margin:0 0 16px;font-size:15px">Let people you meet scan this to connect with you.</p>
    <div style="display:flex;gap:8px"><button class="btn w lg" style="flex:1" data-act="shareqr">${icon('share', 18)} Share</button><button class="btn g lg" style="flex:1" data-act="copyqr">${icon('copy', 18)} Copy link</button></div>
    ${'BarcodeDetector' in window ? `<button class="btn g lg block" style="margin-top:8px" data-act="scan">${icon('camera', 18)} Scan someone's code</button>` : ''}`);
}
let scanStream = null;
function stopScan() { scanStream?.getTracks().forEach(t => t.stop()); scanStream = null; }
async function openScan() {
  const f = full(`<div class="fh"><button class="ib s" data-act="close">${icon('x', 20)}</button><div class="t">Scan a Kite code</div><span style="width:40px"></span></div>
    <div class="fb" style="display:grid;place-items:center"><video id="scanv" playsinline muted style="width:100%;border-radius:28px;background:#111;aspect-ratio:3/4;object-fit:cover"></video><p class="mute">Point your camera at someone's QR.</p></div>`);
  try {
    scanStream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment'}});
    const v = $('#scanv', f); v.srcObject = scanStream; await v.play();
    const det = new BarcodeDetector({formats: ['qr_code']});
    const loop = async () => {
      if (!scanStream) return;
      try { const r = await det.detect(v); const raw = r[0]?.rawValue; if (raw && raw.includes('#/u/')) { closeLayer(); location.hash = raw.slice(raw.indexOf('#')); return; } } catch {}
      setTimeout(loop, 300);
    };
    loop();
  } catch { toast('Camera not available'); closeLayer(); }
}
// ---------- camera: opens straight to a live viewfinder (TikTok), captures back + front (BeReal) ----------
const CAM_MODES = [['post', 'Post'], ['story', 'Story'], ['thread', 'Thread'], ['after', 'After']];
const cam = {stream: null, facing: 'environment', mode: 'post', shots: null, swap: false, busy: false};
function stopCam() { cam.stream?.getTracks().forEach(t => t.stop()); cam.stream = null; }
async function startCam(facing) {
  stopCam(); cam.facing = facing;
  const v = $('#camv'); if (!v) return false;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('no camera');
    cam.stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: facing, width: {ideal: 1440}, height: {ideal: 1920}}, audio: false});
    if (!$('#camv')) { stopCam(); return false; }   // closed while the browser was asking
    v.srcObject = cam.stream; v.classList.toggle('mirror', facing === 'user'); await v.play().catch(() => {});
    $('.cam')?.classList.remove('nocam'); return true;
  } catch { $('.cam')?.classList.add('nocam'); return false; }
}
function openCamera(mode = 'post') {
  cam.mode = mode; cam.shots = null; cam.swap = false; cam.busy = false;
  full(`<div class="cam" data-mode="${mode}">
    <div class="camframe"><video id="camv" playsinline muted autoplay></video>
      <div class="camoff"><img src="${art('cam-view')}" alt=""><span>Camera off · demo shots</span></div>
      <div class="camflash"></div><div class="caminset" hidden></div><div class="camhint" hidden></div></div>
    <div class="fh camtop"><button class="ib" data-act="close" aria-label="Close">${icon('x', 24, 2)}</button><b class="camlogo">Kite.</b><button class="ib" data-act="camflip" aria-label="Flip camera">${icon('flip', 22, 2)}</button></div>
    <div class="cambot"><div class="cammodes">${CAM_MODES.map(([k, l]) => `<button data-act="cammode" data-m="${k}" class="${k === mode ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="camrow"><label class="camgal" aria-label="Choose from library">${icon('image', 22)}<input type="file" accept="image/*" class="sr" data-camimg></label>
        <button class="shutter" data-act="shoot" aria-label="Take photo"><i></i></button>
        <button class="camgal" data-act="camflip" aria-label="Flip camera">${icon('flip', 22, 2)}</button></div></div></div>`);
  startCam(cam.facing);
  // swipe sideways on the viewfinder to change mode, like TikTok
  const el = $('.cam'); let x0 = null;
  el.addEventListener('touchstart', e => { x0 = e.target.closest('.cambot,.camtop') ? null : e.touches[0].clientX; }, {passive: true});
  el.addEventListener('touchend', e => {
    if (x0 === null || cam.shots) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) < 50) return;
    const i = CAM_MODES.findIndex(m => m[0] === cam.mode), j = Math.max(0, Math.min(1, i + (dx < 0 ? 1 : -1))); if (j !== i) camMode(CAM_MODES[j][0]);
  });
}
function camMode(m) {
  if (m === 'thread') { closeLayer(true); comp.text = ''; comp.image = ''; comp.event = null; return openComposer('thread'); }
  if (m === 'after') { closeLayer(true); comp.host = null; return openHost(); }
  cam.mode = m; const c = $('.cam'); if (!c) return; c.dataset.mode = m;
  $$('.cammodes button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
}
function camFlip() {
  if (cam.busy || cam.shots) return;
  const c = $('.camframe'); c?.classList.add('flipping'); setTimeout(() => c?.classList.remove('flipping'), 400);
  startCam(cam.facing === 'user' ? 'environment' : 'user');
}
// Grab the current frame cropped to 3:4 (mirrored for the selfie camera); demo art when there's no camera.
function camGrab(seed) {
  const v = $('#camv'), W = 900, H = 1200, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  if (cam.stream && v?.videoWidth) {
    const vw = v.videoWidth, vh = v.videoHeight, k = Math.max(W / vw, H / vh), dw = vw * k, dh = vh * k;
    if (cam.facing === 'user') { x.translate(W, 0); x.scale(-1, 1); }
    x.drawImage(v, (W - dw) / 2, (H - dh) / 2, dw, dh);
    return Promise.resolve(cv.toDataURL('image/jpeg', .85));
  }
  return new Promise(res => { const i = new Image(); i.onload = () => { x.drawImage(i, 0, 0, W, H); res(cv.toDataURL('image/jpeg', .85)); }; i.src = art(seed); });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
function flash() { const f = $('.camflash'); if (!f) return; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
async function camShoot() {
  if (cam.busy || cam.shots || !$('.cam')) return; cam.busy = true;
  const c = $('.cam'), hint = $('.camhint'), inset = $('.caminset'), firstFacing = cam.facing;
  c.classList.add('shooting'); flash();
  const main = await camGrab('demo-' + Date.now());
  inset.hidden = false; inset.style.backgroundImage = `url(${main})`;
  hint.hidden = false; hint.textContent = 'Now smile…';
  const live = await startCam(firstFacing === 'user' ? 'environment' : 'user');
  await wait(live ? 900 : 650);
  if (!$('.cam')) { cam.busy = false; return; }
  flash();
  const second = await camGrab('selfie-' + Date.now());
  stopCam(); cam.facing = firstFacing;
  cam.shots = {main, second}; cam.busy = false; c.classList.remove('shooting');
  camReview();
}
// BeReal layout: main photo full frame, the other one in a rounded inset top-left.
function compose(mainSrc, insetSrc) {
  const W = 900, H = 1200, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  return Promise.all([mainSrc, insetSrc].map(u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; }))).then(([a, b]) => {
    x.drawImage(a, 0, 0, W, H);
    const iw = 270, ih = 360, ix = 34, iy = 34, rr = 30;
    x.save(); x.beginPath(); x.roundRect(ix - 5, iy - 5, iw + 10, ih + 10, rr + 5); x.fillStyle = '#000'; x.fill();
    x.beginPath(); x.roundRect(ix, iy, iw, ih, rr); x.clip(); x.drawImage(b, ix, iy, iw, ih); x.restore();
    return cv.toDataURL('image/jpeg', .82);
  });
}
function camReview() {
  const c = $('.cam'); if (!c || !cam.shots) return;
  const [m, i] = cam.swap ? [cam.shots.second, cam.shots.main] : [cam.shots.main, cam.shots.second];
  c.classList.add('review');
  $('.camframe').innerHTML = `<img class="camshot" src="${m}" alt=""><button class="caminset on" data-act="camswap" aria-label="Swap photos" style="background-image:url(${i})"></button>`;
  $('.camrow').innerHTML = `<button class="btn g" data-act="camretake">Retake</button><button class="btn w" data-act="camuse">Next ${icon('chev', 16, 2.4)}</button>`;
}
function camRetake() { const mode = cam.mode; closeLayer(true); openCamera(mode); }
async function camUse() {
  const [m, i] = cam.swap ? [cam.shots.second, cam.shots.main] : [cam.shots.main, cam.shots.second];
  const img = await compose(m, i), mode = cam.mode;
  closeLayer(true);
  if (mode === 'story') { comp.story = {bg: ['#111', '#000'], text: '', image: img}; openStoryComposer(); }
  else { comp.text = ''; comp.event = null; comp.image = img; openComposer('photo'); }
}
// Picking from the library skips the dual capture and goes straight on.
async function camLibrary(file) {
  try {
    const img = await resizeImage(file); const mode = cam.mode; closeLayer(true);
    if (mode === 'story') { comp.story = {bg: ['#111', '#000'], text: '', image: img}; openStoryComposer(); }
    else { comp.text = ''; comp.event = null; comp.image = img; openComposer('photo'); }
  } catch (e) { toast(e.message); }
}
function openPlus() {
  sheet(`<h3>Create</h3><div class="plusgrid">
    <button data-act="newpost"><span class="i" style="background:rgba(90,169,255,.16);color:var(--blue)">${icon('image', 22)}</span><span><b>Post</b><span>Share a photo</span></span></button>
    <button data-act="newthread"><span class="i" style="background:rgba(167,139,250,.16);color:#a78bfa">${icon('threads', 22)}</span><span><b>Thread</b><span>Start a conversation</span></span></button>
    <button data-act="newstory"><span class="i" style="background:rgba(255,95,162,.16);color:#ff5fa2">${icon('story', 22)}</span><span><b>Story</b><span>Gone in 24 hours</span></span></button>
    <button data-act="host"><span class="i" style="background:rgba(106,146,255,.16);color:var(--gold)">${icon('cal', 22)}</span><span><b>Host an After</b><span>Get people together</span></span></button></div>`);
}
const comp = {};
function worldPicker(sel) {
  return `<div class="field"><span>World</span><div class="ipick" style="gap:6px">${WORLDS.map(w => `<button type="button" class="chip sm ${sel === w.id ? 'on' : ''}" data-act="cw" data-w="${w.id}"><span class="dot" style="background:${w.color}"></span>${esc(w.name)}</button>`).join('')}</div></div>`;
}
function openComposer(kind) {
  comp.kind = kind; comp.world ||= api.me().interests[0] || null;
  const going = api.upcoming().filter(e => api.isGoing(e));
  const f = kind === 'photo'
    ? `<label class="picker">${comp.image ? `<img src="${comp.image}" alt=""><button type="button" class="ib glass rm" data-act="cimgrm">${icon('x', 18)}</button>` : `<span>${icon('image', 34, 1.5)}<br><b style="color:var(--text);display:block;margin-top:8px">Add a photo</b>Tap to choose</span>`}<input type="file" accept="image/*" class="sr" data-cimg></label>
      <label class="field"><span>Caption</span><textarea id="c-text" rows="3" maxlength="500" placeholder="Say something about it…">${esc(comp.text || '')}</textarea></label>`
    : `<textarea id="c-text" class="ta-big" maxlength="500" placeholder="Start a thread…" autofocus>${esc(comp.text || '')}</textarea><div class="cnt" id="c-cnt" style="text-align:right;margin-bottom:10px">${500 - (comp.text || '').length}</div>`;
  full(`<div class="fh"><button class="ib s" data-act="close">${icon('x', 20)}</button><div class="t">${kind === 'photo' ? 'New post' : 'New thread'}</div><button class="btn w sm" data-act="publish">Post</button></div>
    <div class="fb">${f}${worldPicker(comp.world)}
    ${going.length ? `<div class="field"><span>Tag an After (optional)</span><div class="ipick" style="gap:6px">${going.map(e => `<button type="button" class="chip sm ${comp.event === e.id ? 'on' : ''}" data-act="cev" data-id="${e.id}">${icon('cal', 14)}${esc(e.title)}</button>`).join('')}</div></div>` : ''}</div>`);
}
function openStoryComposer() {
  const BG = [['#ff8a3d', '#ff3d8b'], ['#5aa9ff', '#8b5cf6'], ['#34d399', '#0ea5e9'], ['#ffc44d', '#ff6a3d'], ['#1f2937', '#111827'], ['#f472b6', '#a78bfa']];
  comp.story ||= {bg: BG[0], text: '', image: ''};
  const s = comp.story;
  full(`<div class="fh"><button class="ib s" data-act="close">${icon('x', 20)}</button><div class="t">New story</div><button class="btn w sm" data-act="poststory">Share</button></div>
    <div class="fb"><div style="aspect-ratio:9/15;max-height:60dvh;margin:0 auto;border-radius:26px;overflow:hidden;position:relative;display:grid;place-items:center;background:linear-gradient(160deg,${s.bg[0]},${s.bg[1]})">
      ${s.image ? `<img src="${s.image}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">` : ''}
      <textarea id="s-text" maxlength="140" rows="3" placeholder="Type something…" style="position:relative;width:86%;background:none;border:0;outline:none;resize:none;text-align:center;color:#fff;font-size:28px;font-weight:700;text-shadow:0 2px 12px rgba(0,0,0,.35)">${esc(s.text)}</textarea></div>
      <div style="display:flex;gap:10px;justify-content:center;align-items:center;margin-top:14px;flex-wrap:wrap">${BG.map((g, i) => `<button data-act="sbg" data-i="${i}" style="width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,${g[0]},${g[1]});${g[0] === s.bg[0] ? 'box-shadow:0 0 0 2px var(--bg),0 0 0 4px #fff' : ''}"></button>`).join('')}
      <label class="btn g sm" style="cursor:pointer">${icon('image', 16)} Photo<input type="file" accept="image/*" class="sr" data-simg></label>${s.image ? '<button class="btn g sm" data-act="srm">Remove</button>' : ''}</div></div>`);
  comp.BG = BG;
}
function openHost() {
  const d = comp.host ||= {date: new Date(nextDow(6, 10)).toISOString().slice(0, 10), time: '10:00', city: api.me().city || '', world: api.me().interests[0] || null};
  full(`<div class="fh"><button class="ib s" data-act="close">${icon('x', 20)}</button><div class="t">Host an After</div><button class="btn w sm" data-act="hostgo">Create</button></div>
    <div class="fb"><label class="picker" style="aspect-ratio:16/9">${d.cover || world(d.world)?.cover ? `<img src="${d.cover || src(world(d.world).cover)}" alt="">` : ''}<span class="btn gl sm" style="position:absolute;right:10px;bottom:10px;z-index:1">${icon('image', 15)} ${d.cover ? 'Change' : 'Add cover'}</span><input type="file" accept="image/*" class="sr" data-hcover></label>
      <label class="field"><span>Name</span><input id="h-title" maxlength="60" placeholder="Sunday run club, Founder night…" value="${esc(d.title || '')}"></label>
      <div style="display:flex;gap:8px"><label class="field" style="flex:1.3"><span>Date</span><input id="h-date" type="date" value="${esc(d.date)}"></label><label class="field" style="flex:1"><span>Time</span><input id="h-time" type="time" value="${esc(d.time)}"></label></div>
      <label class="field"><span>Place</span><input id="h-place" maxlength="60" placeholder="Gadebridge Park café" value="${esc(d.place || '')}"></label>
      <label class="field"><span>City</span><input id="h-city" list="cities" maxlength="40" value="${esc(d.city)}"></label>
      ${worldPicker(d.world)}
      <label class="field"><span>What's the plan?</span><textarea id="h-desc" rows="4" maxlength="600" placeholder="Pace, dress code, what to bring…">${esc(d.desc || '')}</textarea></label>
      <div class="err" id="h-err"></div></div>${citiesList()}`);
}
function hostCollect() { const d = comp.host; for (const k of ['title', 'date', 'time', 'place', 'city', 'desc']) { const el = $('#h-' + k); if (el) d[k] = el.value; } }
function openEditCard() {
  const me = api.me();
  comp.edit ||= {avatar: me.avatar, interests: [...me.interests]};
  const e = comp.edit;
  full(`<div class="fh"><button class="ib s" data-act="close">${icon('x', 20)}</button><div class="t">Edit card</div><button class="btn w sm" data-act="savecard">Save</button></div>
    <div class="fb"><div style="display:flex;justify-content:center;margin:6px 0 18px"><label style="position:relative;cursor:pointer">${av({...me, avatar: e.avatar}, 96)}<span class="ib glass" style="position:absolute;right:-4px;bottom:-4px;width:36px;height:36px">${icon('camera', 18)}</span><input type="file" accept="image/*" class="sr" data-eav></label></div>
      <label class="field"><span>Name</span><input id="e-name" maxlength="40" value="${esc(me.name)}"></label>
      <div style="display:flex;gap:8px"><label class="field" style="flex:1"><span>Role</span><input id="e-role" maxlength="30" value="${esc(me.role)}"></label><label class="field" style="flex:1"><span>Where</span><input id="e-org" maxlength="30" value="${esc(me.org)}"></label></div>
      <label class="field"><span>City</span><input id="e-city" list="cities" maxlength="40" value="${esc(me.city)}"></label>
      <label class="field"><span>Bio</span><textarea id="e-bio" rows="3" maxlength="200">${esc(me.bio)}</textarea></label>
      <div class="field"><span>Worlds</span><div class="ipick" style="gap:6px">${WORLDS.map(w => `<button type="button" class="chip sm ${e.interests.includes(w.id) ? 'on' : ''}" data-act="eint" data-w="${w.id}"><span class="dot" style="background:${w.color}"></span>${esc(w.name)}</button>`).join('')}</div></div></div>${citiesList()}`);
}
function openInterests() {
  const me = api.me();
  sheet(`<h3>Your interests</h3><p class="mute" style="margin:-6px 6px 14px;font-size:15px">Worlds you pick show up more in For You. Kite also learns from what you watch and spark.</p>
    <div class="ipick" style="padding:0 4px 16px">${WORLDS.map(w => { const s = api.score(w.id); return `<button class="chip ${me.interests.includes(w.id) ? 'on' : ''}" data-act="togint" data-w="${w.id}"><span class="dot" style="background:${w.color}"></span>${esc(w.name)}${s > 3 ? ` <span style="opacity:.6">${icon('sparkf', 12)}</span>` : ''}</button>`; }).join('')}</div>
    <button class="btn w lg block" data-act="close">Done</button>`);
}
function openConnList(uid_) {
  const ids = api.connectsOf(uid_), u = api.user(uid_);
  sheet(`<h3>${esc(first(u))}'s connects</h3><div style="margin:0 -14px;max-height:60dvh;overflow-y:auto">${ids.map(api.user).filter(Boolean).map(x => { const e = api.edge(x.id, uid_); return `<div class="rowu" data-href="#/u/${x.handle}">${av(x, 44)}<div class="b"><b>${esc(x.name)}${vf(x)}</b><span>${x.id === db.me ? 'You' : esc(headline(x))} · met at ${esc(e.ctx)}</span></div>${connectBtn(x, 'pill')}</div>`; }).join('') || '<div class="lockn">No connects yet</div>'}</div>
    ${api.user(uid_).connectBase ? `<p class="mute" style="text-align:center;font-size:13px">+ ${fmtN(api.user(uid_).connectBase)} more</p>` : ''}`);
}
function openGoingList(eid) {
  const e = api.event(eid), users = [...e.going].sort((a, b) => api.isConnected(b) - api.isConnected(a)).map(api.user).filter(Boolean);
  sheet(`<h3>${api.goingCount(e)} going</h3><div style="margin:0 -14px;max-height:60dvh;overflow-y:auto">${users.map(x => `<div class="rowu" data-href="#/u/${x.handle}">${av(x, 44)}<div class="b"><b>${esc(x.name)}${vf(x)}</b><span>${x.id === e.host ? 'Host' : x.id === db.me ? 'You' : api.isConnected(x.id) ? 'Connected' : esc(headline(x))}</span></div>${connectBtn(x, 'pill')}</div>`).join('')}</div>
    ${e.goingBase ? `<p class="mute" style="text-align:center;font-size:13px">+ ${e.goingBase} more from around Kite</p>` : ''}`);
}
function openNewDM() {
  const conns = api.connectsOf(db.me).map(api.user).filter(Boolean);
  sheet(`<h3>New message</h3>${conns.length ? `<div style="margin:0 -14px;max-height:60dvh;overflow-y:auto">${conns.map(u => `<div class="rowu" data-act="dm" data-uid="${u.id}">${av(u, 44)}<div class="b"><b>${esc(u.name)}${vf(u)}</b><span>${esc(headline(u))}</span></div></div>`).join('')}</div>` : empty('users', 'No connects yet', 'You can message people once you’re connected.')}
    <div class="lockn" style="padding-bottom:4px">${icon('lock', 15)} You can message your connects</div>`);
}

// stories viewer
let sv = null;
function openStories(startUid) {
  const st = api.stories(), by = {};
  for (const s of st) (by[s.author] ||= []).push(s);
  for (const k in by) by[k].sort((a, b) => a.created - b.created);
  const order = $$('.srow [data-act="story"]').map(b => b.dataset.uid).filter(u => by[u]);
  if (!order.includes(startUid)) order.unshift(startUid);
  let ui_ = order.indexOf(startUid), si = Math.max(0, by[startUid].findIndex(s => !api.seen(s.id)));
  if (startUid === db.me) si = 0;
  const el = document.createElement('div'); el.className = 'sv'; document.body.appendChild(el); document.body.style.overflow = 'hidden';
  let t0 = 0, raf = 0, paused = false, el_ = 0;
  const show = () => {
    const list = by[order[ui_]], s = list[si], u = api.user(s.author), img = src(s.image);
    api.markSeen(s.id);
    const bg = s.bg || ['#2a2a30', '#111'];
    el.innerHTML = `<div class="card2" style="background:linear-gradient(160deg,${bg[0]},${bg[1]})">
      <div class="bars">${list.map((x, i) => `<i class="${i < si ? 'done' : ''}"><b ${i === si ? 'id="svb"' : ''}></b></i>`).join('')}</div>
      <div class="tp">${av(u, 34)}<span class="sp"><b>${esc(u.name)}</b> <span style="opacity:.75">${rel(s.created)}</span></span>${u.id === db.me ? `<button data-sv="del">${icon('trash', 20)}</button>` : ''}<button data-sv="close">${icon('x', 24, 2)}</button></div>
      ${img ? `<img class="simg" src="${img}" alt="">` : ''}${s.text ? `<div class="stext">${esc(s.text)}</div>` : ''}
      <div class="tapl" data-sv="prev"></div><div class="tapr" data-sv="next"></div>
      ${u.id !== db.me ? `<form class="reply" data-sv-form><input class="glass-l" placeholder="Reply to ${esc(first(u))}…" maxlength="300"><button type="button" class="e glass-l" data-sv="react" data-e="🔥">🔥</button><button type="button" class="e glass-l" data-sv="react" data-e="❤️">❤️</button></form>` : ''}</div>`;
    t0 = performance.now(); el_ = 0;
  };
  const next = () => { if (si < by[order[ui_]].length - 1) si++; else if (ui_ < order.length - 1) { ui_++; si = 0; } else return close(); show(); };
  const prev = () => { if (si > 0) si--; else if (ui_ > 0) { ui_--; si = by[order[ui_]].length - 1; } show(); };
  const tick = t => { const typingNow = document.activeElement?.closest?.('.sv'); if (!paused && !typingNow) { el_ = t - t0; const b = $('#svb'); if (b) b.style.width = Math.min(100, el_ / 50) + '%'; if (el_ >= 5000) next(); } else t0 = t - el_; if (sv) raf = requestAnimationFrame(tick); };
  const close = () => { cancelAnimationFrame(raf); sv = null; document.body.style.overflow = ''; el.classList.add('leaving'); setTimeout(() => el.remove(), 220); render(); };
  let sd = null, dragged = false;
  el.addEventListener('touchstart', e => { if (e.target.closest('form,input')) return; sd = {y: e.touches[0].clientY, x: e.touches[0].clientX, t: performance.now()}; dragged = false; }, {passive: true});
  el.addEventListener('touchmove', e => {
    if (!sd) return; const dy = e.touches[0].clientY - sd.y, dx = e.touches[0].clientX - sd.x;
    if (!dragged && (dy < 10 || Math.abs(dx) > dy)) return;
    dragged = true; paused = true; e.preventDefault();
    const c = $('.card2', el); c.style.transition = 'none'; c.style.transform = `translateY(${dy}px) scale(${1 - Math.min(.15, dy / 1500)})`; c.style.borderRadius = Math.min(30, dy / 4) + 'px';
    el.style.backgroundColor = `rgba(0,0,0,${Math.max(0, 1 - dy / 450)})`;
  }, {passive: false});
  el.addEventListener('touchend', e => {
    if (!sd) return; const dy = e.changedTouches[0].clientY - sd.y, v = dy / (performance.now() - sd.t); sd = null;
    if (!dragged) return; paused = false;
    const c = $('.card2', el);
    if (dy > 130 || (v > .5 && dy > 50)) { c.style.transition = 'transform .22s ease-in, opacity .22s'; c.style.transform = 'translateY(70%) scale(.8)'; c.style.opacity = 0; close(); }
    else { c.style.transition = 'transform .35s cubic-bezier(.2,.9,.25,1.15), border-radius .35s'; c.style.transform = ''; c.style.borderRadius = ''; el.style.backgroundColor = ''; }
  });
  el.addEventListener('click', e => { if (dragged) { e.stopPropagation(); dragged = false; } }, true);
  const sendReply = text => {
    const s = by[order[ui_]][si], o = s.author;
    if (!api.isConnected(o)) return toast(`Connect with ${first(api.user(o))} to reply`);
    const c = api.dm(o); api.send(c.id, {text: `${text}\n↪ replied to your story`}); toast('Sent', 'check');
  };
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-sv]')?.dataset.sv;
    if (a === 'close') close(); else if (a === 'next') next(); else if (a === 'prev') prev();
    else if (a === 'del') { const s = by[order[ui_]][si]; api.delStory(s.id); by[order[ui_]].splice(si, 1); if (!by[order[ui_]].length) return close(); si = Math.min(si, by[order[ui_]].length - 1); show(); }
    else if (a === 'react') { sendReply(e.target.closest('[data-e]').dataset.e); next(); }
  });
  el.addEventListener('submit', e => { e.preventDefault(); const i = e.target.querySelector('input'); if (i.value.trim()) { sendReply(i.value.trim()); i.value = ''; i.blur(); } });
  el.addEventListener('pointerdown', e => { if (e.target.closest('.tapl,.tapr')) paused = true; });
  el.addEventListener('pointerup', () => paused = false); el.addEventListener('pointercancel', () => paused = false);
  sv = {close, next, prev}; show(); raf = requestAnimationFrame(tick);
}

// voice notes
let rec = null;
async function startRec() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast('Voice notes need a newer browser');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({audio: true});
    const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(m => MediaRecorder.isTypeSupported?.(m)) || '';
    const mr = new MediaRecorder(stream, mime ? {mimeType: mime, audioBitsPerSecond: 24000} : {});
    const chunks = []; mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec = {mr, stream, chunks, t0: Date.now(), cancel: false};
    mr.start(250);
    const f = $('#cbar .field'); f.style.display = 'none';
    const r = document.createElement('div'); r.className = 'rec'; r.id = 'recbar';
    r.innerHTML = `<i></i><span id="rect">0:00</span><span style="flex:1"></span><button type="button" data-act="reccancel" style="color:#fff;font-weight:600">Cancel</button>`;
    f.after(r);
    rec.tm = setInterval(() => { const s = (Date.now() - rec.t0) / 1000; $('#rect').textContent = fmtDur(s); if (s >= 60) stopRec(true); }, 250);
  } catch { toast('Microphone access was blocked'); }
}
function stopRec(send) {
  if (!rec) return;
  const r = rec; rec = null; clearInterval(r.tm);
  r.mr.onstop = () => {
    r.stream.getTracks().forEach(t => t.stop());
    const dur = (Date.now() - r.t0) / 1000;
    if (send && dur > .6) {
      const blob = new Blob(r.chunks, {type: r.mr.mimeType || 'audio/webm'}), fr = new FileReader();
      fr.onload = () => { const cid = $('#cbar')?.dataset.cid; if (cid) { api.send(cid, {audio: fr.result, dur}); render(); } };
      fr.readAsDataURL(blob);
    } else render();
  };
  r.mr.stop();
}
let audioEl = null, playing = null;
function playVoice(id) {
  const s = players[id]; if (!s) return;
  if (playing === id) { audioEl.pause(); return; }
  audioEl?.pause(); audioEl = new Audio(s); playing = id;
  const box = $(`[data-vid="${id}"]`), btn = $('.pb', box), bars = $$('.wave i', box);
  btn.innerHTML = icon('pause', 16);
  audioEl.ontimeupdate = () => { const k = audioEl.currentTime / (audioEl.duration || 1); bars.forEach((b, i) => b.classList.toggle('p', i / bars.length < k)); };
  audioEl.onpause = audioEl.onended = () => { if (playing === id) playing = null; btn.innerHTML = icon('play', 16); bars.forEach(b => b.classList.remove('p')); };
  audioEl.play().catch(() => toast('Can’t play this voice note here'));
}
function ics(e) {
  const f = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kite//Afters//EN', 'BEGIN:VEVENT', `UID:${e.id}@kite`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(e.start)}`, `DTEND:${f(e.end)}`,
    `SUMMARY:${e.title}`, `LOCATION:${e.place}, ${e.city}`, `DESCRIPTION:${(e.desc || '').replace(/\n/g, '\\n')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], {type: 'text/calendar'})); a.download = e.title.replace(/\W+/g, '-') + '.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---------- actions ----------
const A = {
  close: closeLayer,
  shoot: () => camShoot(),
  camflip: () => camFlip(),
  cammode: el => camMode(el.dataset.m),
  camretake: () => camRetake(),
  camswap: () => { cam.swap = !cam.swap; camReview(); },
  camuse: () => camUse(),
  back: () => { ui.goingBack = true; history.length > 1 ? history.back() : (location.hash = '#/foryou'); },
  plus: () => openCamera('post'),
  newpost: () => openCamera('post'),
  newthread: () => { comp.text = ''; comp.image = ''; comp.event = null; openComposer('thread'); },
  newstory: () => openCamera('story'),
  host: () => { comp.host = null; openHost(); },
  cw: el => { comp.text = $('#c-text')?.value ?? comp.text; if (comp.host && $('#h-title')) { hostCollect(); comp.host.world = el.dataset.w; return openHost(); } comp.world = comp.world === el.dataset.w ? null : el.dataset.w; openComposer(comp.kind); },
  cev: el => { comp.text = $('#c-text')?.value ?? ''; comp.event = comp.event === el.dataset.id ? null : el.dataset.id; openComposer(comp.kind); },
  cimgrm: () => { comp.text = $('#c-text')?.value ?? ''; comp.image = ''; openComposer(comp.kind); },
  publish: () => {
    comp.text = $('#c-text')?.value || '';
    if (comp.kind === 'photo' && !comp.image) return toast('Add a photo first');
    try { const p = api.createPost({text: comp.text, image: comp.kind === 'photo' ? comp.image : null, world: comp.world, eventId: comp.event}); closeLayer(); toast(p.kind === 'photo' ? 'Posted' : 'Thread posted', 'check'); location.hash = '#/p/' + p.id; }
    catch (e) { toast(e.message); }
  },
  sbg: el => { comp.story.text = $('#s-text').value; comp.story.bg = comp.BG[+el.dataset.i]; openStoryComposer(); },
  srm: () => { comp.story.text = $('#s-text').value; comp.story.image = ''; openStoryComposer(); },
  poststory: () => { const s = comp.story; s.text = $('#s-text').value.trim(); if (!s.text && !s.image) return toast('Add some text or a photo'); api.addStory(s); closeLayer(); toast('Story shared', 'check'); render(); },
  hostgo: () => {
    hostCollect(); const d = comp.host;
    const start = new Date(`${d.date}T${d.time || '10:00'}`).getTime();
    if (start < Date.now() - HOUR) { $('#h-err').textContent = 'Pick a time in the future.'; return; }
    try { const e = api.hostEvent({...d, start}); closeLayer(); toast('Your After is live', 'check'); location.hash = '#/a/' + e.id; }
    catch (err) { $('#h-err').textContent = err.message; }
  },
  spark: (el, ev) => {
    const on = api.toggleSpark(el.dataset.id); patchPost(el.dataset.id);
    if (on) { const p = api.post(el.dataset.id); if (p?.author !== db.me) maybeNotifyHost(p); requestAnimationFrame(() => $$(`[data-pp="${el.dataset.id}"][data-k=spark]`).forEach(b => b.classList.add('pop'))); }
    if ($('#replies') && !el.dataset.pp) $('#replies').innerHTML = repliesHTML(route().p[1]);
    const sh = $('#cmts'); if (sh && !el.dataset.pp) sh.innerHTML = repliesHTML($('.sheet[data-comments]').dataset.comments);
  },
  save: el => { const on = api.toggleSave(el.dataset.id); patchPost(el.dataset.id); if (on) requestAnimationFrame(() => $$(`[data-pp="${el.dataset.id}"][data-k=save]`).forEach(b => b.classList.add('pop'))); toast(on ? 'Saved' : 'Removed from saved', on ? 'check' : ''); },
  comments: el => openComments(el.dataset.id),
  why: el => openWhy(el.dataset.id),
  expand: el => { el.classList.toggle('open'); el.closest('.slide')?.classList.toggle('expanded', el.classList.contains('open')); },
  connect: el => {
    const u = api.user(el.dataset.uid), pend = api.pendingWith(u.id);
    if (pend && pend.from === db.me) { api.cancelRequest(u.id); toast('Request cancelled'); }
    else { const inc = pend && pend.from === u.id; api.requestConnect(u.id, el.dataset.ctx); toast(inc ? `Connected with ${first(u)}` : `Request sent to ${first(u)}`, 'check'); }
    if (el.dataset.close) closeLayer();
    patchUser(u.id); if (!ui.live) refresh();
  },
  connmenu: el => { const u = api.user(el.dataset.uid); sheet(`<div class="grp"><button data-act="dm" data-uid="${u.id}">${icon('send', 20)} Message</button><button data-act="disconnect" data-uid="${u.id}" class="danger">${icon('userx' in I ? 'userx' : 'x', 20)} Remove connect</button></div><button class="btn g lg block" data-act="close">Cancel</button>`); },
  disconnect: el => { api.disconnect(el.dataset.uid); closeLayer(); toast('Connect removed'); render(); },
  usermenu: el => { const u = api.user(el.dataset.uid); sheet(`<div class="who">${av(u, 46)}<div><b>${esc(u.name)}</b><span>@${esc(u.handle)}</span></div></div><div class="grp"><button data-act="shareuser" data-h="${u.handle}">${icon('share', 20)} Share profile</button><button data-act="mute" data-uid="${u.id}">${icon('eyeoff', 20)} Hide their posts</button><button data-act="report" class="danger">${icon('flag', 20)} Report</button></div><button class="btn w lg block" data-act="close">Done</button>`); },
  shareuser: el => shareLink(baseURL() + '#/u/' + el.dataset.h, 'Find me on Kite'),
  accept: el => { const r = db.requests.find(x => x.id === el.dataset.id); api.accept(el.dataset.id); toast(`Connected with ${first(api.user(r?.from))}`, 'check'); render(); },
  decline: el => { api.decline(el.dataset.id); render(); },
  cancelreq: el => { api.cancelRequest(el.dataset.uid); render(); },
  dm: el => { closeLayer(); const u = api.user(el.dataset.uid); if (!api.isConnected(u.id)) { connectPrompt(u, 'Kite'); return; } location.hash = '#/chat/' + encodeURIComponent(api.dm(u.id).id); },
  newdm: openNewDM,
  qr: () => openQR(),
  shareqr: () => shareLink(baseURL() + '#/u/' + api.me().handle.toLowerCase() + '?c=1', `Connect with me on Kite`),
  copyqr: () => { navigator.clipboard?.writeText(baseURL() + '#/u/' + api.me().handle.toLowerCase() + '?c=1').then(() => toast('Link copied', 'check'), () => toast('Couldn’t copy')); },
  scan: openScan,
  story: el => openStories(el.dataset.uid),
  share: el => { const p = api.post(el.dataset.id); shareLink(baseURL() + '#/p/' + p.id, p.text); },
  copylink: el => { closeLayer(); navigator.clipboard?.writeText(baseURL() + '#/p/' + el.dataset.id).then(() => toast('Link copied', 'check')); },
  notint: el => { api.hide(el.dataset.id); closeLayer(); toast('Got it. You’ll see less like this.'); if (ui.live) { const s = $(`.slide[data-pid="${el.dataset.id}"]`); s?.nextElementSibling?.scrollIntoView({behavior: 'smooth'}); setTimeout(() => s?.remove(), 500); } else render(); },
  mute: el => { const u = api.user(el.dataset.uid); api.mute(u.id); closeLayer(); toast(`You won’t see posts from ${first(u)}`); if (ui.live) $$(`.slide`).forEach(s => { if (api.post(s.dataset.pid)?.author === u.id) s.remove(); }); else render(); },
  unmute: el => { api.unmute(el.dataset.uid); render(); },
  report: () => { closeLayer(); toast('Thanks. We’ll take a look.', 'check'); },
  delpost: el => { closeLayer(); if (!confirm('Delete this post?')) return; api.deletePost(el.dataset.id); toast('Post deleted'); if (route().p[0] === 'p') history.back(); else render(); },
  delreply: el => { api.deletePost(el.dataset.id); const sh = $('#cmts'); if (sh) sh.innerHTML = repliesHTML($('.sheet[data-comments]').dataset.comments); else render(); },
  replyto: el => { const t = $('#ta-sheet') || $('#ta-reply'); if (t) { t.value = `@${el.dataset.h} ` + t.value.replace(/^@\w+\s/, ''); t.dispatchEvent(new Event('input', {bubbles: true})); t.focus(); } },
  lightbox: el => lightbox(el.src),
  xw: el => { ui.exploreW = el.dataset.w; $$('[data-act=xw]').forEach(c => c.classList.toggle('on', c === el)); $('#xres').innerHTML = exploreBody($('#xq').value, ui.exploreW); },
  tf: el => { ui.threadsF = el.dataset.f; render(); },
  tqclear: () => { ui.threadsQ = ''; render(); $('#tq')?.focus(); },
  igspark: el => { const on = api.toggleSpark(el.dataset.id); patchIg(el.dataset.id); if (on) $(`.ig[data-pid="${el.dataset.id}"] [data-act=igspark]`)?.classList.add('pop'); },
  igsave: el => { const on = api.toggleSave(el.dataset.id); patchIg(el.dataset.id); if (on) $(`.ig[data-pid="${el.dataset.id}"] [data-act=igsave]`)?.classList.add('pop'); toast(on ? 'Saved' : 'Removed from saved', on ? 'check' : ''); },
  fqgo: el => { remember(el.dataset.q); location.hash = '#/search?q=' + encodeURIComponent(el.dataset.q); },
  fqdel: el => { const pr = api.prefs(); pr.recent = (pr.recent || []).filter(x => x !== el.dataset.q); save(); $('#fres').innerHTML = searchBody(''); },
  fqclearall: () => { api.prefs().recent = []; save(); $('#fres').innerHTML = searchBody(''); },
  fqclear: () => { location.hash = '#/search'; },
  if: el => { ui.inboxF = el.dataset.f; render(); },
  proftab: el => { ui.profTab[el.dataset.uid] = el.dataset.tab; render(); },
  worldtab: el => { ui.worldTab[el.dataset.w] = el.dataset.tab; render(); },
  joinworld: el => { const me = api.me(), w = el.dataset.w; me.interests = me.interests.includes(w) ? me.interests.filter(x => x !== w) : [...me.interests, w]; if (me.interests.includes(w)) api.bump(w, 2); save(); render(); },
  amode: el => { ui.afterMode = el.dataset.m; render(); },
  af: el => { ui.afterF = el.dataset.f; ui.sel = null; render(); },
  locate: () => { const ll = cityLL(api.me().city) || CITIES.London; globe?.flyTo(ll[0] - .3, ll[1], 7); ui.sel = null; markSel(); },
  nextev: () => { const es = afterFilter(); if (!es.length) return; const i = (es.findIndex(e => e.id === ui.sel) + 1) % es.length; selectEvent(es[i].id, true); },
  going: el => {
    const e = api.event(el.dataset.id), on = api.toggleGoing(e.id);
    toast(on ? `You're going to ${e.title}` : 'Removed from your Afters', on ? 'check' : '');
    if (ui.live) { const b = el; b.className = `btn ${on ? 'gl' : 'w'} sm swap`; b.innerHTML = on ? icon('check', 15, 2.6) + ' Going' : "I'm going"; updateBadges(); } else render();
  },
  goinglist: el => openGoingList(el.dataset.id),
  connlist: el => openConnList(el.dataset.uid),
  ics: el => ics(api.event(el.dataset.id)),
  shareev: el => { const e = api.event(el.dataset.id); shareLink(baseURL() + '#/a/' + e.id, `${e.title} · ${whenLabel(e.start)}`); },
  delevent: el => { if (!confirm('Cancel this After for everyone?')) return; api.deleteEvent(el.dataset.id); toast('After cancelled'); location.hash = '#/afters'; },
  rec: startRec,
  reccancel: () => stopRec(false),
  play: el => playVoice(el.dataset.id),
  rmchatimg: el => { ui.drafts[el.dataset.key + '-img'] = null; render(); },
  editcard: () => { comp.edit = null; openEditCard(); },
  eint: el => { const e = comp.edit, w = el.dataset.w; for (const k of ['name', 'role', 'org', 'city', 'bio']) e[k] = $('#e-' + k).value; e.interests = e.interests.includes(w) ? e.interests.filter(x => x !== w) : [...e.interests, w]; reopenEdit(); },
  savecard: () => { const e = comp.edit, patch = {avatar: e.avatar, interests: e.interests}; for (const k of ['name', 'role', 'org', 'city', 'bio']) patch[k] = $('#e-' + k).value; api.updateProfile(patch); closeLayer(); toast('Card updated', 'check'); render(); },
  interests: () => openInterests(),
  togint: el => { const me = api.me(), w = el.dataset.w; me.interests = me.interests.includes(w) ? me.interests.filter(x => x !== w) : [...me.interests, w]; api.bump(w, me.interests.includes(w) ? 2 : -2); save(); openInterests(); },
  resethidden: () => { api.prefs().hidden = {}; save(); toast('Reset'); render(); },
  export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(db)], {type: 'application/json'})); a.download = `kite-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); toast('Backup downloaded', 'check'); },
  reset: () => { if (!confirm('Reset everything on this device and restore the demo?')) return; localStorage.removeItem(KEY); db = seed(); save(); ui.ob = null; location.hash = '#/foryou'; render(); },
  logout: () => { if (!confirm('Log out? Your account stays on this device.')) return; api.logOut(); ui.ob = null; location.hash = '#/foryou'; render(); },
  login: el => { api.logIn(el.dataset.uid); location.hash = '#/foryou'; render(); toast(`Welcome back, ${first(api.me())}`); },
  start: () => { ui.ob = {step: 0, d: {interests: []}}; render(); },
  obback: () => { obCollect(); if (ui.ob.step === 0) ui.ob = null; else ui.ob.step--; render(); },
  obpick: el => { const d = ui.ob.d, w = el.dataset.w; d.interests = d.interests.includes(w) ? d.interests.filter(x => x !== w) : [...d.interests, w]; render(); },
  obnext: () => {
    obCollect(); const o = ui.ob, d = o.d, err = $('#ob-err');
    if (o.step === 0) {
      d.handle = (d.handle || d.name || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 15);
      if (!d.name?.trim()) return err.textContent = 'Add your name.';
      if (d.handle.length < 2) return err.textContent = 'Handles need at least 2 letters or numbers.';
      if (api.byHandle(d.handle)) return err.textContent = 'That handle is taken. Try another.';
    }
    if (o.step < 2) { o.step++; return render(); }
    try { api.signUp(d); ui.ob = null; location.hash = '#/foryou'; render(); toast(`Welcome to Kite, ${first(api.me())}`, 'check'); }
    catch (e) { err.textContent = e.message; }
  },
};
function reopenEdit() { const e = comp.edit, me = api.me(); const keep = {...me}; Object.assign(me, {name: e.name, role: e.role, org: e.org, city: e.city, bio: e.bio}); openEditCard(); Object.assign(me, keep); }
function maybeNotifyHost() {}

document.addEventListener('click', e => {
  if (e.target.matches('[data-ov]')) return closeLayer();
  if (e.target.closest('.sv')) return;
  const a = e.target.closest('[data-act]');
  const link = e.target.closest('a[href]');
  if (a && link && link !== a && a.contains(link)) return;
  if (a) { e.preventDefault(); e.stopPropagation(); A[a.dataset.act]?.(a, e); return; }
  if (e.target.closest('a,button,input,textarea,label,select,video')) return;
  // double-tap to spark on media
  const dbl = e.target.closest('.slide,[data-dbl]');
  if (dbl) {
    const now = performance.now(), pid = dbl.dataset.pid || dbl.dataset.dbl;
    if (fyTap.el === dbl && now - fyTap.t < 300) {
      fyTap = {t: 0, el: null}; clearTimeout(fyTap.tm);
      if (!api.sparked(pid)) { api.toggleSpark(pid); patchPost(pid); patchIg(pid); requestAnimationFrame(() => $$(`[data-pp="${pid}"][data-k=spark], .ig[data-pid="${pid}"] [data-act=igspark]`).forEach(b => b.classList.add('pop'))); }
      const r = dbl.getBoundingClientRect(); burst(e.clientX - r.left, e.clientY - r.top, dbl);
      return;
    }
    fyTap = {t: now, el: dbl};
    if (dbl.classList.contains('slide')) return;
    fyTap.tm = setTimeout(() => { const o = dbl.closest('[data-open]'); if (o && fyTap.el === dbl) location.hash = '#/p/' + o.dataset.open; }, 300);
    return;
  }
  const h = e.target.closest('[data-href]'); if (h) { location.hash = h.dataset.href; return; }
  const o = e.target.closest('[data-open]'); if (o && !getSelection().toString()) location.hash = '#/p/' + o.dataset.open;
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.draft) { ui.drafts[t.dataset.draft] = t.value; grow(t); }
  if (t.id === 'c-text' && $('#c-cnt')) { const n = 500 - t.value.length; $('#c-cnt').textContent = n; $('#c-cnt').classList.toggle('over', n < 0); grow(t); }
  if (t.id === 'tq') { ui.threadsQ = t.value; clearTimeout(t._d); t._d = setTimeout(() => { $('#tlist').innerHTML = threadsBody(); }, 120); }
  if (t.id === 'fq') { clearTimeout(t._d); t._d = setTimeout(() => { $('#fres').innerHTML = searchBody(t.value); history.replaceState(null, '', '#/search' + (t.value ? '?q=' + encodeURIComponent(t.value) : '')); ui.lastRoute = route().key; }, 160); }
  if (t.id === 'xq') { clearTimeout(t._d); t._d = setTimeout(() => { $('#xres').innerHTML = exploreBody(t.value, ui.exploreW); history.replaceState(null, '', '#/explore' + (t.value ? '?q=' + encodeURIComponent(t.value) : '')); ui.lastRoute = route().key; }, 160); }
  if (t.id === 'ob-name') { const h = $('#ob-handle'); if (!h.dataset.touched) h.value = t.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 15); }
  if (t.id === 'ob-handle') { t.dataset.touched = 1; t.value = t.value.toLowerCase().replace(/[^a-z0-9_]/g, ''); }
});
document.addEventListener('change', async e => {
  const t = e.target; if (t.type !== 'file' || !t.files?.length) return;
  try {
    const f = t.files[0];
    if ('camimg' in t.dataset) return camLibrary(f);
    if ('cimg' in t.dataset) { comp.text = $('#c-text')?.value || ''; comp.image = await resizeImage(f, 1280); openComposer(comp.kind); }
    else if ('simg' in t.dataset) { comp.story.text = $('#s-text').value; comp.story.image = await resizeImage(f, 1080); openStoryComposer(); }
    else if ('hcover' in t.dataset) { hostCollect(); comp.host.cover = await resizeImage(f, 1280); openHost(); }
    else if ('eav' in t.dataset) { const e_ = comp.edit; for (const k of ['name', 'role', 'org', 'city', 'bio']) e_[k] = $('#e-' + k).value; e_.avatar = await resizeImage(f, 400, .85); reopenEdit(); }
    else if ('obavatar' in t.dataset) { obCollect(); ui.ob.d.avatar = await resizeImage(f, 400, .85); render(); }
    else if (t.dataset.chatimg) { ui.drafts[t.dataset.chatimg + '-img'] = await resizeImage(f, 1100); render(); }
    else if ('import' in t.dataset) { const d = JSON.parse(await f.text()); if (d?.v !== 2 || !d.users) throw new Error('That isn’t a Kite backup.'); db = d; save(); location.hash = '#/foryou'; render(); toast('Backup restored', 'check'); }
  } catch (err) { toast(err.message || 'Something went wrong'); }
  t.value = '';
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, k = f.dataset.form;
  if (k === 'search') { $('#xq')?.blur(); }
  else if (k === 'tsearch') { $('#tq')?.blur(); }
  else if (k === 'fysearch') { const q = $('#fq').value; remember(q); $('#fq').blur(); if (q.trim()) { const r = searchPosts(q); if (r.length) location.hash = '#/watch?q=' + encodeURIComponent(q) + '&i=0'; } }
  else if (k === 'reply') {
    const id = f.dataset.id, key = 'reply-' + id, text = (ui.drafts[key] || '').trim();
    if (!text) return;
    try { api.createPost({text, replyTo: id}); ui.drafts[key] = ''; const ta = $('textarea', f); ta.value = ''; grow(ta); patchPost(id);
      const l = $('#cmts') || $('#replies'); if (l) { l.innerHTML = repliesHTML(id); l.scrollTop = l.scrollHeight; }
      const h = $('.sheet[data-comments] h3'); if (h) h.textContent = `${api.commentCount(id)} comments`;
    } catch (err) { toast(err.message); }
  } else if (k === 'chat') {
    const cid = f.dataset.cid, key = 'chat-' + cid;
    if (rec) return stopRec(true);
    const text = ui.drafts[key] || '', image = ui.drafts[key + '-img'];
    if (!text.trim() && !image) return;
    api.send(cid, {text, image}); ui.drafts[key] = ''; ui.drafts[key + '-img'] = null; render(); $('#ta-chat')?.focus();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('.lightbox')) return $('.lightbox').remove(); if (sv) return sv.close(); closeLayer(); }
  if (sv && e.key === 'ArrowRight' && !/INPUT/.test(e.target.tagName)) sv.next();
  if (sv && e.key === 'ArrowLeft' && !/INPUT/.test(e.target.tagName)) sv.prev();
  const t = e.target;
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && (t.id === 'ta-chat' || t.id === 'ta-reply' || t.id === 'ta-sheet') && matchMedia('(hover:hover)').matches) { e.preventDefault(); t.form.requestSubmit(); }
  if (route().p[0] === 'foryou' && !/INPUT|TEXTAREA/.test(t.tagName) && !$('#layer').innerHTML && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'j' || e.key === 'k')) {
    const sc = $('.fy'); if (sc) { e.preventDefault(); sc.scrollBy({top: (e.key === 'ArrowDown' || e.key === 'j' ? 1 : -1) * sc.clientHeight, behavior: 'smooth'}); }
  }
});
setInterval(() => { if (!document.hidden) refresh(); }, 60e3);
addEventListener('storage', e => { if (e.key === KEY) { db = load(); refresh(); } });

render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && document.documentElement.dataset.standalone) navigator.serviceWorker.register('sw.js').catch(() => {});
