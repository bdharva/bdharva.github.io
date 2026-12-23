// The story: one function per card. Each returns {id, title, bg, ink, acc, copy, visual, foot, gallery?, chart?, solo?}.
// Projects with ok:false in projects.json are never named here (counts only).

const LIGHT_ACC = { '#1ec896': '#0a7f5c', '#ffd23f': '#8a6400', '#ff5a5a': '#c42121', '#ffb347': '#a65a00', '#c9b8ff': '#5b3df5', '#7fa8ff': '#2f62d6', '#5ef2b0': '#0a7f5c' };
const rank = (rows, { max, acc } = {}) => `<ul class="rank">${rows.map(([t, v, sub], i) => `<li><span class="n">${i + 1}</span><span class="t">${t}${sub ? `<small>${sub}</small>` : ''}</span><span class="v">${v}</span>${max ? `<div class="bar"><i style="--w:${Math.max(1, 100 * parseFloat(String(v).replace(/[^\d.]/g, '')) / max)}%"></i></div>` : ''}</li>`).join('')}</ul>`;
const rankN = (rows, max) => `<ul class="rank">${rows.map(([t, n, label, sub], i) => `<li><span class="n">${i + 1}</span><span class="t">${t}${sub ? `<small>${sub}</small>` : ''}</span><span class="v">${label ?? fmt(n)}</span><div class="bar"><i style="--w:${Math.max(.8, 100 * n / max)}%"></i></div></li>`).join('')}</ul>`;
const R = (i, html, cls = '') => `<div class="rise ${cls}" style="--i:${i}">${html}</div>`;
const showName = k => named(k) ? esc(pname(k)) : '<span style="opacity:.6">Unnamed project</span>';

