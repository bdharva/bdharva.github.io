// Liner notes: how everything was counted (the ⓘ dialog).
function notes(D) {
  const T = D.totals, c = D.meta.calibration;
  return `<h3>What counts as a prompt</h3><p>Every message you sent a coding agent (Claude Code, Codex, Antigravity) on ${Object.keys(D.meta.machines).join(' or ')}, minus slash commands and <code>!</code> shell passthroughs (${fmt(D.excluded ? D.excluded.commands : 0)} of those). Exact duplicates sent in the same second count once.</p>
    <h3>Spend</h3><p>API-equivalent at pay-as-you-go list prices, not what you paid. Claude Code keeps 30 days of session logs, so months before ${date(c.start)} are estimated: prompts × $${c.cost_per_prompt.toFixed(2)}, the measured cost per prompt for ${date(c.start)}–${date(c.end)}. Codex and Antigravity are fully logged; their prices come from published third-party rates.</p>
    <h3>Where prompts came from</h3><p>Cursor from its local chat history. Mac prompts split by VS Code logs and terminal sessions. claudetop prompts are matched to the SSH or mosh login open at the time, by Tailscale address (iPhone and iPad report as iOS). Switchboard messages carry their own tag.</p>
    <h3>Privacy</h3><p>Raw prompt text never leaves the machines; this page sees counts, a few short quotes and the phrases above. Projects still under review are counted but never named. Private apps never show a URL, and the Build Burndown clip hides the contract figures. The writer’s-room projects show activity only, never their text.</p>
    <h3>Soundtrack</h3><p>The song, “Keep Going (Big Dog)”, is AI-generated: made with Suno from lyrics written for this deck, in four styles. The ♪ button switches between them, and each one times the cards to its own vocal.</p>
    <p class="mt12" style="opacity:.7">Generated ${esc(D.meta.generated.replace('T', ' '))}. ${D.meta.final ? 'Final for the year.' : `In progress: the final version builds itself on Jan 1, ${D.meta.year + 1}.`}</p>`;
}
