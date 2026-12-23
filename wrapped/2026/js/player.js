// Story player: renders the deck, runs the per-card clock (progress fill, gallery steps, autoplay),
// handles input (tap zones, hold to pause, swipe, wheel, keys), routes (#/card-id), and exposes
// window.__wrapped for the video exporter.

const $ = s => document.querySelector(s);
const stage = $('#stage'), wrap = $('#cards'), prog = $('#progress'), tip = $('#tip');
const P = { D: null, cards: [], els: [], durs: [], idx: 0, playing: false, elapsed: 0, last: 0, held: false, raf: 0 };
const GALLERY_STEP = 4500;

// ---- colors: dark cards turn to paper in light mode
function lum(hex) { const n = parseInt(hex.slice(1).padEnd(6, hex.slice(1)), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; }
function colors(c) {
  if (isLight() && lum(c.bg.length === 4 ? '#' + [...c.bg.slice(1)].map(x => x + x).join('') : c.bg) < 0.22)
    return { bg: 'var(--paper)', ink: 'var(--paper-ink)', acc: LIGHT_ACC[c.acc] || c.acc && '#0a7f5c' || 'currentColor', paper: true };
  return { bg: c.bg, ink: c.ink, acc: c.acc || c.ink };
}

// ---- with a song map (songs/<take>.json), each card's span of the song sets its duration and gallery steps
const span = c => SONG?.cards[c.id] || null;
// gallery frame for `ms` into card c: the song map's bar-aligned steps when they match the frames shown, else even splits
function stepAt(c, ms, dur) {
  const s = span(c);
  if (s?.steps && s.frames?.length === c.gallery.length && s.frames.every((k, j) => k === c.gallery[j])) {
    let k = 0; s.steps.forEach((t, j) => { if (ms >= t) k = j; }); return k;
  }
  return Math.floor(ms / (dur / c.gallery.length));
}
const frameStart = (c, k, dur) => { const s = span(c); return s?.steps && s.frames?.length === c.gallery.length ? s.steps[k] : k * (dur / c.gallery.length); };
const songOn = () => SONG && state.sound && Sound.song.ready();
// lyric-synced reveals: while the deck plays, each rise group (or one item in it) waits for its beat
function prepSync(el, c) {
  el.classList.remove('sync'); P.sync = null;
  el.querySelectorAll('.sync-item').forEach(x => x.classList.remove('sync-item', 'up'));
  el.querySelectorAll('.rise.up').forEach(x => x.classList.remove('up'));
  const s = span(c);
  // Playing, each part of a slide comes in on its line (paced so every step holds); the outro's parts also wait
  // for the bubble swirl to clear. Clicking through, slides come in whole.
  if (!s?.reveal || !P.playing) return;
  const rises = [...el.querySelectorAll('.rise')], own = new Map(), items = [];
  s.reveal.forEach(e => {
    const group = rises.filter(r => +r.style.getPropertyValue('--i') === e.r);
    if (!e.q) return group.forEach(g => own.set(g, Math.min(own.get(g) ?? Infinity, e.at)));
    const all = group.flatMap(g => [...g.querySelectorAll(e.q)]);
    const it = e.has != null ? all.find(x => x.textContent.includes(e.has)) : all[e.n || 0];
    if (it) { it.classList.add('sync-item'); items.push([it, e.at]); }
  });
  const list = [...rises.map(r => [r, own.get(r) ?? 0]), ...items];
  P.sync = pace(list, P.durs[P.idx], s.reveal.filter(e => e.hit).map(e => e.at), s.swirl || 0);
  el.classList.add('sync');
}
// Reveals keep the cue sheet's order (things cued together stay together) but are re-spaced across the
// card: each step's share of the time is its reading load, so a stat line gets less room than a
// paragraph, and the last step keeps its share as reading time before the cut.
function pace(list, dur, hits = [], floor = 0) {
  if (list.length < 2 || !dur) return list;
  const own = x => {
    const sub = [...x.querySelectorAll('.sync-item')].reduce((n, y) => n + y.textContent.length, 0);
    const chars = Math.max(0, x.textContent.replace(/\s+/g, ' ').length - sub);
    const media = x.querySelector('img, svg, canvas, video') ? 1.5 : 0;
    return Math.max(0.6, chars / 45 + media);
  };
  const steps = [];
  [...list].sort((a, b) => a[1] - b[1]).forEach(([x, at]) => {
    const last = steps[steps.length - 1];
    if (last && Math.abs(last.at - at) < 60) last.xs.push(x); else steps.push({ at, xs: [x] });
  });
  steps.forEach(st => { st.w = st.xs.reduce((n, x) => n + own(x), 0); });
  // A step lands no more than two seconds before its line (cue times are approximate) or a second after it, or a beat
  // before it for a `hit` (a word the reveal lands on, like the bill on 'Twenty-two K'). When a line holds a step back, the
  // steps after it share what's left of the card in the same proportions, so they don't pile up.
  // Nothing flashes: each step gets HOLD ms before the next one, and the last lands HOLD ms before the cut. A step that
  // can't fit joins the step before it rather than squeezing in.
  const HOLD = 3000;
  let t = Math.min(400, dur * 0.06), prev = -Infinity, left = steps.reduce((n, st) => n + st.w, 0);
  return steps.flatMap(st => {
    // (what the card opens with doesn't hold the first step back: it's the card's entrance, not a reveal)
    const gap = prev <= 400 ? 1200 : HOLD;
    // (nor does a cued step come in under the outro swirl: `floor` is when its bubbles have flown out)
    let at = Math.round(Math.min(Math.max(Math.min(t, st.at + 1000), st.at - (hits.includes(st.at) ? 300 : 2000), prev + gap, st.at > 0 ? floor : 0), dur - HOLD));
    if (at < prev + gap) at = Math.max(prev, 0);
    t = at + (dur - at) * st.w / left; left -= st.w; prev = at;
    // a bar chart in this step grows a month at a time over most of the step's share
    st.xs.forEach(x => { const n = x.querySelectorAll('.bar').length; if (n) x.style.setProperty('--step', Math.round(Math.max(60, Math.min(450, 0.7 * (t - at) / n))) + 'ms'); });
    return st.xs.map(x => [x, at]);
  });
}
// while a card waits on its next line, three dots sit where that line will land (so you hold on, not tap ahead);
// only in a real wait: not right after a reveal, not just before one, never in an export or over the break grid
const more = Object.assign(document.createElement('div'), { className: 'nextdots', innerHTML: '<i></i><i></i><i></i>' });
more.setAttribute('aria-hidden', 'true'); document.body.append(more);
function runMore(el) {
  let on = false;
  if (P.sync && P.playing && !EXPORT) {
    const t = P.elapsed; let next = null, prev = 0;
    for (const [x, at] of P.sync) { if (at > t) { if (!next || at < next[1]) next = [x, at]; } else prev = Math.max(prev, at); }
    if (next && t - prev > 700 && next[1] - t > 500) {
      const r = next[0].getBoundingClientRect();
      if (r.width && r.top > 0 && r.top < innerHeight - 90) {
        on = true;
        more.style.transform = `translate(${Math.round(r.left)}px, ${Math.round(r.top + Math.min(r.height, 30) / 2 - 4)}px)`;
        more.style.color = el.style.getPropertyValue('--acc');
      }
    }
  }
  more.classList.toggle('on', on);
}
function runSync(el) {
  runMore(el);
  if (!P.sync) return;
  P.sync.forEach(([x, at]) => x.classList.toggle('up', P.elapsed >= at));
  // counters count up from their own reveal
  setCounts(el, P.elapsed);
  P.sync.forEach(([x, at]) => x.querySelector('[data-count]') && setCounts(x, Math.max(0, P.elapsed - at)));
}

// ---- the break grid: the app videos in a grid that reshuffles every two bars, for the song's
// instrumental break (playing with a song only). It covers the card until `grid` ms, then clears.
// while the break grid fills the screen, the header steps aside (its text would print over the tiles)
const gridChrome = () => document.body.classList.toggle('gridup', !!P.els[P.idx]?.querySelector('.vgrid:not([hidden])'));
function grid(el, c, ms) {
  const s = span(c); let w = el.querySelector('.vgrid');
  if (!s?.grid || !P.playing || !SONG) { if (w) { w.hidden = true; w.querySelectorAll('video').forEach(v => v.pause()); } return; }
  if (!w) w = buildGrid(el);
  if (!w) return;
  const T = s.grid, tiles = [...w.children], show = ms < T;
  if (w.hidden === show) w.hidden = !show;
  if (!show) { tiles.forEach(t => t.querySelector('video').pause()); return; }
  // Laid out fresh every frame from the card's current size, so a resize or rotation mid-break just reflows
  // (portrait 2×3, landscape 4×3). Every two bars two pairs of tiles trade places and two tiles hand their slot
  // to captures not yet on screen, so the whole pool cycles through, not just the first screenful.
  const W = el.clientWidth, H = el.clientHeight, cols = W > H ? 4 : 2, n = Math.min(tiles.length, cols * 3), rows = Math.ceil(n / cols);
  const g = Math.round(Math.min(W, H) * 0.02), cw = (W - g * (cols + 1)) / cols, ch = Math.min((H - g * (rows + 1)) / rows, cw * 0.625), top = (H - rows * ch - g * (rows - 1)) / 2;
  const bar = 4 * 60000 / (SONG.bpm || 120), turn = Math.floor(ms / (2 * bar)), order = w._order;
  const at = order.slice(0, n); let q = n;  // at[slot] = tile index; q walks the rest of the shuffled pool
  for (let j = 1; j <= turn; j++) {
    for (let k = 0; k < 2; k++) { const a = (j * 7 + k * 5) % n, b = (j * 11 + k * 3 + 1) % n; [at[a], at[b]] = [at[b], at[a]]; }
    if (order.length > n) for (let k = 0; k < 2; k++) { while (at.includes(order[q % order.length])) q++; at[(j * 5 + k * 3) % n] = order[q++ % order.length]; }
  }
  const slotOf = new Map(at.map((t, slot) => [t, slot]));
  tiles.forEach((t, i) => {
    const slot = slotOf.get(i), v = t.querySelector('video');
    if (slot === undefined) {  // off screen: fade out where it stood
      if (t._on) { t._on = false; t.style.opacity = 0; t.style.transform = (t._xy || '') + ' scale(0.6)'; v.pause(); }
      return;
    }
    const x = g + (slot % cols) * (cw + g), y = top + Math.floor(slot / cols) * (ch + g), on = ms > slot * 90 && ms < T - 900 + slot * 40;
    const xy = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`, tf = `${xy} scale(${on ? 1 : 0.6})`, sz = `${cw.toFixed(0)}x${ch.toFixed(0)}`;
    if (!t._on && on && t._xy !== xy) { t.style.transition = 'none'; t.style.transform = xy + ' scale(0.6)'; t.offsetWidth; t.style.transition = ''; }  // a newcomer grows in at its own slot
    if (t.style.transform !== tf || t._sz !== sz) { t.style.width = cw + 'px'; t.style.height = ch + 'px'; t._sz = sz; t.style.transform = tf; t.style.opacity = on ? 1 : 0; }
    t._xy = xy;
    if (on && !t._on && !EXPORT) { v.preload = 'auto'; v.play().catch(() => {}); }
    if (!on && t._on) v.pause();
    t._on = on;
  });
}
function buildGrid(el) {
  const keys = [...new Set(P.cards.filter(x => x.gallery).flatMap(x => x.gallery))].filter(k => !proj(k).blur && proj(k).video);
  if (!keys.length) return null;
  const w = document.createElement('div'); w.className = 'vgrid'; w.hidden = true; w.setAttribute('aria-hidden', 'true');
  w.innerHTML = keys.map(k => `<div class="tile"><video src="/assets/wrapped/2026/media/${proj(k).video}.mp4" poster="/assets/wrapped/2026/shots/${proj(k).video}-v.jpg" muted loop playsinline preload="none"></video></div>`).join('');
  // a fresh shuffle of every capture, shipped and internal alike, each time the grid is built (fixed after that, so a scrub lands the same)
  const o = [...keys.keys()]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  w._order = o;
  el.appendChild(w);
  return w;
}

// ---- the outro swirl: circular crops of every app preview orbit the screen on the beat, then fly
// out before the text starts. Runs only in sync (playing with a song); time is the card's own clock.
function swirl(el, c, ms) {
  const s = span(c); let w = el.querySelector('.swirl');
  if (!s?.swirl || !P.playing || !SONG) { if (w) w.hidden = true; return; }
  if (!w) {
    const keys = [...new Set(P.cards.filter(x => x.gallery).flatMap(x => x.gallery))].filter(k => !proj(k).blur && proj(k).shot);
    if (!keys.length) return;
    w = document.createElement('div'); w.className = 'swirl'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = Array.from({ length: Math.max(22, keys.length) }, (_, i) => `<img src="/assets/wrapped/2026/shots/${proj(keys[i % keys.length]).shot}.jpg" alt="">`).join('');
    el.appendChild(w);
  }
  w.hidden = ms > s.swirl + 100;
  if (w.hidden) return;
  const T = s.swirl, beat = 60000 / (SONG.bpm || 136), imgs = [...w.children], n = imgs.length;
  const W = el.clientWidth, H = el.clientHeight, M = Math.min(W, H);
  const pulse = Math.exp(-(ms % beat) / 120), ease = x => 1 - Math.pow(1 - x, 3);
  const out = Math.min(1, Math.max(0, (ms - (T - 1400)) / 1400)), o = out * out * out;
  imgs.forEach((im, i) => {
    const a = (i * 0.618034) % 1, b = (i * 0.414214) % 1, c3 = (i * 0.732051) % 1;
    const size = M * (0.11 + 0.13 * c3);
    if (im.width !== Math.round(size)) { im.width = im.height = Math.round(size); im.style.zIndex = Math.round(size); }
    const k = ease(Math.min(1, Math.max(0, (ms - i * (T * 0.4 / n)) / 700)));
    const ang = a * Math.PI * 2 + (ms / 1000) * (0.5 + 0.5 * b) + o * 1.2;
    const r = M * (0.14 + 0.34 * b) * (0.35 + 0.65 * k) + o * M * 1.1;
    const x = W / 2 + Math.cos(ang) * r * (W > H ? 1.45 : 1) - size / 2, y = H / 2 + Math.sin(ang) * r * (H > W ? 1.6 : 1) - size / 2;  // stretch along the long side
    im.style.opacity = (k * (1 - out)).toFixed(3);
    im.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(k * (1 + 0.08 * pulse * (1 - out))).toFixed(3)})`;
  });
}

// ---- the cover's lead-in: while the intro plays, the year kicks on each beat, "Wrapped." dissolves to
// "Rapped." and back every two bars, and app bubbles drift through the open side, clearing before card 2.
// The beat grid is the take's own (Suno's beat analysis); time is the song's position, so it stays on the beat.
const CALM = matchMedia('(prefers-reduced-motion: reduce)');
// where the lead-in's bubbles sit in the open area (x, y as fractions of it, and relative size): spread, not stacked
const SPOTS = [[.12, .06, .9], [.55, .02, .72], [.92, .16, 1], [.34, .3, 1.1], [.78, .44, .8], [.06, .56, .78], [.5, .62, 1], [.94, .74, .86], [.24, .9, .92], [.68, .96, .72]];
function lead(el, c, ms) {
  if (c.id !== 'cover') return;
  const g = SONG?.beatgrid, on = P.playing && songOn() && g && !CALM.matches, dur = P.durs[P.idx];
  const yr = el.querySelector('.hero'), pun = el.querySelector('.pun');
  let w = el.querySelector('.drift');
  if (!on) { if (yr) yr.style.transform = ''; pun?.classList.remove('rap'); if (w) w.hidden = true; return; }
  const t = (span(c)?.from || 0) + ms / 1000, k = (t - g.t0) / g.beat;
  const pulse = k < 0 ? 0 : Math.exp(-((k % 1) * g.beat * 1000) / 150);
  if (yr) yr.style.transform = `scale(${(1 + 0.03 * pulse).toFixed(4)})`;
  const rap = k >= 0 && Math.floor(k / g.bar / 2) % 2 === 1 && ms < dur - 1300;  // back to "Wrapped." before card 2
  if (pun && rap !== pun.classList.contains('rap')) {
    const em = x => (x.getBoundingClientRect().width / parseFloat(getComputedStyle(pun).fontSize)).toFixed(3) + 'em';
    pun.style.setProperty('--ww', em(pun.querySelector('.pw i'))); pun.style.setProperty('--rw', em(pun.querySelector('.lo')));
    pun.style.setProperty('--Rw', em(pun.querySelector('.up'))); pun.classList.toggle('rap', rap);
  }
  if (!w) {
    const keys = [...new Set(P.cards.filter(x => x.gallery).flatMap(x => x.gallery))].filter(k => !proj(k).blur && proj(k).shot);
    if (!keys.length) return;
    w = document.createElement('div'); w.className = 'drift'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = keys.slice(0, 10).map(k => `<img src="/assets/wrapped/2026/shots/${proj(k).shot}.jpg" alt="">`).join('');
    el.prepend(w);
  }
  w.hidden = false;
  const W = el.clientWidth, H = el.clientHeight, M = Math.min(W, H), wide = W > H * 1.1, ease = x => 1 - Math.pow(1 - x, 3);
  const out = Math.min(1, Math.max(0, (ms - (dur - 1400)) / 1400)), o = out * out * out;
  [...w.children].forEach((im, i) => {
    const [u, v, f] = SPOTS[i % SPOTS.length], size = M * (wide ? 0.115 : 0.2) * f;
    if (im.width !== Math.round(size)) im.width = im.height = Math.round(size);
    const k2 = ease(Math.min(1, Math.max(0, (ms - 400 - i * 260) / 900)));  // in one by one
    const cx = wide ? W * (0.58 + 0.34 * u) : W * (0.1 + 0.8 * u), cy = wide ? H * (0.14 + 0.72 * v) : H * (0.54 + 0.32 * v);
    const ang = ms / 1000 * (0.35 + 0.08 * i) + i * 2.1, r = M * 0.022;
    const x = cx + Math.cos(ang) * r * 1.4 + o * (wide ? W * 0.5 : (u - 0.5) * W) - size / 2, y = cy + Math.sin(ang) * r + (wide ? 0 : o * H * 0.3) - size / 2;
    im.style.opacity = (k2 * (1 - out)).toFixed(3);
    im.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(k2 * (1 + 0.06 * pulse)).toFixed(3)})`;
  });
}

// keep the recorded soundtrack where the deck is: play from this card's spot, unless it's already there
function syncSong() {
  if (!songOn()) return;
  const s = span(P.cards[P.idx]);
  if (!P.playing || !s) return Sound.song.stop();
  const want = s.from + P.elapsed / 1000, pos = Sound.song.pos();
  // a natural card change lands a frame or two late (more on a busy phone): the song is already
  // there, so only a real jump (a jump cut, a step, a scrub) moves it
  if (pos == null || pos < want - 0.12 || pos > want + 0.75) Sound.song.play(want, pos != null);
}

// ---- durations: 5s + 1s per 25 words of copy, +2s for a chart; galleries get 4.5s an app
function duration(c, el) {
  const s = span(c);
  if (s) return Math.round((s.to - s.from) * 1000);
  const words = (el.querySelector('.copy').textContent.match(/\S+/g) || []).length;
  const base = 5000 + 1000 * Math.floor(words / 25) + (c.chart ? 2000 : 0);
  return c.gallery ? Math.max(base, c.gallery.length * GALLERY_STEP) : c.id === 'cover' ? 6000 : base;
}

function render(keep = true) {
  tipId = 0; Object.keys(TIPS).forEach(k => delete TIPS[k]);
  const id = keep && P.cards[P.idx] ? P.cards[P.idx].id : null;
  P.cards = deck(P.D);
  wrap.innerHTML = P.cards.map(c => {
    const k = colors(c);
    return `<section class="card ${c.solo || !c.visual ? 'solo' : ''} ${c.third ? 'tri' : ''} ${k.paper ? 'paper' : ''}" id="c-${c.id}" style="--bg:${k.bg};--ink:${k.ink};--acc:${k.acc}" aria-label="${esc(c.title)}">
      <div class="copy">${c.copy}</div>${c.visual ? `<div class="visual">${c.visual}</div>` : ''}${c.third ? `<div class="third">${c.third}</div>` : ''}${c.foot ? `<div class="foot">${c.foot}</div>` : ''}</section>`;
  }).join('');
  P.els = [...wrap.children];
  P.durs = P.cards.map((c, i) => duration(c, P.els[i]));
  prog.innerHTML = P.cards.map((c, i) => `<button data-go="${i}" aria-label="${esc(c.title)}"><i><b></b></i></button>`).join('');
  const total = P.durs.reduce((a, b) => a + b, 0);
  $('#runtime').textContent = `${Math.floor(total / 60000)}:${String(Math.round(total / 1000) % 60).padStart(2, '0')}`;
  const at = id ? P.cards.findIndex(c => c.id === id) : -1;
  show(at >= 0 ? at : P.idx, { silent: true });
  loadShare();
}

// ---- showing a card
function show(i, { silent = false, at = 0 } = {}) {
  const keep = P.keep && P.els[((i % P.els.length) + P.els.length) % P.els.length]?.id === 'c-cover';  // starting from the cover: it holds still
  P.idx = ((i % P.els.length) + P.els.length) % P.els.length;  // wraps: past the last card is the cover
  P.elapsed = at; P.last = performance.now(); P.resume = null;
  const el = P.els[P.idx], c = P.cards[P.idx], k = colors(c);
  P.els.forEach((e, j) => { if (j !== P.idx || !keep) e.classList.remove('still'); if (j !== P.idx) { e.classList.remove('on'); e.querySelectorAll('video').forEach(v => v.pause()); } });
  // restart entrance animations
  if (keep) el.classList.add('still', 'on');  // no fade and no entrance replay: only the picks fade out
  else { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
  el.scrollTop = 0;
  fit(el);
  // images change the height once they load: fit again then
  el.querySelectorAll('img').forEach(im => im.complete || im.addEventListener('load', () => P.els[P.idx] === el && fit(el), { once: true }));
  document.documentElement.style.setProperty('--chrome', k.ink);
  document.documentElement.style.setProperty('--chrome-bg', k.bg);
  [...prog.children].forEach((p, j) => { p.className = j < P.idx ? 'done' : j === P.idx ? 'on' : ''; p.style.removeProperty('--played'); });
  $('#now-title').textContent = c.title;
  $('#now-n').textContent = `${String(P.idx + 1).padStart(2, '0')} / ${P.els.length}`;
  if (!EXPORT) history.replaceState(null, '', '#/' + c.id);
  // videos load only when their card is up or next (the static server has no byte ranges, so any
  // preload pulls the whole file); posters cover the gap
  [el, P.els[(P.idx + 1) % P.els.length]].forEach(e => e.querySelectorAll('video[preload=none]').forEach(v => { v.preload = 'auto'; v.load(); }));
  gallery(el, c.gallery ? Math.min(c.gallery.length - 1, stepAt(c, at, P.durs[P.idx])) : 0, true);
  prepSync(el, c);
  swirl(el, c, at); lead(el, c, at);
  grid(el, c, at); gridChrome();
  { const j = (P.idx + 1) % P.els.length, nx = P.els[j]; if (span(P.cards[j])?.grid && P.playing && SONG && !nx.querySelector('.vgrid')) { const w = buildGrid(nx); w && w._order.slice(0, 12).forEach(i => { const v = w.children[i].querySelector('video'); v.preload = 'auto'; v.load(); }); } }
  if (P.sync) runSync(el);
  else if (!EXPORT) animateCounts(el);
  const activeTip = document.getElementById('tip');
  if (activeTip) { activeTip.classList.remove('show'); activeTip.hidden = true; }
  if (SONG) syncSong();
  else if (!silent && state.sound) Sound.cue(P.idx, P.cards.length);
}

// Shrink a card's content to fit the screen when it runs tall (phones, the 9:16 export); past 30% shrink, let it scroll.
function fit(el) {
  const kids = [...el.children];
  kids.forEach(k => k.style.zoom = '');
  const cs = getComputedStyle(el), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  const avail = el.clientHeight - pad, need = el.scrollHeight - pad;
  if (need > avail + 2) { const z = Math.max(0.7, avail / need - 0.01); kids.forEach(k => k.style.zoom = z); }
}
addEventListener('resize', () => P.els[P.idx] && fit(P.els[P.idx]));

function animateCounts(el) {
  const t0 = performance.now(), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = now => { const ms = reduce ? 1e4 : now - t0; setCounts(el, ms); if (ms < 1400) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// ---- galleries: step n of a card
function gallery(el, step, force) {
  const g = el.querySelector('[data-gallery]');
  if (!g) return -1;
  const frames = g.querySelectorAll('.frame');
  step = Math.max(0, Math.min(frames.length - 1, step));
  if (!force && +g.dataset.step === step) return step;
  g.dataset.step = step;
  const set = list => list.forEach((x, j) => x.classList.toggle('on', j === step));
  set(frames); set(el.querySelectorAll('.gcopy .gc')); set(g.querySelectorAll('.thumbs button'));
  frames.forEach((f, j) => f.querySelectorAll('video').forEach(v => { if (j === step && !EXPORT) { v.currentTime = +v.dataset.start || 0; v.play().catch(() => {}); } else v.pause(); }));
  return step;
}

// ---- the clock
function tick(now) {
  P.raf = requestAnimationFrame(tick);
  const dt = now - P.last; P.last = now;
  // (playing while the song still loads holds the clock too, so the song starts at the card's spot, not past it)
  const frozen = EXPORT || P.held || document.hidden || $('dialog[open]') || (P.playing && SONG && state.sound && !Sound.song.ready());
  if (songOn()) {
    // the song is the clock: pause it while frozen, pick it back up from the card's spot
    if (frozen) { if (Sound.song.playing()) Sound.song.stop(); return; }
    if (P.playing && !Sound.song.playing()) syncSong();
  }
  if (frozen) { more.classList.remove('on'); return; }
  const dur = P.durs[P.idx], s = span(P.cards[P.idx]), pos = songOn() && P.playing ? Sound.song.pos() : null;
  const c = P.cards[P.idx];
  // paused on a gallery, the frame holds where you stepped it: its clock doesn't run
  if (!P.playing && c.gallery) return;
  P.elapsed = pos != null && s ? Math.max(0, Math.min(dur, (pos - s.from) * 1000)) : Math.min(dur, P.elapsed + dt);
  const seg = prog.children[P.idx];
  if (seg) seg.style.setProperty('--played', P.playing ? P.elapsed / dur : 0);
  if (c.gallery) gallery(P.els[P.idx], stepAt(c, P.elapsed, dur));
  runSync(P.els[P.idx]);
  swirl(P.els[P.idx], c, P.elapsed); lead(P.els[P.idx], c, P.elapsed);
  grid(P.els[P.idx], c, P.elapsed); gridChrome();
  if (P.playing && P.elapsed >= dur) {
    if (P.idx < P.els.length - 1) show(P.idx + 1); else setPlaying(false);  // play stops at the end; only manual stepping wraps
  }
}

function setPlaying(on) {
  // Play on a card you didn't pause partway through starts it from its top (its clock ran while it sat paused);
  // a card you paused resumes where you paused it. A gallery keeps the frame you stepped to.
  const fresh = on && !P.playing && P.resume !== P.idx && !P.cards[P.idx]?.gallery && P.elapsed > 0;
  if (!on && P.playing) { P.resume = P.idx; P.resumeAt = P.elapsed; }
  if (on && !P.playing && P.resume === P.idx) P.elapsed = P.resumeAt;
  const first = on && !document.body.classList.contains('started');
  P.playing = on;
  if (on) document.body.classList.add('started');  // the cover's getting-started picks go for good
  if (fresh) { const k = P.keep; P.keep = k || first; show(P.idx, { silent: true }); P.keep = k; }  // the first play holds the cover still
  $('#play').innerHTML = icon(on ? 'pause' : 'play');
  $('#play').setAttribute('aria-label', on ? 'Pause' : 'Play');
  if (on && !state.sound) toggleSound();  // Play means listen: it turns the soundtrack on
  if (!on) lead(P.els[P.idx], P.cards[P.idx], P.elapsed);
  // starting play at the top of a card hands its reveals to the song
  if (on && !P.sync && P.elapsed < 300 && span(P.cards[P.idx])?.reveal) { prepSync(P.els[P.idx], P.cards[P.idx]); runSync(P.els[P.idx]); }
  if (SONG) syncSong();
  else if (on && state.sound) Sound.start(P.D);
}
// Stepping: a gallery steps through its features first, then on to the next card. Coming back into a
// gallery lands on its last feature. Past either end, the deck wraps around.
const go = d => {
  const c = P.cards[P.idx], el = P.els[P.idx], g = c.gallery && el.querySelector('[data-gallery]');
  if (g) {
    const k = +g.dataset.step + d;
    if (k >= 0 && k < c.gallery.length) { gallery(el, k); P.elapsed = frameStart(c, k, P.durs[P.idx]); if (SONG) syncSong(); return; }
  }
  const j = ((P.idx + d) % P.els.length + P.els.length) % P.els.length, n = P.cards[j];
  show(j, d < 0 && n.gallery ? { at: frameStart(n, n.gallery.length - 1, P.durs[j]) } : {});
};

// ---- input
let down = null, holdTimer = 0;
const interactive = e => e.target.closest('a, button, video, [data-zoom], [data-tip], .thumbs, table, input, select');
stage.addEventListener('pointerdown', e => {
  if (interactive(e) || e.button > 0) return;
  const m = $('#songmenu'); if (m && !m.hidden) return songMenu(false);  // a tap that closes the take menu only closes it
  down = { x: e.clientX, y: e.clientY, t: performance.now() };
  holdTimer = setTimeout(() => { P.held = true; document.body.classList.add('held'); }, 260);
});
addEventListener('pointerup', e => {
  clearTimeout(holdTimer);
  if (!down) return;
  const d = down; down = null;
  if (P.held) { P.held = false; document.body.classList.remove('held'); return; }
  const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 ? 1 : -1);
  if (Math.abs(dy) > 12) return;  // a scroll, not a tap
  go(e.clientX < innerWidth * 0.3 ? -1 : 1);
});
addEventListener('pointercancel', () => { clearTimeout(holdTimer); down = null; P.held = false; });
let wheelAcc = 0, wheelLock = 0;
stage.addEventListener('wheel', e => {
  const el = P.els[P.idx];
  if (el.scrollHeight > el.clientHeight + 4 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) return;  // let tall cards scroll
  const now = performance.now();
  if (now < wheelLock) return;
  wheelAcc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (Math.abs(wheelAcc) > 60) { go(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; wheelLock = now + 650; }
}, { passive: true });
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || $('dialog[open]')) return;
  const k = e.key;
  if (['ArrowRight', 'PageDown'].includes(k)) { e.preventDefault(); go(1); }
  else if (['ArrowLeft', 'PageUp'].includes(k)) { e.preventDefault(); go(-1); }
  else if (k === ' ') { e.preventDefault(); setPlaying(!P.playing); }
  else if (k === 'Home') show(0);
  else if (k === 'End') show(P.els.length - 1);
});

document.addEventListener('click', e => {
  const t = e.target.closest('[data-go],[data-act],[data-step],[data-zoom]');
  if (!t) return;
  if (t.dataset.go != null) show(+t.dataset.go);
  else if (t.dataset.step != null) { const el = t.closest('.card'); const i = +t.dataset.step, c = P.cards[P.idx]; gallery(el, i); P.elapsed = frameStart(c, i, P.durs[P.idx]); if (SONG) syncSong(); }
  else if (t.dataset.zoom != null) zoom(t.dataset.zoom);
  else ({
    // with a song, the cover holds for the intro; without one, play skips straight to card 2
    play: () => { if (P.idx === 0 && !SONG) show(1); setPlaying(true); },
    replay: () => { show(0); setPlaying(false); },
    prev: () => go(-1), next: () => go(1), toggle: () => setPlaying(!P.playing),
    song: () => songMenu(),
    notes: () => $('#notes').showModal(), videos: openVideos,
    close: () => t.closest('dialog').close(),
  })[t.dataset.act]?.();
});

function zoom(k) {
  const p = proj(k), d = $('#zoom');
  d.querySelector('.zbody').innerHTML = p.video ? `<video src="/assets/wrapped/2026/media/${p.video}.mp4" autoplay muted loop playsinline controls></video>` : `<img src="/assets/wrapped/2026/shots/${p.shot}.jpg" alt="${esc(p.name)}">`;
  d.showModal();
}
$('#zoom').addEventListener('close', () => { $('#zoom .zbody').innerHTML = ''; });
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

// ---- theme, clean, sound
function toggleSound() {
  state.sound = !state.sound; PREF.set('sound', state.sound); syncButtons();
  if (SONG) { if (state.sound) Sound.song.load(SONG.audio).then(syncSong); else Sound.song.stop(); }
  else state.sound ? (Sound.start(P.D), Sound.cue(P.idx, P.cards.length)) : Sound.stop();
}
function syncButtons() {
  $('#play').innerHTML = icon(P.playing ? 'pause' : 'play');
}

function flash(t) { const f = $('#flash'); f.textContent = t; f.classList.add('show'); setTimeout(() => f.classList.remove('show'), 1400); }

// ---- the music videos: one per soundtrack take, each shown by its cover art until it is out
function openVideos() {
  const list = SONGS?.songs || [];
  $('#mvgrid').innerHTML = list.map(s => `<figure class="mv${s.key === SONG?.key ? ' now' : ''}">
    <img src="/assets/wrapped/2026/shots/mv-${esc(s.key)}.jpg" alt="${esc(s.name)} music video cover art" loading="lazy">
    <figcaption><b>${esc(s.name)}</b>${s.key === SONG?.key ? '<span class="tag">Playing now</span>' : ''}</figcaption></figure>`).join('');
  $('#videos').showModal();
}
// ---- the export manifest: downloads + native share on the outro
function loadShare() {
  if (EXPORT) return;
  fetch('export/manifest.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(m => {
    const row = document.querySelector('[data-share]');
    if (!m || !row) return;
    P.manifest = m;
    const files = (m.files || []).filter(f => state.clean ? /clean/i.test(f.file) : !/clean/i.test(f.file));
    // no download button: the outro offers the finished video only through the phone's share sheet
    (row.querySelector('.home') || row).insertAdjacentHTML(row.querySelector('.home') ? 'beforebegin' : 'beforeend',
      navigator.canShare && files.some(x => /\.mp4$/.test(x.file)) ? `<button class="btn solid" data-act="share-video">${icon('share')} Share</button>` : '');
    row.querySelector('[data-act="share-video"]')?.addEventListener('click', async e => {
      e.stopPropagation();
      const f = files.find(x => /\.mp4$/.test(x.file)); if (!f) return;
      const blob = await (await fetch('export/' + encodeURIComponent(f.file))).blob();
      const file = new File([blob], f.file, { type: 'video/mp4' });
      if (navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: `${P.D.meta.year} ${TITLE} Wrapped` }).catch(() => {});
    });
  }).catch(() => {});
}

// ---- boot
const ICONMAP = { notes: 'info', prev: 'prev', next: 'next', close: 'x' };
document.querySelectorAll('[data-act]').forEach(b => { if (ICONMAP[b.dataset.act] && !b.innerHTML.trim()) b.innerHTML = icon(ICONMAP[b.dataset.act]); });
document.querySelector('.brand .full').textContent = `${TITLE ? TITLE + ' ' : ''}Wrapped`;
wireTips(stage, tip);
// ---- soundtrack takes (songs.json): each has its own song map; the picker switches between them
let SONGS = null;
const getSong = key => { const s = SONGS?.songs.find(x => x.key === key) || SONGS?.songs[0]; return s ? fetch(s.file, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null); };
function syncSongButton() {
  const b = $('[data-act="song"]');
  if (!b) return;
  b.hidden = !SONG || (SONGS?.songs.length || 0) < 2;
  if (!SONG) return;
  b.textContent = SONG.name; b.title = `Soundtrack: ${SONG.style || SONG.name}. Click to choose another style.`;
  let m = $('#songmenu');
  if (!m) { b.insertAdjacentHTML('afterend', '<div class="songmenu" id="songmenu" role="menu" hidden></div>'); m = $('#songmenu'); }
  m.innerHTML = SONGS.songs.map(s => `<button role="menuitemradio" aria-checked="${s.key === SONG.key}" data-song="${esc(s.key)}" title="${esc(s.style || s.name)}">${esc(s.name)}</button>`).join('');
  b.setAttribute('aria-expanded', String(!m.hidden));
}
function songMenu(open) {
  const m = $('#songmenu'), b = $('[data-act="song"]');
  if (!m) return;
  m.hidden = !(open ?? m.hidden);
  b?.setAttribute('aria-expanded', String(!m.hidden));
}
async function setSong(k, { quiet = false } = {}) {
  songMenu(false);
  if (!SONGS || !SONG || k === SONG.key) return;
  const S = await getSong(k);
  if (!S) return;
  const was = P.playing;
  setPlaying(false); Sound.song.stop();
  SONG = S; PREF.set('song', k); syncSongButton();
  render();  // same card, new timing: the new take picks up at this card's spot in its own song
  if (state.sound) await Sound.song.load(SONG.audio);
  if (was) { P.playing = true; show(P.idx); setPlaying(true); }
  else if (P.playing) syncSong();  // Play pressed while the take loaded: start it at the deck's spot
  if (!quiet) flash(SONG.name);  // from the cover, the pick itself says which style
}
document.addEventListener('click', e => {
  const start = e.target.closest?.('[data-start-song]');
  if (start) { e.stopPropagation(); let k = start.dataset.startSong;
    if (k === '*') { const ks = SONGS.songs.map(s => s.key).filter(x => x !== SONG?.key); k = ks[Math.floor(Math.random() * ks.length)]; }  // shuffle: any style but the current one
    return (async () => { P.keep = true; try { await setSong(k, { quiet: true }); if (P.idx !== 0) show(0); setPlaying(true); } finally { P.keep = false; } })(); }
  const pick = e.target.closest?.('[data-song]');
  if (pick) return setSong(pick.dataset.song);
  if (!e.target.closest?.('.songmenu,[data-act="song"]')) songMenu(false);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') songMenu(false); });

// songs.json is optional: without it the deck falls back to word-count timing and the generative score
Promise.all([fetch('data.json', { cache: 'no-store' }).then(r => r.json()),
  fetch('songs.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null)
    .then(L => (SONGS = L) ? getSong(Q.get('song') || PREF.get('song', L.default)) : null)]).then(([D, S]) => {
  P.D = D; CAT = D.catalog || {}; SONG = S; syncSongButton();
  if (SONG && state.sound) Sound.song.load(SONG.audio).then(syncSong);
  document.title = `${D.meta.year} ${TITLE ? TITLE + ' ' : ''}Wrapped`;
  $('#brand-year').textContent = D.meta.year;
  $('#notes-body').innerHTML = notes(D);
  const h = location.hash.replace(/^#\/?/, '');
  syncButtons(); render(false);
  const at = P.cards.findIndex(c => c.id === h);
  if (EXPORT) document.body.classList.add('export');
  show(at >= 0 ? at : (parseInt(h) || 1) - 1, { silent: true });
  if (!EXPORT) P.raf = requestAnimationFrame(tick);
  if (EXPORT) window.__wrapped = {
    count: P.cards.length, ids: P.cards.map(c => c.id), durations: P.durs, titles: P.cards.map(c => c.title),
    label: i => P.cards[i].title,
    // When each reveal step lands on card i while the deck plays with its song (scripts/reveals.mjs audits this).
    reveals: i => {
      const was = P.playing; P.playing = true; show(i, { silent: true });
      const out = (P.sync || []).map(([x, at]) => ({ at, text: x.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) }));
      P.playing = was; show(i, { silent: true });
      return { id: P.cards[i].id, dur: P.durs[i], steps: out };
    },
    // Show card i exactly as it looks `ms` into its slot (entrance, counters, gallery step, video frame).
    seek: async (i, ms) => {
      if (i !== P.idx || !P.els[i].classList.contains('on')) show(i, { silent: true });
      const el = P.els[i], c = P.cards[i];
      await document.fonts.ready;
      let stepStart = 0;
      if (c.gallery) { const s = Math.min(c.gallery.length - 1, stepAt(c, ms, P.durs[i])); gallery(el, s); stepStart = frameStart(c, s, P.durs[i]); }
      void el.offsetHeight;
      document.getAnimations().forEach(a => { a.pause(); a.currentTime = a instanceof CSSTransition && a.effect?.target?.closest?.('.gallery,.gcopy') ? Math.max(0, ms - stepStart) : ms; });
      setCounts(el, ms);
      prog.children[i]?.style.setProperty('--played', Math.min(1, ms / P.durs[i]));
      const v = el.querySelector('.frame.on video') || (!c.gallery && el.querySelector('video'));
      if (v) {
        if (v.readyState < 1) await new Promise(r => v.addEventListener('loadedmetadata', r, { once: true }));
        const t = ((+v.dataset.start || 0) + (ms - stepStart) / 1000) % (v.duration || 1);
        if (Math.abs(v.currentTime - t) > 0.01) { v.currentTime = t; await new Promise(r => v.addEventListener('seeked', r, { once: true })); }
      }
      await Promise.all([...el.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    },
    soundtrack: () => Sound.renderWav(P.D, P.durs),
  };
}).catch(err => { wrap.innerHTML = `<div class="err">Couldn’t load data.json: ${esc(err.message)}<br><br>Run <code>./refresh.sh</code>.</div>`; console.error(err); });
