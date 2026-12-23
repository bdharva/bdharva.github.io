// Liner notes (the ⓘ dialog): how this Wrapped, its songs and videos were made, then how it was counted.
// MAKING was measured 2026-12-21 from the agents' own session logs on the garage laptop (counts and dates only, never prompt
// text: typed prompts plus messages sent mid-turn, and every model call's tokens, subagents included), the Song Studio
// catalog and git. The Dec 14 mock-ups are the 13 prompts counted on Dec 18. The Mac-side Claude Code mock-up isn't counted.
const MACHINE = { 'the garage laptop': 'the garage laptop', 'my MacBook': 'my MacBook' };  // display names; publish.py renames the keys too
const MAKING = {
  days: 8, prompts: 267, tokens: 393e6, takes: 70, commits: 103,
  phases: [
    ['Three mock-ups', 'Dec 14', 'Claude Code, Codex, and Antigravity each built a first draft from the same brief. Claude Code’s deck was kept. From Codex came the desktop spreads, the play bar, and these liner notes; from Antigravity, the top-bar controls.'],
    ['Converge and shape', 'Dec 15–21', 'Cards cut, merged, and reordered, every line of copy argued over, every card timed to the song’s lines by ear, and every change checked at three screen sizes.'],
    ['The song', 'Dec 15–17', '5 lyric drafts, 17 style concepts, and 70 Suno takes. 52 were judged by ear (13 kept, 16 maybes, 23 passes) with 33 timestamped notes, until four styles were left. Each take’s vocal was then mapped so the cards turn on its lines.'],
    ['The videos', 'Coming soon', 'A music video for each of the four styles, cast from real photos and directed scene by scene against its song.'],
  ],
};
function notes(D) {
  const T = D.totals, c = D.meta.calibration, M = MAKING;
  const big = (n, l) => `<div class="mk-stat"><b>${n}</b><span>${l}</span></div>`;
  return `<p class="mk-lead">AI was the lever. A person pulled it, around ${M.prompts} times over ${M.days} days, and judged every card, line, and take before it stayed.</p>
    <div class="mk-stats">${big(M.days, 'days')}${big(M.prompts + '+', 'prompts')}${big(Math.round(M.tokens / 1e6) + 'M', 'tokens')}${big(M.takes, 'song takes')}${big(M.commits, 'commits')}</div>
    <ol class="mk-steps">${M.phases.map(([t, when, d]) => `<li><h3>${t} <span>${when}</span></h3><p>${d}</p></li>`).join('')}</ol>
    <p class="mk-guide"><a href="making-of.txt" target="_blank" rel="noopener">Build your own: the process, written for your agent to follow</a></p>
    <h3>Soundtrack</h3><p>The song, “Keep Going (Big Dog)”, is AI-generated: made with Suno from lyrics written for this deck, in four styles. The style picker beside Play switches between them, and each one times the cards to its own vocal.</p>
    <details class="mk-count"><summary>How it was counted</summary>
    <p>The making-of counts come from the agents’ own session logs on the garage laptop (prompts you sent and the tokens they used), the Song Studio catalog, and git. The Claude Code mock-up ran on another machine and isn’t counted yet. Nine in ten tokens are cached context re-read on each turn.</p>
    <h3>What counts as a prompt</h3><p>Every message you sent a coding agent (Claude Code, Codex, Antigravity) on ${Object.keys(D.meta.machines).map(k => MACHINE[k] || k).join(' or ')}, minus slash commands and <code>!</code> shell passthroughs (${fmt(D.excluded ? D.excluded.commands : 0)} of those). Exact duplicates sent in the same second count once.</p>
    <h3>Spend</h3><p>API-equivalent at pay-as-you-go list prices, not what you paid. Claude Code keeps 30 days of session logs, so months before ${date(c.start)} are estimated: prompts × $${c.cost_per_prompt.toFixed(2)}, the measured cost per prompt for ${date(c.start)}–${date(c.end)}. Codex and Antigravity are fully logged; their prices come from published third-party rates.</p>
    <h3>Where prompts came from</h3><p>Cursor from its local chat history. MacBook prompts split by VS Code logs and terminal sessions. Prompts on the garage laptop are matched to the SSH or mosh login open at the time, by Tailscale address (iPhone and iPad report as iOS). Switchboard messages carry their own tag.</p>
    <h3>Privacy</h3><p>Raw prompt text never leaves the machines; this page sees counts, a few short quotes, and the phrases above. Projects still under review are counted but never named. Private apps never show a URL, and the Build Burndown clip hides the contract figures. The writer’s-room projects show activity only, never their text.</p></details>
<p class="mt12" style="opacity:.7">Data through ${date(D.meta.through, { month: 'long', day: 'numeric', year: 'numeric' })}. ${D.meta.final ? 'Final for the year.' : `In progress: the final version builds itself on Jan 1, ${D.meta.year + 1}.`}</p>`;
}
