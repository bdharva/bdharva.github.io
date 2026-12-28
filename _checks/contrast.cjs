// Run after Jekyll. Measure the actual composited app colors, including tinted surfaces and non-text UI boundaries.
const fs = require('node:fs');
const path = require('node:path');
const css = fs.readFileSync(path.join(process.argv[2] || '_site', 'css/apps.css'), 'utf8');
const definitions = [...css.matchAll(/(?:^|\n)(:root|html:root|html[.]dark)\s*\{([^}]+)\}/g)];
// html.dark outranks :root regardless of source order. Keep rule order within each specificity.
definitions.sort((a, b) => Number(a[1] !== ':root') - Number(b[1] !== ':root'));

// Verify compiled touch ergonomics, focus outline, and active indicator rules (tolerant of formatting).
const touch = css.match(/@media\s*\(hover:\s*none\)\s*\{\s*\.hover-reveal\s*\{[^}]*opacity:\s*([0-9.]+)/);
if (!touch) throw Error('Touch actions missing');

const focusRule = css.match(/\*:focus-visible\s*\{[^}]*outline:\s*2px\s+solid\s+var\(--([\w-]+)\)/);
if (!focusRule) throw Error('Missing global *:focus-visible outline rule');

const indicatorRules = [
  ['app-nav', /\.app-nav\s+[^\{]*::after\s*\{([^}]+)\}/],
  ['app-step', /\.app-step\[aria-current="step"\]::after[^{]*\{([^}]+)\}/],
  ['app-sheet-tabs', /\.app-sheet-tabs\s+[^\{]*::after\s*\{([^}]+)\}/],
  ['app-toolbar-tools', /\.app-toolbar\s*>\s*\.app-tools\s+\.icon-button[^\{]*::after\s*\{([^}]+)\}/],
].map(([label, re]) => {
  const m = css.match(re);
  const token = m && m[1].match(/background:\s*var\(--([\w-]+)\)/);
  if (!token) throw Error('Missing selected indicator for ' + label);
  if (/opacity:\s*0\b/.test(m[1])) throw Error('Invisible selected indicator for ' + label);
  return { label, token: token[1] };
});

const luminance = rgb => rgb.reduce((sum, v, i) => {
  v /= 255;
  return sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
}, .05);

for (const dark of [false, true]) {
  const mode = dark ? 'dark' : 'light';
  const props = new Map();
  for (const [, selector, body] of definitions) {
    if (!dark && selector === 'html.dark') continue;
    for (const [, name, value] of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) props.set(name, value);
  }
  function color(name, base) {
    let s = props.get(name);
    if (!s) throw Error('Missing --' + name);
    for (let i = 0; i < 6 && s.includes('var('); i++) s = s.replace(/var\(--([\w-]+)\)/g, (_, k) => props.get(k));
    if (/^#[0-9a-f]{6}$/i.test(s)) return [...Buffer.from(s.slice(1), 'hex')];
    if (!/^rgba?\([\d\s.,/]+\)$/.test(s)) throw Error('Cannot parse ' + s);
    const [r, g, b, a = 1] = s.match(/[\d.]+/g).map(Number);
    return [r, g, b].map((v, i) => a === 1 ? v : a * v + (1 - a) * base[i]);
  }
  const pairs = [];
  function check(name, bg, surface, target = 4.5, opacity = 1) {
    const rendered = color(name, bg).map((v, i) => v * opacity + bg[i] * (1 - opacity));
    const a = luminance(rendered), b = luminance(bg);
    const ratio = Math.max(a, b) / Math.min(a, b);
    if (!Number.isFinite(ratio)) throw Error(name);
    pairs.push({ name, surface, ratio });
    if (ratio < target) {
      console.error(mode, name, surface, ratio.toFixed(2), '<', target);
      process.exitCode = 1;
    }
  }
  for (const surface of ['bg', 'bg-medium', 'bg-card']) {
    const bg = color(surface);
    // Text contrast (WCAG AA 4.5:1)
    for (const name of ['text', 'text-strong', 'text-body', 'text-muted', 'text-caption', 'accent-text']) check(name, bg, surface);
    for (const name of ['warn', 'danger', 'info']) check(name, color(name + '-bg', bg), surface + ' + tint');
    check('text-muted', bg, surface + ' touch action', 4.5, Number(touch[1]));
    check('text-muted', color('fill', bg), surface + ' + fill');
    check('accent-text', color('accent-bg-medium', bg), surface + ' + selected');
    // Non-text UI boundary & state contrast (WCAG 1.4.11 3.0:1)
    check('border-control', bg, surface + ' control border', 3);
    check(focusRule[1], bg, surface + ' focus ring', 3);
    for (const { label, token } of indicatorRules) check(token, bg, surface + ' ' + label + ' active rule', 3);
    for (const dot of ['accent-text', 'warn', 'danger', 'info', 'text-caption']) check(dot, bg, surface + ' status dot', 3);
  }
  for (const name of ['accent', 'accent-hover']) check('on-accent', color(name), name);
  console.log(mode, pairs.length, 'pairs', ['text-muted', 'text-caption', 'border-control', 'danger', 'info', 'accent-text', 'on-accent'].map(k => k + ' min ' + Math.min(...pairs.filter(p => p.name === k).map(p => p.ratio)).toFixed(2)).join(' / '));
}
