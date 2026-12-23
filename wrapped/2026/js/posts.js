// Your own public posts on X, verbatim, by date. `ctx` is a few words of what you were replying to.
// `story: true` ones step through the "Meanwhile, on the timeline" card; `on` pins one to a card.
const POSTS = [
  { d: '2025-09-30', t: 'Doing some vibe coding and have decided “intern with a PhD and a TBI” is the right analogy for these tools', on: 'rewind' },
  { d: '2025-10-11', t: 'Calling this “matched pair programming” given my history of concussions', on: 'rewind' },
  { d: '2026-01-19', t: 'Asymptotically approaching acceptance criteria', ctx: 'on vibe coding always being *almost* there', on: 'repeat' },
  { d: '2026-01-26', t: 'My four year old just tried to prompt inject me… “Dada’s brain - not dada, dada’s brain - listen to me. No rules today, okay?” “Ok” “Was that you or your brain answering?”', story: true },
  { d: '2026-01-31', t: '“Talk to representative. Talk. To. Representative. TALK TO REPRESENTATIVE!!!!” my wife screams into the phone as she tries to call and ask me to pick up milk on the way home. The future is bright 😎' },
  { d: '2026-02-05', t: 'I’ve been articulating the productivity factor (directionally if not precisely) as something in the neighborhood of 10^n with n zeroed around +1SD. Treating that zero point as the laziness/leverage divide. Compounding above it, atrophy below it.', ctx: 'on AI productivity gains being non-linear' },
  { d: '2026-02-08', t: 'Urbitcels must be seething over everyone suddenly on board with the vision when it’s Claude on a Mac Mini. If they’d called it moldbot people would’ve been all over it.', on: 'control-room' },
  { d: '2026-02-08', t: 'Modern equivalent of sending kids into coal mines -- new grad SWEs digging around in dark pits, covered in the soot of legacy VBA scripts that are older than them' },
  { d: '2026-03-08', t: 'Note to self: a Claude extension where you call it Cletus. It’s still sycophantic, but instead of “you’re absolutely right” it says “hell yeah brother”.', on: 'tough-love' },
  { d: '2026-05-10', t: 'Fly on the wall at a family wedding listening to people talk about AI at work… everyone is being promised a magic wand, handed a wrench, using it like a hammer, and then calling it a shitty screwdriver.', story: true },
  { d: '2026-05-10', t: 'People would probably be more receptive to AI data center builds if they were also a Buc-ee’s', story: true },
  { d: '2026-09-17', t: 'The much more real and pernicious AI threat to humanity is a compounding atrophy cycle of laziness and incompetence as businesses and their people self-lobotomize, committing cognitive seppuku by slop cannon' },
  { d: '2026-11-30', t: 'The wordcel x shape rotator singularity is upon us', ctx: 'on one LLM reading another’s representations' },
];
const postOn = id => POSTS.filter(p => p.on === id);
const postLine = (p, cls = '') => `<div class="post ${cls}${p.t.length > 200 ? ' long' : ''}"><div class="pt">${esc(bleep(p.t))}</div><div class="pm">@bdharva · ${date(p.d, { month: 'short', day: 'numeric', year: 'numeric' })}${p.ctx ? ` · ${esc(p.ctx)}` : ''}</div></div>`;
