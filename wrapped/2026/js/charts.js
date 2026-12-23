// Charts: SVG strings. Ink comes from the surrounding --ink/currentColor; series colors from CSS vars.
// Rules (dataviz skill): thin marks, 2px surface gaps between stacked parts, rounded data-ends, one axis,
// hatching for estimates, hover tooltips on every mark, text in text inks.

const HATCH = id => `<pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="currentColor" fill-opacity=".16"/><line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" stroke-width="2"/></pattern>`;
let hatchN = 0;

function calendar(daily, key, year, { label = 'prompts' } = {}) {
  const cell = 6.2, gap = 1.3, w = 53 * (cell + gap);
  const val = d => key === '$' ? (d['$'] || 0) + (d['$o'] || 0) : d[key] || 0;
  const vals = daily.map(val).filter(v => v > 0).sort((a, b) => a - b);
  const q = p => vals[Math.floor(p * (vals.length - 1))] || 1;
  const cuts = [q(.25), q(.5), q(.75)];
  const lvl = v => v <= 0 ? 0 : v <= cuts[0] ? 1 : v <= cuts[1] ? 2 : v <= cuts[2] ? 3 : 4;
  const op = [0.1, 0.32, 0.52, 0.76, 1];
  const jan1 = new Date(year, 0, 1), offset = (jan1.getDay() + 6) % 7;
  let s = `<svg viewBox="0 -12 ${w} ${7 * (cell + gap) + 12}" width="100%" role="img" aria-label="Daily ${label} across ${year}">`;
  MONTHS.forEach((m, i) => {
    const idx = Math.round((new Date(year, i, 1) - jan1) / 864e5) + offset;
    s += `<text x="${Math.floor(idx / 7) * (cell + gap)}" y="-4" font-size="6" font-family="JetBrains Mono" fill="currentColor" opacity=".7">${m[0]}</text>`;
  });
  daily.forEach((d, i) => {
    const idx = i + offset, x = Math.floor(idx / 7) * (cell + gap), y = (idx % 7) * (cell + gap);
    const tip = `<b>${date(d.d, { weekday: 'short', month: 'short', day: 'numeric' })}</b><br>${fmt(d.p + (d.po || 0))} prompts · ${fmt(d.c)} commits<br>${money((d['$'] || 0) + (d['$o'] || 0))} API-equivalent`;
    s += `<rect class="cell" ${tipAttr(tip)} x="${x}" y="${y}" width="${cell}" height="${cell}" rx="1.4" fill="currentColor" fill-opacity="${op[lvl(val(d))]}"/>`;
  });
  return s + '</svg>';
}
const calLegend = () => `<div class="legend mt12"><span><i style="background:currentColor;opacity:.1"></i>none</span><span><i style="background:currentColor;opacity:.5"></i>some</span><span><i style="background:currentColor"></i>a lot</span></div>`;

function weekHeat(heat) {
  const cw = 13.4, ch = 15, gap = 2, left = 30, top = 4, max = Math.max(...heat.flat());
  let s = `<svg viewBox="0 0 ${left + 24 * (cw + gap)} ${top + 7 * (ch + gap) + 16}" width="100%" role="img" aria-label="Prompts by weekday and hour">`;
  heat.forEach((row, w) => {
    s += `<text x="0" y="${top + w * (ch + gap) + ch - 4}" font-size="8.5" font-family="JetBrains Mono" fill="currentColor" opacity=".75">${DAYS[w]}</text>`;
    row.forEach((v, h) => s += `<rect class="cell" ${tipAttr(`<b>${DAYS[w]} ${hourLabel(h)}</b><br>${fmt(v)} prompts`)} x="${left + h * (cw + gap)}" y="${top + w * (ch + gap)}" width="${cw}" height="${ch}" rx="2.5" fill="currentColor" fill-opacity="${v ? 0.08 + 0.92 * Math.sqrt(v / max) : 0.05}"/>`);
  });
  [0, 6, 12, 18].forEach(h => s += `<text x="${left + h * (cw + gap)}" y="${top + 7 * (ch + gap) + 11}" font-size="8.5" font-family="JetBrains Mono" fill="currentColor" opacity=".75">${hourLabel(h)}</text>`);
  return s + '</svg>';
}

