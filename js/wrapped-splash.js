/* The 2026 Wrapped splash on the home page: the page arrives gift-wrapped in green paper with a
   ribbon, a bow and a tag. Opening the tag tears the paper away into /wrapped/2026/; "Not now"
   tears it away onto the home page. Either way it is never shown to that visitor again, and it
   stops for everyone after the season (UNTIL). Drawn by script over the page, so crawlers and
   no-JS visitors see the plain home page. */
(function () {
  var KEY = 'wrappedSplash2026', UNTIL = '2027-02-01', HREF = '/wrapped/2026/';
  try {
    if (localStorage.getItem(KEY) || new Date() >= new Date(UNTIL + 'T00:00:00')) return;
    if (/[?&]nosplash\b/.test(location.search)) return;
  } catch (e) { return; }
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = `
  .wsp { position: fixed; inset: 0; z-index: 9999; overflow: hidden; font-family: 'DM Sans', system-ui, sans-serif; }
  .wsp-half { position: absolute; top: -2vh; bottom: -2vh; width: 52%; background-color: #0e6b45;
    background-image:
      radial-gradient(circle at 25% 25%, rgba(255,255,255,.10) 0 9%, transparent 10%),
      radial-gradient(circle at 75% 75%, rgba(255,255,255,.07) 0 6%, transparent 7%),
      repeating-linear-gradient(45deg, rgba(0,0,0,.07) 0 14px, transparent 14px 28px),
      linear-gradient(160deg, #13834f, #0b5a3a);
    background-size: 64px 64px, 64px 64px, auto, 100% 100%; background-attachment: fixed;
    transition: transform .9s cubic-bezier(.6,0,.3,1), opacity .9s; box-shadow: 0 0 60px rgba(0,0,0,.45); }
  .wsp-l { left: 0; clip-path: polygon(0 0, 100% 0, 96% 6%, 100% 12%, 95% 19%, 99% 26%, 94% 33%, 100% 41%, 95% 48%, 99% 56%, 94% 63%, 100% 71%, 95% 78%, 99% 86%, 95% 93%, 100% 100%, 0 100%); }
  .wsp-r { right: 0; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 5% 93%, 1% 86%, 5% 78%, 0 71%, 6% 63%, 1% 56%, 5% 48%, 0 41%, 6% 33%, 1% 26%, 5% 19%, 0 12%, 4% 6%); }
  .wsp-band { position: absolute; background: linear-gradient(90deg, #e9c46a, #f4dc9a 45%, #d8ac43); box-shadow: 0 2px 10px rgba(0,0,0,.3); transition: transform .5s ease-in, opacity .5s; }
  .wsp-v { left: calc(50% - 26px); width: 52px; top: 0; bottom: 0; background: linear-gradient(90deg, #d8ac43, #f4dc9a 50%, #d8ac43); }
  .wsp-h { top: calc(38% - 26px); height: 52px; left: 0; right: 0; background: linear-gradient(180deg, #d8ac43, #f4dc9a 50%, #d8ac43); }
  .wsp-bow { position: absolute; left: 50%; top: 38%; width: 190px; height: 120px; transform: translate(-50%, -50%); transition: transform .5s ease-in, opacity .4s; filter: drop-shadow(0 6px 10px rgba(0,0,0,.35)); }
  .wsp-tag { position: absolute; left: calc(50% + 30px); top: calc(38% + 34px); transform-origin: 18px 0; transform: rotate(-8deg);
    animation: wsp-sway 3.2s ease-in-out infinite; transition: transform .5s ease-in, opacity .4s; }
  .wsp-tag::before { content: ''; position: absolute; left: 17px; top: -34px; width: 2px; height: 40px; background: #f4dc9a; }
  .wsp-card { position: relative; display: block; text-align: left; width: min(300px, 72vw); padding: 22px 22px 20px 44px; border: 0; cursor: pointer;
    background: #fbf6e9; color: #14261d; border-radius: 6px 14px 14px 6px; box-shadow: 0 14px 34px rgba(0,0,0,.4);
    clip-path: polygon(14% 0, 100% 0, 100% 100%, 14% 100%, 0 50%); padding-left: 54px; }
  .wsp-card::after { content: ''; position: absolute; left: 14px; top: calc(50% - 6px); width: 12px; height: 12px; border-radius: 50%; background: #0e6b45; box-shadow: inset 0 0 0 3px #f4dc9a; }
  .wsp-to { font: 500 12px/1 'JetBrains Mono', ui-monospace, monospace; letter-spacing: .08em; text-transform: uppercase; color: #5b6b62; }
  .wsp-title { display: block; margin: 10px 0 2px; font-weight: 800; font-size: 26px; line-height: 1.05; letter-spacing: -.02em; }
  .wsp-pun { display: block; font-size: 15px; color: #0e6b45; font-weight: 600; }
  .wsp-go { display: inline-flex; gap: 6px; align-items: center; margin-top: 14px; font-weight: 700; font-size: 15px; }
  .wsp-card:hover .wsp-go, .wsp-card:focus-visible .wsp-go { text-decoration: underline; }
  .wsp-card:focus-visible { outline: 3px solid #f4dc9a; outline-offset: 4px; }
  .wsp-skip { position: absolute; left: 50%; bottom: max(28px, env(safe-area-inset-bottom)); transform: translateX(-50%); background: rgba(0,0,0,.28); color: #fff;
    border: 1px solid rgba(255,255,255,.35); border-radius: 99px; padding: 9px 18px; font: 600 14px/1 'DM Sans', system-ui, sans-serif; cursor: pointer; transition: opacity .3s; }
  .wsp-skip:hover { background: rgba(0,0,0,.4); }
  @keyframes wsp-sway { 0%, 100% { transform: rotate(-8deg); } 50% { transform: rotate(-3deg); } }
  .wsp.open .wsp-band, .wsp.open .wsp-bow, .wsp.open .wsp-tag, .wsp.open .wsp-skip { opacity: 0; }
  .wsp.open .wsp-v { transform: translateY(-110%); } .wsp.open .wsp-h { transform: translateX(110%); }
  .wsp.open .wsp-bow { transform: translate(-50%, -160%) rotate(-20deg); } .wsp.open .wsp-tag { transform: translateY(120%) rotate(25deg); animation: none; }
  .wsp.open .wsp-l { transform: translateX(-105%) rotate(-4deg); transition-delay: .25s; } .wsp.open .wsp-r { transform: translateX(105%) rotate(4deg); transition-delay: .25s; }
  .wsp.still * { transition: none !important; animation: none !important; } .wsp.still { transition: opacity .4s; } .wsp.still.open { opacity: 0; }
  @media (max-width: 600px) { .wsp-tag { left: 50%; transform-origin: 50% 0; margin-left: -140px; } .wsp-tag::before { left: 50%; } .wsp-title { font-size: 23px; } .wsp-bow { width: 150px; height: 96px; } }`;

  var bow = '<svg class="wsp-bow" viewBox="0 0 190 120" aria-hidden="true"><defs><linearGradient id="wspg" x1="0" x2="1"><stop offset="0" stop-color="#d8ac43"/><stop offset=".5" stop-color="#f6e0a4"/><stop offset="1" stop-color="#c99a35"/></linearGradient></defs>'
    + '<path d="M95 60 C60 10 10 15 18 52 C24 82 70 74 95 60Z" fill="url(#wspg)"/><path d="M95 60 C130 10 180 15 172 52 C166 82 120 74 95 60Z" fill="url(#wspg)"/>'
    + '<path d="M90 64 L62 116 L78 110 L86 120 L96 66Z" fill="#d8ac43"/><path d="M100 64 L128 116 L112 110 L104 120 L94 66Z" fill="#c99a35"/>'
    + '<path d="M40 40 C55 45 75 55 92 60" stroke="#b8872a" stroke-width="2" fill="none" opacity=".5"/><path d="M150 40 C135 45 115 55 98 60" stroke="#b8872a" stroke-width="2" fill="none" opacity=".5"/>'
    + '<ellipse cx="95" cy="60" rx="17" ry="15" fill="#e7bf5e"/></svg>';

  var el = document.createElement('div');
  el.className = 'wsp' + (still ? ' still' : '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'AI Psychosis Wrapped 2026');
  el.innerHTML = '<div class="wsp-half wsp-l"></div><div class="wsp-half wsp-r"></div><div class="wsp-band wsp-v"></div><div class="wsp-band wsp-h"></div>' + bow
    + '<div class="wsp-tag"><button class="wsp-card" type="button"><span class="wsp-to">To: you · From: Ben</span>'
    + '<span class="wsp-title">AI Psychosis Wrapped 2026</span><span class="wsp-pun">…and rapped. And sung, four ways.</span>'
    + '<span class="wsp-go">Open it <span aria-hidden="true">→</span></span></button></div>'
    + '<button class="wsp-skip" type="button">Not now</button>';
  var style = document.createElement('style'); style.textContent = css;
  document.head.appendChild(style);
  var mount = function () {
    document.body.appendChild(el); document.documentElement.style.overflow = 'hidden';
    el.querySelector('.wsp-card').focus({ preventScroll: true });
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  var done = false;
  function unwrap(go) {
    if (done) return; done = true;
    try { localStorage.setItem(KEY, go ? 'opened' : 'dismissed'); } catch (e) {}
    el.classList.add('open');
    setTimeout(function () {
      if (go) { location.href = HREF; return; }
      el.remove(); style.remove(); document.documentElement.style.overflow = '';
    }, still ? 420 : 1250);
  }
  el.querySelector('.wsp-card').addEventListener('click', function () { unwrap(true); });
  el.querySelector('.wsp-skip').addEventListener('click', function () { unwrap(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') unwrap(false); });
})();
