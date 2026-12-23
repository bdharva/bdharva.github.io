/* The 2026 Wrapped splash on the home page. It is the deck's cover card (same layout, type scale,
   fonts and buttons), so opening it reads as the deck arriving, with app previews orbiting in the
   empty half (the deck's outro swirl). The pun is told in type: the W of "Wrapped" dissolves in
   place while its r dissolves into an R, so it reads "Rapped", and back. "Open it" opens
   /wrapped/2026/; "Not now" lifts the card off the home page. Shown once per visitor (?splash shows
   it again), and to nobody after the season (UNTIL). Drawn by script over the page, so crawlers and
   no-JS visitors see the home page. */
(function () {
  var KEY = 'wrappedSplash2026', UNTIL = '2027-02-01', HREF = '/wrapped/2026/', SHOTS = '/assets/wrapped/2026/shots/';
  var APPS = ['map-room', 'topo-match', 'bar-crawler', 'hawkeye', 'playbook-os', 'jobsite-cnc', 'bracket-buddy', 'pnp', 'cfb-analysis', 'personal-website'];
  try {
    var force = /[?&]splash\b/.test(location.search);  // ?splash shows it again, whatever this browser remembers
    if (!force && (localStorage.getItem(KEY) || new Date() >= new Date(UNTIL + 'T00:00:00'))) return;
    if (/[?&]nosplash\b/.test(location.search)) return;
  } catch (e) { return; }
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  // the deck's fonts: DM Sans over its whole weight range (the site loads only up to 600)
  var font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..1000&family=JetBrains+Mono:wght@400;600&display=swap';
  document.head.appendChild(font);

  // sizes are the deck's own: one unit (--u) that scales with the screen, as on its cards
  var css = `
  .wsp { --u: 4px; --acc: #1ec896; position: fixed; inset: 0; z-index: 9999; overflow: hidden; background: #0b0b0b; color: #fff;
    font-family: "DM Sans", system-ui, -apple-system, sans-serif; -webkit-font-smoothing: antialiased; outline: none;
    display: flex; align-items: center; padding: 0 24px; transition: transform .9s ${EASE}, opacity .5s ease; }
  @media (min-width: 900px) { .wsp { --u: min(1vw, 1.72vh); padding: 0 calc(6 * var(--u)); } }
  .wsp-orbit { position: absolute; top: 50%; left: 50%; width: 0; height: 0; pointer-events: none; }
  @media (min-width: 900px) { .wsp-orbit { left: 72%; } }
  .wsp-b { position: absolute; left: 0; top: 0; border-radius: 50%; overflow: hidden; opacity: 0;
    border: 3px solid color-mix(in srgb, var(--acc) 80%, transparent); box-shadow: 0 12px 34px rgba(0,0,0,.45);
    animation: wsp-in .9s ${EASE} forwards, wsp-spin var(--d) linear infinite; transition: transform .7s ${EASE}, opacity .5s ease; }
  .wsp-b img { width: 100%; height: 100%; object-fit: cover; display: block; animation: wsp-unspin var(--d) linear infinite; }
  @keyframes wsp-in { to { opacity: var(--o); } }
  @keyframes wsp-spin { from { transform: translate(-50%, -50%) rotate(var(--a)) translateX(var(--r)); } to { transform: translate(-50%, -50%) rotate(calc(var(--a) + 360deg)) translateX(var(--r)); } }
  @keyframes wsp-unspin { from { transform: rotate(calc(-1 * var(--a))); } to { transform: rotate(calc(-1 * var(--a) - 360deg)); } }
  @media (max-width: 899px) { .wsp-veil { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(11,11,11,.94) 30%, rgba(11,11,11,.55)); } }
  .wsp-copy { position: relative; max-width: 760px; opacity: 0; transform: translateY(14px); animation: wsp-up .7s ${EASE} .15s forwards; }
  @keyframes wsp-up { to { opacity: 1; transform: none; } }
  .wsp-label { font: 600 12px/1.3 "JetBrains Mono", ui-monospace, monospace; letter-spacing: .1em; text-transform: uppercase; color: var(--acc); }
  .wsp-title { margin: 12px 0 0; font-weight: 850; font-size: clamp(44px, 12vw, 60px); line-height: 1.02; letter-spacing: -.03em; color: #fff; }
  .wsp-body { margin: 24px 0 0; font-weight: 500; font-size: 17px; line-height: 1.36; max-width: 30ch; opacity: .82; text-align: left; hyphens: manual; }  /* the site's paragraphs justify: not here */
  .wsp-acts { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 32px; }
  .wsp-btn { display: inline-flex; align-items: center; gap: 7px; padding: 12px 18px; border: 0; border-radius: 99px; cursor: pointer;
    font: 700 15px/1 "DM Sans", system-ui, sans-serif; color: #fff; background: color-mix(in srgb, #fff 14%, transparent); transition: background .2s ease; }
  .wsp-btn:hover { background: color-mix(in srgb, #fff 20%, transparent); }
  .wsp-btn.go { background: var(--acc); color: #0b0b0b; } .wsp-btn.go:hover { background: #32dcaa; }
  .wsp-btn:focus { outline: none; } .wsp-btn:focus-visible { outline: 2px solid var(--acc); outline-offset: 3px; }
  .wsp-btn svg { width: 1.1em; height: 1.1em; }
  @media (min-width: 900px) {
    .wsp-label { font-size: calc(1.15 * var(--u)); }
    .wsp-title { margin-top: calc(1.3 * var(--u)); font-size: calc(7.4 * var(--u)); line-height: 1; }
    .wsp-body { margin-top: calc(2.6 * var(--u)); font-size: calc(1.85 * var(--u)); }
    .wsp-acts { margin-top: calc(3.4 * var(--u)); gap: calc(1 * var(--u)); }
    .wsp-btn { font-size: calc(1.45 * var(--u)); padding: .8em 1.3em; } }
  /* the pun: W dissolves in place as r dissolves into R */
  .wsp-word { white-space: nowrap; }
  .wsp-w, .wsp-r { display: inline-block; position: relative; vertical-align: bottom; transition: width 1s ${EASE}; }
  .wsp-w { overflow: hidden; width: var(--ww); }
  .wsp-w i, .wsp-r i { font-style: normal; display: inline-block; transition: opacity 1s ease, filter 1s ease; }
  .wsp-r { width: var(--rw); } .wsp-r i { position: absolute; left: 0; bottom: 0; } .wsp-r .lo { position: relative; }
  .wsp-r .up { opacity: 0; filter: blur(6px); }
  .wsp.rap .wsp-w { width: 0; } .wsp.rap .wsp-w i { opacity: 0; filter: blur(8px); }
  .wsp.rap .wsp-r { width: var(--Rw); } .wsp.rap .wsp-r .lo { opacity: 0; filter: blur(6px); } .wsp.rap .wsp-r .up { opacity: 1; filter: none; }
  .wsp.lift { transform: translateY(-100%); }
  .wsp.open .wsp-b { transform: translate(-50%, -50%) scale(.2) !important; opacity: 0 !important; animation: none; }
  .wsp.open .wsp-copy { opacity: 0; transition: opacity .4s ease; animation: none; }
  .wsp.still, .wsp.still * { animation: none !important; transition: none !important; } .wsp.still .wsp-copy { opacity: 1; transform: none; }
  .wsp.still .wsp-b { opacity: var(--o); transform: translate(-50%, -50%) rotate(var(--a)) translateX(var(--r)); }
  .wsp.still.lift, .wsp.still.open { transform: none; opacity: 0; transition: opacity .4s ease !important; }`;

  var wide = innerWidth >= 900, n = APPS.length;
  var R = wide ? Math.min(innerWidth * .2, innerHeight * .36) : Math.min(innerWidth, innerHeight) * .46;
  var bubbles = APPS.map(function (k, i) {
    var size = Math.round((wide ? 86 : 56) + (i % 3) * (wide ? 20 : 10));
    var r = Math.round(R * (i % 2 ? 1.12 : .82)), a = Math.round(i * 360 / n), d = (i % 2 ? 70 : 90) + 's', o = wide ? (i % 3 ? .7 : 1) : (i % 3 ? .35 : .55);
    return '<div class="wsp-b" style="width:' + size + 'px;height:' + size + 'px;--r:' + r + 'px;--a:' + a + 'deg;--d:' + d + ';--o:' + o + ';animation-delay:' + (i * 60) + 'ms, 0s">'
      + '<img src="' + SHOTS + k + '-v.jpg" alt="" loading="eager"></div>';
  }).join('');
  var gift = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>';

  var el = document.createElement('div');
  el.className = 'wsp' + (still ? ' still' : '');
  el.tabIndex = -1;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'AI Psychosis Wrapped 2026');
  el.innerHTML = '<div class="wsp-orbit">' + bubbles + '</div><div class="wsp-veil"></div>'
    + '<div class="wsp-copy"><div class="wsp-label">bdharva · 2026</div>'
    + '<h1 class="wsp-title" aria-label="AI Psychosis Wrapped">AI Psychosis<br><span class="wsp-word" aria-hidden="true">'
    + '<span class="wsp-w"><i>W</i></span><span class="wsp-r"><i class="lo">r</i><i class="up">R</i></span>apped.</span></h1>'
    + '<p class="wsp-body">A year of AI coding…<br>(as told by an AI‑generated song)</p>'
    + '<div class="wsp-acts"><button class="wsp-btn go" type="button">' + gift + 'Open it</button><button class="wsp-btn skip" type="button">Not now</button></div></div>';
  var style = document.createElement('style'); style.textContent = css;
  document.head.appendChild(style);

  // the letters' own widths, so the word closes up exactly as the W goes and the R arrives
  function measure() {
    var t = el.querySelector('.wsp-title'), probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:inherit;letter-spacing:inherit';
    t.appendChild(probe);
    var w = function (c) { probe.textContent = c; return probe.getBoundingClientRect().width + 'px'; };
    t.style.setProperty('--ww', w('W')); t.style.setProperty('--rw', w('r')); t.style.setProperty('--Rw', w('R'));
    probe.remove();
  }
  var timer;
  function mount() {
    document.body.appendChild(el); document.documentElement.style.overflow = 'hidden';
    el.focus({ preventScroll: true });
    measure();
    (document.fonts && document.fonts.ready || Promise.resolve()).then(measure);
    addEventListener('resize', measure);
    if (!still) timer = setInterval(function () { el.classList.toggle('rap'); }, 2600);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  var done = false;
  function close(go) {
    if (done) return; done = true; clearInterval(timer);
    try { localStorage.setItem(KEY, go ? 'opened' : 'dismissed'); } catch (e) {}
    el.classList.add(go ? 'open' : 'lift');
    setTimeout(function () {
      if (go) { location.href = HREF; return; }
      el.remove(); style.remove(); document.documentElement.style.overflow = ''; removeEventListener('resize', measure);
    }, still ? 450 : go ? 650 : 900);
  }
  el.querySelector('.go').addEventListener('click', function () { close(true); });
  el.querySelector('.skip').addEventListener('click', function () { close(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(false); });
})();