function hourBars(hours) {
  const R0 = 46, R1 = 112, cx = 125, cy = 125, max = Math.max(...hours);
  let s = `<svg viewBox="0 0 250 250" width="100%" role="img" aria-label="Prompts by hour of day"><circle cx="${cx}" cy="${cy}" r="${R0 - 6}" fill="none" stroke="currentColor" stroke-opacity=".25"/>`;
  hours.forEach((v, h) => {
    const a = (h / 24) * Math.PI * 2 - Math.PI / 2 + Math.PI / 24, r = R0 + (R1 - R0) * (v / max);
    s += `<line ${tipAttr(`<b>${hourLabel(h)}</b><br>${fmt(v)} prompts`)} x1="${cx + Math.cos(a) * R0}" y1="${cy + Math.sin(a) * R0}" x2="${cx + Math.cos(a) * r}" y2="${cy + Math.sin(a) * r}" stroke="currentColor" stroke-width="7.5" stroke-linecap="round"/>`;
  });
  [[0, 'midnight'], [6, '6am'], [12, 'noon'], [18, '6pm']].forEach(([h, t]) => {
    const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
    s += `<text x="${cx + Math.cos(a) * 30}" y="${cy + Math.sin(a) * 30 + 3}" text-anchor="middle" font-size="8" font-family="JetBrains Mono" fill="currentColor" opacity=".75">${t}</text>`;
  });
  return s + '</svg>';
}

