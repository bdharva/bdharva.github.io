/* The 2026 Wrapped splash on the home page, in the deck's own language: black, one mint accent,
   app previews orbiting in circles (the deck's outro swirl), and the pun told in type: the W of
   "Wrapped" lifts away so it reads "rapped". "Open it" draws the bubbles in and opens /wrapped/2026/;
   "Not now" lifts the panel off the home page. Shown once per visitor, and to nobody after the
   season (UNTIL). Drawn by script over the page, so crawlers and no-JS visitors see the home page. */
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

  var css = `
  .wsp { position: fixed; inset: 0; z-index: 9999; display: grid; place-items: center; overflow: hidden; background: #0b0b0b; color: #fff;
    font-family: 'DM Sans', system-ui, sans-serif; transition: transform .9s ${EASE}, opacity .5s ease; }
  .wsp-orbit { position: absolute; inset: 0; pointer-events: none; }
  .wsp-b { position: absolute; left: 50%; top: 50%; border-radius: 50%; overflow: hidden; opacity: 0;
    border: 2px solid rgba(30, 200, 150, .55); box-shadow: 0 12px 34px rgba(0,0,0,.5);
    animation: wsp-in .9s ${EASE} forwards, wsp-spin var(--d) linear infinite; transition: transform .7s ${EASE}, opacity .5s ease; }
  .wsp-b img { width: 100%; height: 100%; object-fit: cover; display: block; animation: wsp-unspin var(--d) linear infinite; }
  @keyframes wsp-in { to { opacity: var(--o); } }
  @keyframes wsp-spin { from { transform: translate(-50%, -50%) rotate(var(--a)) translateX(var(--r)); } to { transform: translate(-50%, -50%) rotate(calc(var(--a) + 360deg)) translateX(var(--r)); } }
  @keyframes wsp-unspin { from { transform: rotate(calc(-1 * var(--a))); } to { transform: rotate(calc(-1 * var(--a) - 360deg)); } }
  .wsp-veil { position: absolute; inset: 0; background: radial-gradient(closest-side, rgba(11,11,11,.92) 35%, rgba(11,11,11,0) 100%); pointer-events: none; }
  .wsp-copy { position: relative; text-align: center; padding: 0 24px; opacity: 0; transform: translateY(12px); animation: wsp-up .8s ${EASE} .25s forwards; }
  @keyframes wsp-up { to { opacity: 1; transform: none; } }
  .wsp-label { font: 500 12px/1 'JetBrains Mono', ui-monospace, monospace; letter-spacing: .14em; text-transform: uppercase; color: rgb(30, 200, 150); }
  .wsp-title { margin: 18px 0 14px; font-weight: 800; font-size: clamp(52px, 8.4vw, 112px); line-height: .95; letter-spacing: -.035em; }
  .wsp-title .w { display: inline-block; color: rgb(30, 200, 150); }
  .wsp-title .rap { display: inline-block; }
  .wsp.pun .w { animation: wsp-w 3.6s ${EASE} 1.4s infinite; }
  @keyframes wsp-w { 0%, 12% { transform: none; opacity: 1; max-width: 1em; } 22%, 62% { transform: translateY(-.5em) rotate(-8deg); opacity: 0; max-width: 0; }
    74%, 100% { transform: none; opacity: 1; max-width: 1em; } }
  .wsp-title .w { overflow: visible; max-width: 1em; vertical-align: bottom; }
  .wsp-sub { margin: 0 auto; max-width: 30em; font-size: clamp(15px, 1.6vw, 19px); line-height: 1.45; color: rgba(255,255,255,.7); }
  .wsp-acts { display: flex; gap: 10px; justify-content: center; margin-top: 30px; flex-wrap: wrap; }
  .wsp-btn { display: inline-flex; align-items: center; gap: 8px; height: 46px; padding: 0 22px; border-radius: 99px; font: 600 15px/1 'DM Sans', system-ui, sans-serif;
    cursor: pointer; border: 1px solid rgba(255,255,255,.22); background: transparent; color: #fff; transition: background .2s ease, transform .2s ${EASE}; }
  .wsp-btn:hover { background: rgba(255,255,255,.08); }
  .wsp-btn.go { background: rgb(30, 200, 150); border-color: transparent; color: #0b0b0b; }
  .wsp-btn.go:hover { background: rgb(50, 220, 170); transform: translateY(-1px); }
  .wsp-btn:focus-visible { outline: 2px solid rgb(30, 200, 150); outline-offset: 3px; }
  .wsp-btn svg { width: 16px; height: 16px; }
  .wsp.lift { transform: translateY(-100%); }
  .wsp.open .wsp-b { transform: translate(-50%, -50%) scale(.2) !important; opacity: 0 !important; animation: none; }
  .wsp.open .wsp-copy { opacity: 0; transform: scale(.96); transition: opacity .4s ease, transform .6s ${EASE}; animation: none; }
  .wsp.still, .wsp.still * { animation: none !important; } .wsp.still .wsp-copy { opacity: 1; transform: none; } .wsp.still .wsp-b { opacity: var(--o); transform: translate(-50%, -50%) rotate(var(--a)) translateX(var(--r)); }
  .wsp.still.lift, .wsp.still.open { transform: none; opacity: 0; }`;

  var n = APPS.length, R = Math.min(innerWidth, innerHeight) * (innerWidth < 600 ? .5 : .42);
  var bubbles = APPS.map(function (k, i) {
    var size = Math.round((innerWidth < 600 ? 54 : 84) + (i % 3) * (innerWidth < 600 ? 10 : 18));
    var r = Math.round(R * (i % 2 ? 1.08 : .86)), a = Math.round(i * 360 / n), d = (i % 2 ? 70 : 90) + 's', o = (i % 3 ? .55 : .85);
    return '<div class="wsp-b" style="width:' + size + 'px;height:' + size + 'px;--r:' + r + 'px;--a:' + a + 'deg;--d:' + d + ';--o:' + o + ';animation-delay:' + (i * 60) + 'ms, 0s">'
      + '<img src="' + SHOTS + k + '-v.jpg" alt="" loading="eager"></div>';
  }).join('');
  var gift = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>';

  var el = document.createElement('div');
  el.className = 'wsp' + (still ? ' still' : ' pun');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'wsp-t');
  el.innerHTML = '<div class="wsp-orbit">' + bubbles + '</div><div class="wsp-veil"></div>'
    + '<div class="wsp-copy"><div class="wsp-label">bdharva · 2026</div>'
    + '<h1 class="wsp-title" id="wsp-t" aria-label="AI Psychosis Wrapped">AI Psychosis<br><span class="w">W</span><span class="rap">rapped</span></h1>'
    + '<p class="wsp-sub">A year of coding with AI agents, set to one song, sung four ways.</p>'
    + '<div class="wsp-acts"><button class="wsp-btn go" type="button">' + gift + 'Open it</button><button class="wsp-btn skip" type="button">Not now</button></div></div>';
  var style = document.createElement('style'); style.textContent = css;
  document.head.appendChild(style);
  var mount = function () {
    document.body.appendChild(el); document.documentElement.style.overflow = 'hidden';
    el.querySelector('.go').focus({ preventScroll: true });
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  var done = false;
  function close(go) {
    if (done) return; done = true;
    try { localStorage.setItem(KEY, go ? 'opened' : 'dismissed'); } catch (e) {}
    el.classList.add(go ? 'open' : 'lift');
    setTimeout(function () {
      if (go) { location.href = HREF; return; }
      el.remove(); style.remove(); document.documentElement.style.overflow = '';
    }, still ? 450 : go ? 650 : 900);
  }
  el.querySelector('.go').addEventListener('click', function () { close(true); });
  el.querySelector('.skip').addEventListener('click', function () { close(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(false); });
})();
