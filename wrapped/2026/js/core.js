// Shared helpers: formatting, icons, preferences (theme, clean, sound), tooltips, project lookups, screenshot frames.
const Q = new URLSearchParams(location.search);
const EXPORT = Q.has('export');
// The visible screen height, measured. iOS browsers report a too-tall window on first load (before their toolbars
// settle), so anything sized to the window or pinned to its bottom lands off screen until a rotation. Measure the
// visual viewport instead, and again whenever it changes.
const setVH = () => document.documentElement.style.setProperty('--vh', Math.round(window.visualViewport?.height || innerHeight) + 'px');
setVH();
addEventListener('resize', setVH); window.visualViewport?.addEventListener('resize', setVH);
addEventListener('orientationchange', () => setTimeout(setVH, 300));
addEventListener('load', () => { setVH(); setTimeout(setVH, 400); });
const TITLE = 'AI Psychosis';  // the deck's name; '' for a plain "Wrapped"

const fmt = n => Math.round(n).toLocaleString('en-US');
const fmtK = n => n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : fmt(n);
const money = n => '$' + (n >= 10000 ? (n / 1000).toFixed(1) + 'k' : fmt(n));
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const date = (iso, opts = { month: 'short', day: 'numeric' }) => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', opts);
const monthName = (m, long) => MONTHS[+m.slice(5) - 1] + (long ? ' ' + m.slice(0, 4) : '');
const hourLabel = h => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plural = (n, w, p = w + 's') => `${fmt(n)} ${n === 1 ? w : p}`;