function weeklyBars(weekly, year, acc = 'currentColor') {
  const W = 400, H = 70, n = weekly.length, bw = W / n - 1.5, max = Math.max(...weekly, 1);
  let s = `<svg viewBox="0 0 ${W} ${H + 14}" width="100%" role="img" aria-label="Prompts per week"><line x1="0" x2="${W}" y1="${H + .5}" y2="${H + .5}" stroke="currentColor" stroke-opacity=".3"/>`;
  weekly.forEach((v, i) => {
    const x = i * (W / n), h = v ? Math.max(3, (v / max) * H) : 0;
    if (h) s += `<rect x="${x}" y="${H - h}" width="${bw}" height="${h}" rx="${Math.min(2, bw / 2)}" fill="${acc}"/>`;
    s += `<rect ${tipAttr(`<b>Week of ${new Date(year, 0, 1 + i * 7).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</b><br>${fmt(v)} prompts`)} x="${x}" y="0" width="${W / n}" height="${H}" fill="transparent"/>`;
  });
  [0, 3, 6, 9].forEach(m => s += `<text x="${((new Date(year, m, 1) - new Date(year, 0, 1)) / 864e5 / 7) * (W / n)}" y="${H + 12}" font-size="9" font-family="JetBrains Mono" fill="currentColor" opacity=".6">${MONTHS[m]}</text>`);
  return s + '</svg>';
}

// Stacked monthly bars. series: [{name, color, get(row), hatch}] bottom-up. One measure, one axis.
function stackBars(rows, series, { W = 400, H = 190, f = fmt, label = r => monthName(r.m)[0], title = r => monthName(r.m, true), unit = '', peak = true, aria = 'Monthly totals', band = null, marks = [] } = {}) {
  const n = rows.length, bw = Math.min(26, (W / n) * .68), gap = n > 1 ? (W - n * bw) / (n - 1) : 0, base = H - 18, r = Math.min(4, bw / 2);
  const tot = row => series.reduce((a, sr) => a + (sr.get(row) || 0), 0);
  const max = Math.max(...rows.map(tot), 1e-9), y = v => (v / max) * (base - 22);
  const hid = 'h' + (hatchN++);
  const seg = (x, bottom, h, fill, cap) => cap
    ? `<path d="M${x},${bottom} v${-Math.max(h - r, 0)} q0,${-r} ${r},${-r} h${bw - 2 * r} q${r},0 ${r},${r} v${Math.max(h - r, 0)} z" fill="${fill}"/>`
    : `<rect x="${x}" y="${bottom - h}" width="${bw}" height="${h}" fill="${fill}"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(aria)}"><defs>${HATCH(hid)}</defs><line x1="0" x2="${W}" y1="${base + .5}" y2="${base + .5}" stroke="currentColor" stroke-opacity=".35"/>`;
  if (band) { // shade a trailing window, e.g. the months a headline number covers
    const bx = band.from * (bw + gap) - gap / 2;
    s += `<rect x="${bx}" y="0" width="${W - bx + gap / 2}" height="${base}" rx="4" fill="currentColor" fill-opacity=".07"/><text x="${W - 4}" y="11" text-anchor="end" font-size="9" font-family="JetBrains Mono" fill="currentColor" opacity=".8">${esc(band.label)}</text>`;
  }
  const top = rows.reduce((a, b) => (tot(b) > tot(a) ? b : a), rows[0]);
  rows.forEach((row, i) => {
    const x = i * (bw + gap);
    const parts = series.map(sr => [y(sr.get(row) || 0), sr.hatch ? `url(#${hid})` : sr.color]).filter(([h]) => h >= 0.5);
    let bottom = base;
    s += `<g class="bar" style="--k:${i}">`;
    parts.forEach(([h, fill], j) => { s += seg(x, bottom, h, fill, j === parts.length - 1); bottom -= h + 2; });
    s += '</g>';
    const tip = `<b>${esc(title(row))}</b><br>${f(tot(row))}${unit}` + series.filter(sr => sr.get(row)).map(sr => `<br><i style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:${sr.hatch ? '#999' : sr.color}"></i>${esc(sr.name)} ${f(sr.get(row))}`).join('');
    s += `<rect ${tipAttr(tip)} x="${x - gap / 2}" y="0" width="${bw + gap}" height="${H}" fill="transparent"/>`;
    s += `<text x="${x + bw / 2}" y="${H - 3}" text-anchor="middle" font-size="${n > 14 ? 8 : 10}" font-family="JetBrains Mono" fill="currentColor" opacity=".75">${esc(label(row, i))}</text>`;
    marks.filter(mk => mk.i === i).forEach(mk => s += `<text x="${x + bw / 2}" y="${base - y(tot(row)) - 7}" text-anchor="middle" font-size="10" font-family="JetBrains Mono" fill="currentColor" opacity=".85">${esc(mk.text)} ↓</text>`);
    if (peak && row === top) s += `<text class="bar-t" style="--k:${i}" x="${x + bw / 2}" y="${base - y(tot(row)) - 7 - 2 * Math.max(0, parts.length - 1)}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${f(tot(row))}</text>`;
  });
  return s + '</svg>';
}
const legend = series => `<div class="legend">${series.map(sr => `<span><i style="background:${sr.hatch ? 'repeating-linear-gradient(45deg,currentColor 0 2px,transparent 2px 5px)' : sr.color}"></i>${esc(sr.name)}</span>`).join('')}</div>`;

// Lab series for spend/prompt/token charts.
function labSeries(metric, { split = true } = {}) {
  const get = { cost: [r => r.cost - r.est, r => r.est, r => r.codex_cost, r => r.agy_cost],
                prompts: [r => r.prompts, null, r => r.codex_prompts, r => r.agy_prompts],
                tok: [r => r.tok_measured || 0, r => (r.tok || 0) - (r.tok_measured || 0), r => r.codex_tok, r => r.agy_tok] }[metric];
  const out = [{ name: 'Claude', color: 'var(--lab-claude)', get: get[0] }];
  if (get[1]) {
    if (split) out.push({ name: 'Claude (est.)', hatch: true, get: get[1] });
    else out[0] = { name: 'Claude', color: 'var(--lab-claude)', get: r => get[0](r) + get[1](r) };
  }
  out.push({ name: 'Codex', color: 'var(--lab-codex)', get: get[2] }, { name: 'Antigravity', color: 'var(--lab-agy)', get: get[3] });
  return out;
}

// Where prompts came from, by month: the five surfaces in the order you moved through them.
const SURFACES = [
  { key: 'cursor', name: 'Cursor', color: 'var(--o1)' },
  { key: 'mac', name: 'Local CLI', color: 'var(--o2)' },
  // Same door, new tool: the Mac reached the garage laptop via Terminal + mosh, then cmux (build.py CMUX).
  // One door (the garage MacBook), two seats. Desktop: Terminal + mosh, then cmux (build.py CMUX). Phone: Termius.
  { key: 'ct-mac', keys: ['ct-mac', 'ct-cmux'], name: 'Remote CLI', color: 'var(--o3)' },
  { key: 'ct-phone', name: 'Termius', color: 'var(--o4)', seat: true },
  { key: 'switchboard', name: 'Switchboard', color: 'var(--o5)' },
];
const surfVal = (s, m) => (s.keys || [s.key]).reduce((a, k) => a + (m[k] || 0), 0);
function originChart(months, opts = {}) {
  const series = SURFACES.map(sf => ({ ...sf, get: r => surfVal(sf, r) }));
  return stackBars(months, series, { label: r => r.m.endsWith('-01') ? "’" + r.m.slice(2, 4) : monthName(r.m)[0], unit: ' prompts', aria: 'Prompts by month and surface', peak: false, ...opts });
}

// The wrap's three marks, one form each, all drawn into the same box (W×H) so they line up:
// a climbing line (then), the year's days as dots (the year), and a part-of-whole bar (now).
const MARK = { W: 400, H: 56 };
// Cumulative line: rows [[label, value], …] summed as it goes, ending on a dot.
function climb(rows, { unit = '', aria = 'Running total' } = {}) {
  const { W, H } = MARK;
  let run = 0; const pts = rows.map(([l, v]) => [l, run += v]), max = Math.max(1, run), n = pts.length;
  const X = i => 5 + i * (W - 10) / (n - 1), Y = v => H - 2 - v / max * (H - 8);
  const line = pts.map(([, v], i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  return `<svg class="mark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMinYMax meet" role="img" aria-label="${esc(aria)}">
    <path d="${line}L${X(n - 1)},${H}L${X(0)},${H}Z" fill="currentColor" fill-opacity=".08"/>
    <path d="${line}" fill="none" stroke="var(--acc, currentColor)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${X(n - 1)}" cy="${Y(run)}" r="4" fill="var(--acc, currentColor)"/>
    ${pts.map(([l, v], i) => `<rect ${tipAttr(`<b>${l}</b><br>${fmt(v)} ${unit} so far`)} x="${X(i) - W / n / 2}" y="0" width="${W / n}" height="${H}" fill="transparent"/>`).join('')}
  </svg>`;
}
// The year in dots: one per day, week columns, lit when you showed up. Fills the same box.
function dotYear(daily, { aria = 'Days you showed up' } = {}) {
  const { W, H } = MARK;
  const d0 = new Date(daily[0].d + 'T12:00:00'), off = (d0.getDay() + 6) % 7, cols = Math.ceil((daily.length + off) / 7);
  const pitch = Math.min(W / cols, H / 7), s = pitch * .76;
  return `<svg class="mark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMinYMax meet" role="img" aria-label="${esc(aria)}">` + daily.map((r, i) => {
    const k = i + off, on = (r.p || 0) + (r.po || 0) > 0;
    return `<rect x="${(Math.floor(k / 7) * pitch).toFixed(2)}" y="${(H - 7 * pitch + (k % 7) * pitch).toFixed(2)}" width="${s.toFixed(2)}" height="${s.toFixed(2)}" rx="1.2" fill="${on ? 'var(--acc, currentColor)' : 'currentColor'}" fill-opacity="${on ? .9 : .12}"/>`;
  }).join('') + '</svg>';
}
// Part of a whole: share p (0–1) in the accent, the rest a faint track, the percent on the bar.
function partBar(p, { aria = 'Share' } = {}) {
  const { W, H } = MARK, w = Math.max(24, p * W);
  return `<svg class="mark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMinYMax meet" role="img" aria-label="${esc(aria)}">
    <rect x="0" y="0" width="${W}" height="${H}" rx="6" fill="currentColor" fill-opacity=".12"/>
    <rect x="0" y="0" width="${w.toFixed(1)}" height="${H}" rx="6" fill="var(--acc, currentColor)"/>
    <text x="14" y="${H / 2 + 9}" font-size="26" font-weight="800" fill="var(--bg, #000)">${Math.round(p * 100)}%</text>
  </svg>`;
}

// The rewind: commits per year, a decade of near-silence, then the wall.
function yearBars(years, { W = 400, H = 170 } = {}) {
  const n = years.length, bw = (W / n) * .7, gap = (W - n * bw) / (n - 1), base = H - 18, max = Math.max(...years.map(y => y[1]));
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Commits per year"><line x1="0" x2="${W}" y1="${base + .5}" y2="${base + .5}" stroke="currentColor" stroke-opacity=".35"/>`;
  years.forEach(([yr, v], i) => {
    const x = i * (bw + gap), h = v ? Math.max(1.5, (v / max) * (base - 20)) : 0, r = Math.min(3, h / 2, bw / 2);
    if (h) s += `<path d="M${x},${base} v${-(h - r)} q0,${-r} ${r},${-r} h${bw - 2 * r} q${r},0 ${r},${r} v${h - r} z" fill="${i === n - 1 ? 'var(--acc, currentColor)' : 'currentColor'}" fill-opacity="${i === n - 1 ? 1 : .55}"/>`;
    s += `<rect ${tipAttr(`<b>${yr}</b><br>${fmt(v)} commits`)} x="${x - gap / 2}" y="0" width="${bw + gap}" height="${H}" fill="transparent"/>`;
    if (i === 0 || i === n - 1 || yr % 5 === 0) s += `<text x="${x + bw / 2}" y="${H - 3}" text-anchor="middle" font-size="9" font-family="JetBrains Mono" fill="currentColor" opacity=".7">${yr}</text>`;
    if (i >= n - 2 && v) s += `<text x="${x + bw / 2}" y="${base - h - 6}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${i === n - 1 ? 'var(--acc, currentColor)' : 'currentColor'}">${fmt(v)}</text>`;
  });
  return s + '</svg>';
}

// Frustration by week: share of prompts that swore, insulted or said "still broken". Thin weeks (<40 prompts) fade.
// Model arrivals (first seen in your logs) are marked as ticks above the bars.
function frustrationChart(weeks, models, year, { W = 760, H = 220 } = {}) {
  const top = 28, base = H - 18, n = weeks.length, slot = W / Math.max(n, 1), bw = Math.max(2, slot - 3);
  const rate = w => w.prompts ? w.angry / w.prompts : 0, max = Math.max(...weeks.filter(w => w.prompts >= 40).map(rate), 0.05);
  const x = iso => ((new Date(iso + 'T12:00:00') - new Date(year, 0, 1)) / 864e5 / 7) * slot;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Share of angry prompts by week, with model arrivals"><line x1="0" x2="${W}" y1="${base + .5}" y2="${base + .5}" stroke="currentColor" stroke-opacity=".35"/>`;
  weeks.forEach(w => {
    const r = rate(w), h = Math.min(1, r / max) * (base - top), xx = x(w.w);
    if (h > 0) s += `<rect x="${xx}" y="${base - h}" width="${bw}" height="${h}" rx="${Math.min(2, bw / 2)}" fill="var(--lab-claude)" fill-opacity="${w.prompts >= 40 ? 1 : .3}"/>`;
    s += `<rect ${tipAttr(`<b>Week of ${date(w.w)}</b><br>${(100 * r).toFixed(1)}% angry · ${fmt(w.angry)} of ${fmt(w.prompts)} prompts${w.prompts < 40 ? '<br>(a quiet week)' : ''}`)} x="${xx}" y="0" width="${slot}" height="${H}" fill="transparent"/>`;
  });
  models.filter(m => m.first && m.first.startsWith(String(year))).forEach((m, i) => {
    const xx = x(m.first);
    s += `<line x1="${xx}" x2="${xx}" y1="${top - 6}" y2="${base}" stroke="currentColor" stroke-opacity=".45" stroke-dasharray="2 3"/><text x="${xx + 3}" y="${10 + (i % 2) * 11}" font-size="9" font-family="JetBrains Mono" fill="currentColor" opacity=".8">${esc(m.name)}</text>`;
  });
  MONTHS.forEach((mo, i) => s += `<text x="${x(`${year}-${String(i + 1).padStart(2, '0')}-01`)}" y="${H - 3}" font-size="9" font-family="JetBrains Mono" fill="currentColor" opacity=".7">${mo}</text>`);
  return s + '</svg>';
}
