// A small generative score: a warm pad and a soft arpeggio. Each card gets one chord from a slow
// progression; the arpeggio's density follows your monthly prompt volume across the deck.
// The same scheduler drives the live player (AudioContext) and the export soundtrack (OfflineAudioContext).
const Sound = (() => {
  const PROG = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 66]];  // Am7 Fmaj7 Cmaj7 G(add#11)
  const BPM = 84, BEAT = 60 / BPM;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let ctx = null, master = null, current = null, energy = [];

  function energies(D, n) {
    const m = (D.monthly || []).map(r => r.prompts + (r.codex_prompts || 0) + (r.agy_prompts || 0)), max = Math.max(...m, 1);
    return Array.from({ length: n }, (_, i) => m.length ? 0.25 + 0.75 * m[Math.min(m.length - 1, Math.floor(i * m.length / n))] / max : 0.5);
  }

  // Schedule card i's music into `dest` from t0 for dur seconds. Returns the segment's gain node.
  function segment(c, dest, i, t0, dur, e) {
    const g = c.createGain(); g.connect(dest);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + 0.8);
    g.gain.setValueAtTime(1, t0 + Math.max(0.9, dur - 0.9)); g.gain.linearRampToValueAtTime(0, t0 + dur + 0.6);
    const chord = PROG[i % PROG.length];
    // pad: two detuned saws per note through a lowpass
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.4; lp.connect(g);
    chord.forEach(n => [-6, 6].forEach(cents => {
      const o = c.createOscillator(), og = c.createGain();
      o.type = 'sawtooth'; o.frequency.value = hz(n - 12); o.detune.value = cents;
      og.gain.value = 0.018; o.connect(og); og.connect(lp); o.start(t0); o.stop(t0 + dur + 0.8);
    }));
    // arpeggio: sine plucks, eighths or sixteenths by energy
    const step = e > 0.7 ? BEAT / 4 : BEAT / 2, notes = [...chord, chord[0] + 12, chord[2] + 12];
    for (let t = t0 + 0.4, k = 0; t < t0 + dur; t += step, k++) {
      if (e < 0.45 && k % 2) continue;
      const o = c.createOscillator(), og = c.createGain();
      o.type = 'triangle'; o.frequency.value = hz(notes[(k * 3 + i) % notes.length] + 12);
      og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(0.05 * (0.6 + 0.4 * e), t + 0.01); og.gain.exponentialRampToValueAtTime(0.0008, t + 0.45);
      o.connect(og); og.connect(g); o.start(t); o.stop(t + 0.5);
    }
    // a low pulse on the beat
    for (let t = t0 + 0.4; t < t0 + dur; t += BEAT * 2) {
      const o = c.createOscillator(), og = c.createGain();
      o.type = 'sine'; o.frequency.value = hz(chord[0] - 24);
      og.gain.setValueAtTime(0.09, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      o.connect(og); og.connect(g); o.start(t); o.stop(t + 1);
    }
    return g;
  }

  // ---- the recorded soundtrack (site/songs/<key>.json): the current take's decoded buffer, played from any offset, so card
  // changes inside a continuous stretch don't touch the audio and jump cuts get a short crossfade.
  let buf = null, bufUrl = null, src = null, srcGain = null, t0 = 0, want = null;
  const cache = {};  // url → decoded buffer (promise). Only the current take is kept: a decoded song is ~95 MB, too much to hold two on a phone
  const ensure = () => { if (!ctx) { ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination); } };
  // iOS (Safari and every iOS browser, which all run WebKit): Web Audio is "ambient" and the ring/silent
  // switch mutes it, and the context only starts inside a tap. unlock() runs on every tap: it asks for the
  // playback session (iOS 17+), plays a looping silent <audio> (older iOS: a media element playing moves
  // the page to the playback session), resumes the context and starts a one-sample buffer.
  let quiet = null;
  function unlock() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    ensure();
    if (!quiet) {
      const n = 2205, b = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, s) => [...s].forEach((ch, j) => b.setUint8(o + j, ch.charCodeAt(0)));
      w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
      b.setUint32(24, 22050, true); b.setUint32(28, 44100, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
      quiet = new Audio(URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' })));
      quiet.loop = true; quiet.setAttribute('playsinline', ''); quiet.setAttribute('x-webkit-airplay', 'deny');
    }
    if (quiet.paused) quiet.play().catch(() => {});
    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
      const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0);
    }
  }
  // iOS can suspend the context when the page is hidden or a call comes in; the next tap brings it back
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach(e => addEventListener(e, unlock, { capture: true, passive: true }));
  function stopSong(fade = 0.04) {
    if (!src) return;
    const s = src, g = srcGain, now = ctx.currentTime;
    g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + fade);
    s.stop(now + fade + 0.02); src = null;
  }
  const song = {
    // make `url` the current take; resolves once it's decoded (a later load wins if two race)
    load(url) {
      ensure(); want = url;
      if (bufUrl !== url) { buf = null; stopSong(0.04); }  // never play the last take while this one decodes
      Object.keys(cache).forEach(k => { if (k !== url) delete cache[k]; });
      cache[url] ||= fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(a => ctx.decodeAudioData(a)).catch(e => { console.warn('soundtrack:', e); return null; });
      return cache[url].then(b => { if (want === url) { buf = b; bufUrl = url; } return b; });
    },
    ready: () => !!buf,
    playing: () => !!src,
    // seconds into the song, or null when stopped
    pos: () => src ? ctx.currentTime - t0 : null,
    // `cut`: jumping while the song plays (a jump cut): overlap the two spots for a quarter second
    play(at, cut = false) {
      if (!buf) return;
      const fade = cut ? 0.25 : 0.03;
      ensure(); ctx.resume(); stopSong(cut ? fade : 0.04);
      const now = ctx.currentTime + 0.03;
      src = ctx.createBufferSource(); src.buffer = buf;
      srcGain = ctx.createGain(); srcGain.gain.setValueAtTime(0, now); srcGain.gain.linearRampToValueAtTime(1 / 0.55, now + fade);
      src.connect(srcGain); srcGain.connect(master);
      const s = src; s.onended = () => { if (src === s) src = null; };
      src.start(now, Math.max(0, at)); t0 = now - Math.max(0, at);
    },
    stop: () => stopSong(0.15),
  };

  return {
    song, unlock,
    start(D) {
      if (!ctx) { ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination); }
      if (D && !energy.length) energy = energies(D, 30);
      ctx.resume();
    },
    stop() { if (current) { current.gain.cancelScheduledValues(ctx.currentTime); current.gain.setTargetAtTime(0, ctx.currentTime, 0.2); current = null; } },
    cue(i, n) {
      if (!ctx) this.start();
      if (current) { const g = current; g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, 0.3); setTimeout(() => g.disconnect(), 3000); }
      current = segment(ctx, master, i, ctx.currentTime + 0.05, 30, energy[Math.floor(i * energy.length / Math.max(n, 1))] ?? 0.5);
    },
    // The whole deck's score, as base64 16-bit mono WAV at 22.05 kHz, cut to the export's card durations.
    async renderWav(D, durs) {
      const sr = 22050, total = durs.reduce((a, b) => a + b, 0) / 1000 + 1.5;
      const oc = new OfflineAudioContext(1, Math.ceil(sr * total), sr), m = oc.createGain();
      m.gain.value = 0.55; m.connect(oc.destination);
      const en = energies(D, durs.length);
      let t = 0;
      durs.forEach((d, i) => { segment(oc, m, i, t, d / 1000, en[i]); t += d / 1000; });
      const buf = (await oc.startRendering()).getChannelData(0);
      const out = new DataView(new ArrayBuffer(44 + buf.length * 2)), w = (o, s) => [...s].forEach((ch, j) => out.setUint8(o + j, ch.charCodeAt(0)));
      w(0, 'RIFF'); out.setUint32(4, 36 + buf.length * 2, true); w(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
      out.setUint32(24, sr, true); out.setUint32(28, sr * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, buf.length * 2, true);
      for (let j = 0; j < buf.length; j++) out.setInt16(44 + j * 2, Math.max(-1, Math.min(1, buf[j])) * 32767, true);
      const bytes = new Uint8Array(out.buffer); let bin = '';
      for (let j = 0; j < bytes.length; j += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(j, j + 0x8000));
      return btoa(bin);
    },
  };
})();