// ---- preferences (remembered; URL wins)
const PREF = {
  get(k, d) { try { const v = localStorage.getItem('wrapped.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('wrapped.' + k, JSON.stringify(v)); } catch {} },
};
const state = {
  clean: Q.has('clean'),
  // the clean version is a URL option now (?clean); the header toggle is gone
  theme: 'dark',  // one look: the dark base and each card's own color (the light theme is retired)
  sound: !EXPORT && PREF.get('sound', false),
};
document.documentElement.dataset.theme = state.theme;
const isLight = () => state.theme === 'light';

const bleep = s => state.clean ? String(s).replace(/\b(mother)?(f)(u+c+k+|uk|ck|k)(\w*)|\b(s)(h+i+t+)|\b(t)(wat)|\b(d)(ick|ipshit)|\b(a)(ss(hole)?)\b|\b(b)(ullshit)|\b(w)(tf)|\b(j)(fc)|\b(g)(oddam\w*)|\b(p)(iss\w*)|\b(d)(amn\w*)/gi,
  m => m[0] + m.slice(1).replace(/[a-z]/gi, '*')) : s;

// ---- count-up numbers (driven by the player or the exporter)
const count = (n, f = 'int') => `<span data-count="${n}" data-f="${f}">${f === 'money' ? money(0) : '0'}</span>`;
function setCounts(root, ms) {
  root.querySelectorAll('[data-count]').forEach(el => {
    const k = Math.min(1, ms / 1300), v = +el.dataset.count * (1 - Math.pow(1 - k, 4));
    el.textContent = el.dataset.f === 'money' ? money(v) : el.dataset.f === 'dec' ? v.toFixed(1) : fmt(v);
  });
}

// ---- tooltips: data-tip ids point into TIPS
let tipId = 0;
const TIPS = {};
const tipAttr = html => { const id = 't' + (tipId++); TIPS[id] = html; return `data-tip="${id}" tabindex="-1"`; };
function wireTips(root, tip) {
  let active = null, lastPointer = 'mouse';
  const place = (cx, cy) => {
    const w = tip.offsetWidth, h = tip.offsetHeight;
    const x = Math.max(8, Math.min(cx + 14, innerWidth - w - 8));
    let y = cy - h - 12;
    if (y < 8) y = cy + 16;
    y = Math.max(8, Math.min(y, innerHeight - h - 8));
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  };
  const showTip = (t, cx, cy) => {
    tip.innerHTML = TIPS[t.dataset.tip];
    tip.hidden = false;
    tip.classList.add('show');
    place(cx, cy);
    active = t;
  };
  const hideTip = () => { tip.classList.remove('show'); active = null; };
  root.addEventListener('pointerup', e => { lastPointer = e.pointerType || 'mouse'; }, { passive: true });
  root.addEventListener('mousemove', e => {
    if (lastPointer === 'touch' || matchMedia('(pointer: coarse)').matches) return;
    const t = e.target.closest('[data-tip]');
    if (!t) return hideTip();
    showTip(t, e.clientX, e.clientY);
  });
  root.addEventListener('mouseleave', hideTip);
  root.addEventListener('click', e => {
    const isTouch = lastPointer === 'touch' || e.pointerType === 'touch' || matchMedia('(pointer: coarse)').matches;
    if (!isTouch) return;
    const t = e.target.closest('[data-tip]');
    if (!t) return hideTip();
    if (active === t && tip.classList.contains('show')) return hideTip();
    const r = t.getBoundingClientRect();
    showTip(t, e.clientX || (r.left + r.width / 2), e.clientY || r.top);
  });
  document.addEventListener('click', e => {
    if (active && !root.contains(e.target)) hideTip();
  });
}

// ---- icons (24px stroke)
const ICON = {
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
  on: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  off: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  clean: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  share: '<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  story: '<rect x="6" y="3" width="12" height="18" rx="2.5"/>', stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  shuffle: '<path d="M3 7h3.5c2 0 3.2 1 4.3 2.6l2.4 3.8c1.1 1.6 2.3 2.6 4.3 2.6H21M3 17h3.5c1.4 0 2.4-.5 3.2-1.3M14.3 8.3c.8-.8 1.8-1.3 3.2-1.3H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/>',
};
const icon = (k, size = 24) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

// ---- projects (catalog comes from projects.json via data.json)
let CAT = {};
let SONG = null;  // the current take's song map (site/songs/<key>.json): card order, spans, gallery frames
const proj = k => CAT[k] || {};
const pname = k => proj(k).name || k.replace(/(^|-)(\w)/g, (m, s, c) => (s ? ' ' : '') + c.toUpperCase());
const named = k => !!proj(k).ok;     // ok:false projects never get named in the story
const media = k => { const p = proj(k); return p.video || p.shot || p.art; };

// A browser-framed screenshot, video or drawn schematic, with a zoom button.
function shot(k, { zoom = true, small = false } = {}) {
  const p = proj(k), url = p.status === 'live' || p.status === 'soon' ? (p.url || '') : '';
  let body;
  if (p.video) body = `<video src="/assets/wrapped/2026/media/${p.video}.mp4" poster="/assets/wrapped/2026/shots/${p.shot || p.video}.jpg" muted loop playsinline preload="none" data-video data-start="${+p.start || 0}"></video>`;
  else if (p.shot) body = `<img src="/assets/wrapped/2026/shots/${p.shot}.jpg" alt="${esc(p.name)}" loading="eager">`;
  else body = `<div class="art">${ART[p.art] ? ART[p.art]() : `<span class="h2">${esc(p.name)}</span>`}</div>`;
  return `<div class="shot ${p.blur ? 'blur' : ''}">${small ? '' : `<div class="chrome"><i></i><i></i><i></i><span>${esc(url)}</span>${p.status === 'live' ? '<b class="live">● live</b>' : ''}</div>`}${body}${zoom && !p.blur && (p.shot || p.video) ? `<button class="zoom" data-zoom="${esc(k)}" aria-label="Enlarge ${esc(p.name)}">${icon('expand')}</button>` : ''}</div>`;
}

// Drawn stand-ins for projects without screenshots.
const ART = {
  // Long-form posts: an abstract manuscript, lines of text in three blocks.
  manuscript: () => {
    let y = 40, out = '';
    [[7, .92], [5, .85], [6, .9]].forEach(([n, w], b) => {
      out += `<rect x="70" y="${y - 22}" width="${120 + b * 30}" height="11" rx="3" fill="#e8eef7" fill-opacity=".85"/>`;
      for (let i = 0; i < n; i++) { const ww = (i === n - 1 ? .55 : w - (i % 3) * .04) * 260; out += `<rect x="70" y="${y}" width="${ww}" height="6" rx="3" fill="#e8eef7" fill-opacity=".28"/>`; y += 12; }
      y += 26;
    });
    return `<svg viewBox="0 0 400 250" width="100%" role="img" aria-label="Pages of long-form drafts"><rect x="50" y="8" width="300" height="234" rx="6" fill="#151b24"/>${out}<path d="M330 200 l-16 -16 M330 200 l-6 0 M330 200 l0 -6" stroke="#ffb347" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  },
  // Hawkeye: four towers, a rover's path, the solved track.
  uwb: () => {
    const T = [[40, 40], [360, 46], [352, 214], [48, 208]];
    const path = 'M90,170 C130,120 170,150 200,110 S270,70 300,120 S330,170 260,180';
    return `<svg viewBox="0 0 400 250" width="100%" role="img" aria-label="Four UWB towers tracking a rover">
      <defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#1f2a37" stroke-width="1"/></pattern></defs>
      <rect width="400" height="250" fill="url(#g)"/>
      ${T.map(([x, y]) => `<line x1="${x}" y1="${y}" x2="230" y2="128" stroke="#1ec896" stroke-opacity=".28" stroke-dasharray="3 4"/>`).join('')}
      <path d="${path}" fill="none" stroke="#ffb347" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="230" cy="128" r="7" fill="#ffb347"/><circle cx="230" cy="128" r="15" fill="none" stroke="#ffb347" stroke-opacity=".5"/>
      ${T.map(([x, y], i) => `<g transform="translate(${x},${y})"><path d="M-7 9 L0 -9 L7 9" fill="none" stroke="#e8eef7" stroke-width="2"/><circle r="3.5" cy="-9" fill="#1ec896"/><text y="24" text-anchor="middle" font-size="9" font-family="JetBrains Mono" fill="#8aa0b8">T${i + 1}</text></g>`).join('')}
      <text x="244" y="124" font-size="10" font-family="JetBrains Mono" fill="#ffb347">rover</text>
    </svg>`;
  },
};