function deck(D) {
  CAT = D.catalog || {};
  const T = D.totals, Y = D.meta.year, A = T.all_labs || { prompts: T.prompts, cost: T.cost };
  const machines = Object.keys(D.meta.machines);
  const rows = Object.fromEntries((D.projects || []).map(r => [r.key, r]));
  const out = [];

  // ---------------------------------------------------------------- cover
  // the way in (a getting-started state: it hides once anything plays): pick a style to play it with its song,
  // let chance pick, or step through by hand. Beside the title on desktop, under it on a phone.
  const picks = typeof SONGS !== 'undefined' && SONGS?.songs?.length > 1 && !EXPORT;
  out.push({ id: 'cover', title: `${Y} ${TITLE} Wrapped`, bg: '#0b0b0b', ink: '#fff', acc: '#1ec896',
    copy: R(0, `<div class="label acc">Claude Code · Codex · Antigravity</div>`)
      + R(1, `<div class="hero xl mt12">${Y}</div>`)
      + R(2, `<div class="h1 acc">${TITLE ? `${esc(TITLE)}<br>` : ''}<span class="sr">Wrapped.</span><span class="pun" aria-hidden="true"><span class="pw"><i>W</i></span><span class="pr"><i class="lo">r</i><i class="up">R</i></span>apped.</span></div>`)
      + R(3, `<div class="body mt24" style="opacity:.82">Every prompt, token, and commit, Jan 1 through ${date(D.meta.through)}${D.meta.final ? '' : ' (and counting)'}.</div>`),
    visual: picks ? R(4, `<div class="picks"><div class="label picks-h">Pick a soundtrack</div><div class="picks-row">${SONGS.songs.map(s => `<button type="button" class="pick" data-start-song="${esc(s.key)}" aria-pressed="${s.key === SONG?.key}"><span class="pick-i">${icon('play')}</span>${esc(s.name)}</button>`).join('')}<button type="button" class="pick pick-shuffle" data-start-song="*" title="Play a random style"><span class="pick-i">${icon('shuffle')}</span>Surprise me</button></div><div class="small picks-or">Or step through at your own pace: tap, swipe, or use the arrow keys.</div></div>`) : '',
    foot: '' });

  // ---------------------------------------------------------------- the rewind
  const RW = D.rewind;
  if (RW) {
    const before = RW.years.filter(([y]) => y < Y - 1), quietAvg = before.reduce((a, b) => a + b[1], 0) / before.length;
    const zero = before.filter(([, v]) => v === 0).length;
    const M = Object.fromEntries(RW.months.map(m => [m.m, m]));
    const mm = k => M[`${Y - 1}-${k}`] || { commits: 0, cursor: 0, repos: [] };
    const robots = mm('08').commits + mm('09').commits, pnpDec = (mm('12').repos.find(r => r[0] === 'pnp') || [0, 0, 0])[2];
    const steps = [
      [`${before[0][0]}–${before[before.length - 1][0]}`, `Side projects, ${Math.round(quietAvg)} commits a year.`],
      [`Aug–Sep ${Y - 1}`, 'Copy-pasting robotics snippets in and out of ChatGPT when stuck.'],
      [`Oct ${Y - 1}`, 'Still reading every line in Cursor.'],
      [`Nov ${Y - 1}`, 'First build you didn’t review line by line: Powers & Proxies.'],
      [`Dec ${Y - 1}`, `Pivot to Claude Code. ${pnpDec || mm('12').commits} commits in a month.`],
      [`${Y}`, 'Parabolic.', true],
    ];
    out.push({ id: 'rewind', title: 'Before the year', bg: '#10141c', ink: '#e8eef7', acc: '#ffd23f', chart: true,
      copy: R(0, `<div class="label acc">Rewind a little</div>`)
        + R(1, `<div class="h1 mt12">A long quiet.<br>Then a wall.</div>`)
        + R(3, `<ol class="tl mt32">${steps.map(([when, line, hit]) => `<li${hit ? ' class="hit"' : ''}><span class="when">${when}</span><b>${esc(line)}</b></li>`).join('')}</ol>`),
      visual: R(4, `<div class="label" style="margin-bottom:10px">Your commits, per year</div>${yearBars(RW.years)}`) });
  }

  // ---------------------------------------------------------------- prompts
  const perDay = A.prompts / T.days, novels = T.typed_words / 90000;
  out.push({ id: 'prompts', title: 'Prompts', bg: '#1ec896', ink: '#03241a',
    copy: R(0, `<div class="label">This year you sent</div>`)
      + R(1, `<div class="hero mt16">${count(A.prompts)}</div>`)
      + R(2, `<div class="h1">prompts.</div>`)
      + R(3, `<div class="body mt24">An average of <b>${perDay.toFixed(0)} per day</b>.</div>`),
    visual: R(4, `<div class="stats three">
        <div class="stat"><b>${fmtK(T.typed_words)}</b><span>words typed · ${novels.toFixed(1)} novels</span></div>
        <div class="stat"><b>${fmt(T.questions)}</b><span>questions asked</span></div>
        <div class="stat"><b>${fmt(T.sessions)}</b><span>sessions</span></div></div>`)
      + (D.chattiest_session ? R(5, `<div class="label mt32">Your longest conversation</div><div class="body mt12"><b>${fmt(D.chattiest_session.prompts)} prompts</b>, ${date(D.chattiest_session.start)} → ${date(D.chattiest_session.end)}, in ${esc(pname(D.chattiest_session.project))}.</div>`) : ''),
  });

  // ---------------------------------------------------------------- days
  out.push({ id: 'days', title: 'Days', bg: '#5b3df5', ink: '#fff', acc: '#ffd23f', chart: true,
    copy: R(0, `<div class="label">You showed up on</div>`) + R(1, `<div class="hero mt16">${count(T.active_days)}</div>`) + R(2, `<div class="h1">of ${T.days} days.</div>`)
      + R(3, `<div class="body mt24">Longest streak: <b>${T.streak.days} days</b>. Biggest day: <b>${date(D.biggest_day.date, { month: 'long', day: 'numeric' })}</b>, ${fmt(D.biggest_day.prompts)} prompts.</div>`)
      + (D.persona ? R(4, `<div class="h2 acc mt24">${esc(D.persona.title)}.</div><div class="body mt8">${esc(D.persona.line)} Peak hour: <b>${hourLabel(D.peak_hour)}</b>.</div>`) : ''),
    visual: R(5, `<div class="label" style="margin-bottom:8px">Prompts per day</div>${calendar(D.daily, 'p', Y)}${calLegend()}`) });

  // ---------------------------------------------------------------- how you got here
  const O = D.origin;
  if (O && O.months) {
    const last = O.months[O.months.length - 1], lastTot = SURFACES.reduce((a, s) => a + surfVal(s, last), 0);
    out.push({ id: 'origin', title: 'How you got here', bg: '#111111', ink: '#f2f2f2', acc: '#1ec896', chart: true,
      copy: R(0, `<div class="label acc">How you got here</div>`)
        + R(1, `<div class="h1 mt12">Three big jumps.</div>`)
        + R(3, `<ol class="jumps mt24">
            <li><b>Local → remote.</b> A dead-screen MacBook in the garage became your dev machine.</li>
            <li><b>Desk → phone.</b> <b>${fmt(O.months.reduce((a, m) => a + (m['ct-phone'] || 0), 0))}</b> prompts over Termius: at the gym, at the gate, and in bed.</li>
            <li><b>One lab → any lab.</b> Switchboard, <b>${Math.round(100 * (last.switchboard || 0) / lastTot)}%</b> of ${monthName(last.m, false)}.</li></ol>`),
      visual: R(4, `${legend(SURFACES)}<div class="mt12">${originChart(O.months)}</div>`),
      foot: '✓ Marked safe from the OpenClaw outbreak.' });
  }

  // ---------------------------------------------------------------- on repeat: the prompts
  // The most-played prompts, plus a light pull from the tough-love numbers: two matched rows,
  // what you said when it broke and when it worked, each with the one line the song sings back
  // (the walnut, and the big dog). Quotes are picked by tag from the data at build time.
  const rep = (D.repeats || []).slice(0, 8), SL = D.salty;
  if (rep.length) {
    // the actual top three each way ("keep going" is already on the left, as a whole prompt)
    const onLeft = new Set(rep.map(([w]) => w.toLowerCase()));
    const top3 = list => list.filter(([w]) => !onLeft.has(w.toLowerCase())).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const broke = SL ? top3([...(SL.reprimands || []), ...(SL.epithets || [])]) : [];
    const worked = SL ? top3([...SL.hype, ...(SL.praise || [])]) : [];
    const qBroke = SL && SL.quotes.find(x => x.tag === 'idiot'), qWorked = SL && (SL.hype_quotes || []).find(x => /grip it and rip it big dog/i.test(x.text));
    const mini = (label, list, x) => `<div class="minirow"><span class="label">${label}</span><div class="chips">${list.map(([w, n]) => `<span class="chip">${esc(bleep(w))}<small>×${n}</small></span>`).join('')}</div>${x ? `<div class="quote" style="--qpx:17px">“${bleep(esc(x.text))}”<div class="foot">${date(x.date)}${x.project ? ' · ' + showName(x.project) : ''}</div></div>` : ''}</div>`;
    out.push({ id: 'repeat', title: 'On repeat', bg: '#ffd23f', ink: '#1c1500',
      copy: R(0, `<div class="label">Your most-played prompts</div>`) + R(1, `<div class="h1 mt12">On repeat.</div>`)
        + R(3, `<div class="chips mt24">${rep.map(([t, n]) => `<span class="chip">${esc(bleep(t))}<small>×${n}</small></span>`).join('')}</div>`),
      visual: broke.length && worked.length ? R(4, `${mini('When it broke', broke, qBroke)}${mini('When it worked', worked, qWorked)}`
) : '' });
  }

  // ---------------------------------------------------------------- the project lens
  // Apps published on bdharva.com are bundled into it (the build does this), and listed under it.
  const PL = D.project_lens;
  if (PL && PL.top && PL.top.length) {
    const share = n => Math.round(100 * n / A.prompts);
    // prompts across every lab, as on the other cards (the build's lens counts Claude only)
    const all = k => rows[k] ? rows[k].prompts : 0;
    const top = PL.top.map(r => ({ ...r, prompts: Math.max(r.prompts, all(r.key) + r.parts.reduce((a, k) => a + all(k), 0)) })).sort((a, b) => b.prompts - a.prompts);
    const shown = top.slice(0, 5), rest = PL.projects - shown.length;
    const rowsP = shown.map(r => [showName(r.key), r.prompts, `${share(r.prompts)}%`, r.parts.length ? `+ ${r.parts.length} hosted apps` : ''])
      .concat(PL.adhoc_prompts ? [['No project', PL.adhoc_prompts, `${share(PL.adhoc_prompts)}%`, 'Ad hoc CLI sessions']] : [])
      .sort((a, b) => b[1] - a[1]);
    const more = rest > 0 ? `<li class="more"><span class="n"></span><span class="t">And ${rest} more…</span></li>` : '';
    out.push({ id: 'projects', title: 'Your projects', bg: '#dfe9ff', ink: '#0a1a3a', acc: '#2f62d6',
      copy: R(0, `<div class="label">Spread across</div>`) + R(1, `<div class="hero mt16">${count(PL.projects)}</div>`) + R(2, `<div class="h1">projects.</div>`)
        + R(3, `<div class="body mt24"><b>${showName(top[0].key)}</b> took <b>${share(top[0].prompts)}%</b> of your prompts. The next ${shown.length - 1} on the list shared ${share(shown.slice(1).reduce((a, r) => a + r.prompts, 0))}%.</div>`),
      visual: R(5, `<div class="label" style="margin-bottom:12px">Share of your prompts</div>${rankN(rowsP, top[0].prompts).replace(/<\/ul>$/, more + '</ul>')}`) });
  }

  // ---------------------------------------------------------------- Tulpa: from paper to app
  const tp = rows.panels, tps = D.top_projects.find(p => p.name === 'panels');
  if (tp && proj('panels').sketch) {
    out.push({ id: 'tulpa', title: 'Tulpa', bg: '#111', ink: '#fff', acc: '#1ec896', chart: true,
      copy: R(0, `<div class="label acc">Your marathon</div>`) + R(1, `<div class="h1 mt12">It started on a whiteboard.</div>`)
        + R(2, `<div class="body mt16">The first sketch was on ${date(tp.first)}. Now it’s your notes, reminders, and voice memos, and most of your AI use.</div>`)
        + R(3, `<div class="stats mt24">
          <div class="stat"><b class="acc">${fmt(tp.prompts)}</b><span>prompts</span></div>
          <div class="stat"><b class="acc">${fmt(tp.commits)}</b><span>commits</span></div></div>`),
      visual: R(5, `<div class="shot"><div class="chrome"><i></i><i></i><i></i><span>January · a whiteboard</span></div><img src="/assets/wrapped/2026/shots/${proj('panels').sketch}.jpg" alt="Tulpa's first sketch" style="object-position:center"></div>`) });
  }

  // ---------------------------------------------------------------- fall launches
  const L = D.launch, CD = D.commit_day, nFlings = (D.projects || []).filter(r => r.shape === 'fling').length;
  if (L && L.projects && L.projects.length >= 3) {
    const shown = L.projects.filter(p => p.ok), hidden = L.projects.length - shown.length;
    const days = Math.round((new Date(L.end) - new Date(L.start)) / 864e5) + 1;
    const max = Math.max(...L.projects.map(p => p.commits));
    out.push({ id: 'launches', title: 'Fall launches', bg: '#ff5a3c', ink: '#1f0702',
      copy: R(0, `<div class="label">${date(L.start, { month: 'long' })} fever</div>`)
        + R(1, `<div class="h1 mt12">${L.projects.length} new projects in ${days} days.</div>`)
        + R(2, `<div class="body mt16">${CD ? `<b>${fmt(CD.commits)} commits</b> on ${date(CD.date, { month: 'long', day: 'numeric' })} alone.` : ''}</div>`)
        + (nFlings ? R(3, `<div class="body mt16">Plus <b>${nFlings} flings</b> across the year: a week or two, then done.</div>`) : ''),
      visual: R(4, `<div class="label" style="margin-bottom:12px">Born that week · commits since</div>${rankN(shown.map(p => [esc(p.name), p.commits, null, date(p.first)]), max)}${hidden ? `<div class="small mt12">Plus ${hidden} more you’re keeping to yourself.</div>` : ''}`) });
  }

  // ---------------------------------------------------------------- galleries (auto-stepping)
  const GAL = [
    { id: 'shipped', status: ['live'], bg: '#0f2a1f', ink: '#fff', acc: '#1ec896', label: 'Out in the wild', h1: 'Shipped to the world.',
      body: n => `${n} things you made that anyone can use right now.`, keys: ['pnp', 'map-room', 'cfb-analysis', 'bracket-buddy', 'bar-crawler', 'personal-website'] },
    { id: 'built', bg: '#15131f', ink: '#fff', acc: '#c9b8ff', label: 'Built for yourself', h1: 'An audience of one.',
      keys: ['jobsite-cnc', 'hawkeye', 'lerobot-work-cell', 'topo-match', 'playbook-os', 'build-burndown'] },
  ];
  const meta = k => { const r = rows[k] || {}; return r.prompts >= 5 ? `${fmt(r.prompts)} prompts${r.commits ? ` · ${fmt(r.commits)} commits` : ''}` : r.commits ? `${fmt(r.commits)} commits` : ''; };
  GAL.forEach(g => {
    const fr = SONG?.cards[g.id]?.frames;  // the song map can reorder a gallery to follow the lyrics
    const keys = (fr ? [...fr, ...g.keys.filter(k => !fr.includes(k))] : g.keys).filter(k => CAT[k] && named(k) && media(k));
    if (!keys.length) return;
    out.push({ id: g.id, title: g.label, bg: g.bg, ink: g.ink, acc: g.acc, gallery: keys,
      copy: R(0, `<div class="label acc">${esc(g.label)}${keys.length > 1 ? ` · ${keys.length}` : ''}</div>`)
        + R(1, `<div class="gcopy mt16">${keys.map((k, i) => { const p = proj(k); return `<div class="gc ${i ? '' : 'on'}"><div class="h1">${esc(p.name)}</div><div class="small mt8" style="opacity:.7">${esc(meta(k))}</div><div class="body mt16" style="max-width:none">${esc(p.line || p.desc || '')}</div>${p.url && p.status !== 'private' ? `<a class="mt8" style="display:inline-block" href="https://${esc(p.url)}" target="_blank" rel="noopener">${esc(p.url)} ↗</a>` : ''}</div>`; }).join('')}</div>`) + (g.note ? R(2, `<div class="small mt24">${esc(g.note)}</div>`) : ''),
      visual: R(4, `<div class="gallery" data-gallery><div class="frames">${keys.map((k, i) => `<div class="frame ${i ? '' : 'on'}">${shot(k)}</div>`).join('')}</div>
        ${keys.length > 1 ? '' : '<!--'}<div class="thumbs">${keys.map((k, i) => `<button class="${i ? '' : 'on'} ${proj(k).blur ? 'blur' : ''}" data-step="${i}" aria-label="${esc(pname(k))}">${proj(k).shot || proj(k).video ? `<img src="/assets/wrapped/2026/shots/${proj(k).shot || proj(k).video}.jpg" alt="">` : `<div class="art">${ART[proj(k).art] ? ART[proj(k).art]() : ''}</div>`}</button>`).join('')}</div>${keys.length > 1 ? '' : '-->'}</div>`),
      foot: '' });
  });

  // ---------------------------------------------------------------- the writer's room
  const W = D.writers_room;
  if (W && W.prompts) {
    const Yw = W.yours || {}, book = Yw.book, posts = Yw.posts, total = (book ? book.words : 0) + (posts ? posts.words : 0);
    // Two matched columns, what you wrote and what Claude did around it, then one closing ratio.
    const perWord = total && W.tokens ? Math.round(W.tokens / total) : 0;
    const col = (cls, label, items) => `<div class="ledger-col ${cls}"><div class="label">${label}</div>${items.map(([n, cap]) => `<div class="stat"><b>${n}</b><span>${cap}</span></div>`).join('')}</div>`;
    const you = [book && [count(book.words), `words in ${esc(pname('anti-playbook'))}`], posts && [count(posts.words), `words across ${posts.files} posts`]].filter(Boolean);
    const cl = [[W.tokens ? fmtK(W.tokens) : fmt(W.prompts), W.tokens ? 'tokens of production' : 'prompts of production'], ['0', 'words written']];
    out.push({ id: 'writers-room', title: 'The writer’s room', bg: '#f4ede0', ink: '#1a1712', acc: '#b8001f',
      copy: R(0, `<div class="label">The writer’s room</div>`)
        + (total ? R(1, `<div class="hero sm mt12">${count(total)}</div><div class="h1">words. All&nbsp;yours.</div>`) : R(1, `<div class="h1 mt12">Words Claude wrote for you: 0.</div>`))
        + R(2, `<div class="body mt16">Across ${fmt(W.prompts)} prompts, Claude was the production team: organizing, reviewing, auditing, and tracking. You kept the words, the thoughts, and the ideas.</div>`),
      visual: total ? `<div class="ledger">${R(3, col('you', 'You wrote', you))}${R(4, col('claude', 'Claude ran', cl))}</div>`
          + (perWord ? R(5, `<div class="ledger-foot"><b>${fmt(perWord)}</b> tokens of help for every word you wrote.</div>`) : '')
        : R(4, `<div class="big0 acc">0</div>`) });
  }

  // ---------------------------------------------------------------- spend, and who did the work
  // Lab split is by tokens over the last four months: prompts undercount a long agentic run (one Codex
  // prompt can drive a whole refactor), and it was all Claude until the fall.
  const labs = D.labs || [], otherLabs = labs.filter(l => l.key !== 'claude' && (l.prompts || l.cost));
  {
    const win = D.monthly.slice(-4), M = labSeries('tok', { split: false });
    const K = { Claude: 'claude', Codex: 'codex', Antigravity: 'agy' };
    const per = M.map(sr => {
      const key = K[sr.name];
      const prompts = win.reduce((a, r) => a + (key === 'claude' ? r.prompts : r[key + '_prompts'] || 0), 0);
      return { ...sr, key, tok: win.reduce((a, r) => a + (sr.get(r) || 0), 0), prompts };
    }).filter(x => x.tok > 0);
    const all = per.reduce((a, x) => a + x.tok, 0), cl = per.find(x => x.key === 'claude');
    const big = per.filter(x => x.key !== 'claude').sort((a, b) => b.tok - a.tok)[0];
    const promptShare = big ? big.prompts / per.reduce((a, x) => a + x.prompts, 0) : 0;
    const from = monthName(win[0].m, false), to = monthName(win[win.length - 1].m, false);
    out.push({ id: 'spend', title: 'Spend', bg: '#0b0b0b', ink: '#fff', acc: '#1ec896', chart: true,
      copy: R(0, `<div class="label acc">At API prices, your year cost about</div>`) + R(1, `<div class="hero mt16 acc">${count(A.cost, 'money')}</div>`)
        + (big ? R(2, `<div class="body mt16">Claude did all of the work until ${from}. Since then, ${per.filter(x => x.key !== 'claude').map(x => esc(x.name)).reduce((t, x, i, a) => i ? t + (i === a.length - 1 ? (a.length > 2 ? ', and ' : ' and ') : ', ') + x : x, '')} have taken <b>${100 - Math.round(100 * cl.tok / all)}%</b> of the tokens, in bursts. Most of that was one long ${esc(big.name)} refactor, run hard.</div>`) : ''),
      visual: R(3, `<div class="label" style="margin-bottom:10px">Tokens by month</div>${legend(per)}<div class="mt12">${stackBars(D.monthly, per, { f: fmtK, unit: ' tokens', band: otherLabs.length ? { from: D.monthly.length - win.length, label: `${from}–${to}` } : null, aria: 'Tokens by month and lab; the last four months are shaded' })}</div>`),
      foot: 'List prices, not what you paid. Tokens include cache reads.' });
  }

  // ---------------------------------------------------------------- salty chapter
  const S = D.salty;
  if (S) {
    const q = (x, size = 17) => `<div class="quote ${size >= 20 ? 'big' : ''}" style="--qpx:${size}px">“${bleep(esc(x.text))}”<div class="foot">${date(x.date)}${x.project ? ' · ' + showName(x.project) : ''}</div></div>`;
    const H = Object.fromEntries(S.hype), ratio = S.mean_prompts ? S.nice_prompts / S.mean_prompts : 0;
    const rally = [["let's go", "let's go"], ["let 'er rip", "let ’er rip"], ['big dog', 'big dog'], ['grip it and rip it', 'grip it & rip it']].filter(([k]) => H[k]);
    const chips = list => `<div class="chips mt12">${list.map(([w, n]) => `<span class="chip">${bleep(esc(w))}<small>×${n}</small></span>`).join('')}</div>`;
    const mean = [...(S.reprimands || []).filter(([w]) => ['No.', 'Stop.', 'still broken', 'again?!', 'come on'].includes(w)), ...S.epithets.filter(([w]) => ['walnut', 'dipshit', 'idiot'].includes(w)).map(([w, n]) => w === 'walnut' && D.caveman?.fucking_walnut ? ['fucking walnut', D.caveman.fucking_walnut] : [w, n])].sort((a, b) => b[1] - a[1]);
    const nice = [...S.hype.filter(([w]) => !/^keep going$/.test(w)).slice(0, 6), ...(S.praise || []).filter(([w]) => ['perfect', 'beautiful', 'love it'].includes(w))].sort((a, b) => b[1] - a[1]).slice(0, 8);
    // two matched halves: same label, headline, chips and quote, in the same order and sizes
    const half = (cls, label, head, list, quote) => `<div class="col ${cls}"><div class="label">${label}</div><div class="h2">${head}</div>${chips(list)}${quote ? q(quote, 19) : ''}</div>`;
    out.push({ id: 'tough-love', title: 'Tough love', bg: '#141414', ink: '#fff', acc: '#ff5a5a', solo: true,
      copy: R(0, `<div class="label acc">Tough love</div><div class="h1 mt12">Claude’s harshest critic. And biggest fan.</div>`)
        + `<div class="wrap2 mt32">${R(1, half('mean', 'The critic', `${count(S.swears)} swears`, mean.slice(0, 8), S.quotes[0]))}${R(2, half('nice', 'The fan', `${count(S.nice_prompts)} pep talks`, nice, (S.hype_quotes || []).find(x => !/grip it/i.test(x.text) && named(x.project)) || S.hype_quotes[0]))}</div>`
        + R(3, `<div class="small mt24">Nice-to-mean ratio: <b>${ratio.toFixed(1)} to 1</b>. Claude forgives you.</div>`) });
  }

  // ---------------------------------------------------------------- big words
  const B = D.bigwords;
  if (B) {
    const gradeLabel = g => g < 1 ? 'K' : `Grade ${Math.round(g)}`;
    out.push({ id: 'big-words', title: 'Big words', bg: '#dfe9ff', ink: '#0a1a3a',
      copy: R(0, `<div class="label">Big words</div>`) + R(1, `<div class="h1 mt12">Galaxy brain,<br>caveman syntax.</div>`)
        + R(2, `<div class="body mt24">You’ll drop these on Claude without blinking…</div><div class="chips mt12">${B.sat_fancy.slice(0, 6).map(([w]) => `<span class="chip">${esc(w)}</span>`).join('')}</div>`)
        + R(3, `<div class="body mt16">…in between ${fmt(((D.repeats || []).find(r => r[0] === 'go') || [0, 0])[1] + ((D.repeats || []).find(r => r[0] === 'keep going') || [0, 0])[1])} “go”s and “keep going”s.</div>`),
      visual: D.caveman ? R(4, `<div class="label">Meanwhile: ${fmt(D.caveman.typo_count)} fat-finger typos</div>
          <div class="chips mt12">${D.caveman.typos.slice(0, 8).map(([w, r, n]) => `<span class="chip"><s>${esc(r)}</s> ${esc(w)}<small>×${n}</small></span>`).join('')}</div>`)
        + R(5, `<ul class="caveman mt24">${D.caveman.prompts.slice(0, 6).map(t => `<li>${esc(t)}</li>`).join('')}</ul>`) : '' });
  }

  // ---------------------------------------------------------------- outro
  // One mark per column, each its own form but the same box: Then, commits piling up since the
  // pasting days; the year, every day you showed up; Now, Switchboard's share of the last month.
  // On wide screens the columns share rows, so the three captions and the three marks line up.
  const mTok = m => (m.tok || 0) + Object.keys(m).filter(k => k.endsWith('_tok') && k !== 'tok').reduce((u, k) => u + m[k], 0);
  const thenRows = [...(D.rewind?.months || []).filter(m => m.m < `${Y}`).map(m => [monthName(m.m, true), m.commits]), ...D.monthly.map(r => [monthName(r.m, true), r.commits || 0])];
  const lastO = D.origin?.months?.[D.origin.months.length - 1], lastTotO = lastO ? SURFACES.reduce((a, s) => a + surfVal(s, lastO), 0) : 0;
  const sbShare = lastTotO ? (lastO.switchboard || 0) / lastTotO : 0;
  out.push({ id: 'outro', title: 'That’s a wrap', bg: '#0b0b0b', ink: '#fff', acc: '#1ec896', solo: true,
    copy: `<div class="wrap3">
      ${R(1, `<div class="col"><div class="ctop"><div class="label acc">Then</div><div class="h2">Sixteen months ago, you were pasting code into a chat window.</div></div>
        <figure class="colmark"><figcaption class="small">Commits, piling up since ${esc(thenRows[0][0])}</figcaption>${climb(thenRows, { unit: 'commits', aria: 'Commits piling up month by month' })}</figure></div>`)}
      ${R(2, `<div class="col"><div class="ctop"><div class="label acc">${Y}</div><ul class="nums">
        <li><b>${fmt(A.prompts)}</b> prompts</li><li><b>${fmt(T.commits)}</b> commits</li>
        <li><b>${T.active_days}</b> days active</li><li><b>${fmtK(D.monthly.reduce((t, m) => t + mTok(m), 0))}</b> tokens</li></ul></div>
        <figure class="colmark"><figcaption class="small">Every day you showed up</figcaption>${dotYear(D.daily)}</figure></div>`)}
      ${R(3, `<div class="col"><div class="ctop"><div class="label acc">Now</div><div class="h2">Two tools you built run everything: Switchboard for what you ship, Tulpa for everything else.</div></div>
        ${sbShare ? `<figure class="colmark"><figcaption class="small">Switchboard’s share, ${date(lastO.m + '-01', { month: 'long' })}</figcaption>${partBar(sbShare, { aria: 'Switchboard share of prompts' })}</figure>` : ''}</div>`)}
    </div>`
      + R(4, `<div class="share-row" data-share><button class="btn" data-act="replay">${icon('replay')} Again</button><button class="btn" data-act="videos">${icon('play')} Music videos</button><a class="btn home" href="https://bdharva.com" target="_blank" rel="noopener">bdharva.com ↗</a></div>`) });

  // running order: who you are → how you work → what you made → what it cost → wrap
  // (the song map, when present, sets the order so the cards follow the lyrics)
  const ORDER = SONG?.order || ['cover', 'rewind', 'prompts', 'days', 'origin', 'repeat', 'projects', 'tulpa', 'launches', 'shipped', 'built',
    'writers-room', 'spend', 'outro'];
  const at = c => { const k = ORDER.indexOf(c.id); return k < 0 ? ORDER.length : k; };
  // one line per card for the tracklist: what it says, in a breath
  const LINES = {
    cover: () => 'Every prompt, token, and commit of the year',
    rewind: () => 'A long quiet, then a wall of commits',
    prompts: () => `${fmt(A.prompts)} prompts, and the longest conversation`,
    days: () => `${T.active_days} days, a ${T.streak.days}-day streak, mostly after dark`,
    origin: () => 'Garage MacBook, phone in hand, any lab',
    repeat: () => 'Merge it, go, keep going, and the walnut',
    projects: () => `${D.project_lens?.projects || ''} projects, half of it Tulpa`,
    tulpa: () => 'A whiteboard sketch that became everything else',
    launches: () => 'September fever: a week of new projects',
    shipped: () => 'Six things out the door and live',
    built: () => 'Six tools made just for you',
    'writers-room': () => 'Your words, Claude’s production team',
    spend: () => `About ${money(A.cost)} at list prices`,
    outro: () => 'Then, this year, and now',
  };
  out.forEach(c => { c.line = LINES[c.id]?.() || ''; });
  return out.filter(c => ORDER.includes(c.id)).map((c, i) => [c, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map(([c]) => c);
}
