/* Klangreise – Verbindung zum Piano (CSP-170): Eingang, Klang, Tastenlicht.
 * Weg 1 (bevorzugt): MIDI-Brücke aus server.py (/midi/…), Weg 2: Web-MIDI, sonst nur Bildschirm + Browser-Klang.
 * Licht: Kanal 1 im Key-LED-Modus (stumm), Velocity 2 = an, 0 = aus. Klang: Kanal 3.
 * Blinken: Velocity 1 blinkt am CSP-170 nicht – deshalb schaltet die App blinkende Tasten selbst im Takt an/aus.
 */
(function (root) {
  const SX = (...b) => [0xF0, 0x43, 0x73, 0x01, ...b, 0xF7];
  const INIT = [SX(0x52, 0x25, 0x26, 0x01, 0x01, 0x04, 0x02, 0x00, 0x01, 0x00, 0x01, 0x00, 0x01, 0x01), // Stream Lights an
    SX(0x52, 0x25, 0x26, 0x01, 0x01, 0x04, 0x02, 0x02, 0x01, 0x00, 0x01, 0x00, 0x01, 0x01),              // schnell
    SX(0x11, 0x00, 0x47, 0x01), SX(0x11, 0x01, 0x47, 0x01)];                                              // Key-LED-Modus Kanal 1+2
  const LCH = 0, SCH = 2, LV = { on: 2, blink: 2 }, BLINK_MS = 230;
  const REMOTE = { 21: 'hilfe', 22: 'nochmal', 23: 'weiter', 24: 'langsamer' };

  const P = {
    mode: 'none', bridge: null, wmIn: null, wmOut: null, sysex: false,
    held: new Set(), lit: new Map(), shown: new Map(), sounding: new Map(), pedal: false, preview: null,
    opt: { sound: 'auto', light: true, vol: 1, speed: 1, remote: true },
    on: { note: [], remote: [], status: [], screen: [], pedal: [] },
    inited: false, seqGen: 0, seqT0: 0, seqActive: false,
  };
  const emit = (k, ...a) => P.on[k].forEach(f => { try { f(...a); } catch (e) { console.error(e); } });
  P.listen = (k, f) => { P.on[k].push(f); return () => { P.on[k] = P.on[k].filter(x => x !== f); }; };

  /* ---------- Senden ---------- */
  let postQ = Promise.resolve();
  const post = (u, b) => (postQ = postQ.then(() => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b || []) })).catch(() => {}));
  const hasOut = () => (P.mode === 'bridge' && P.bridge && P.bridge.out) || (P.mode === 'webmidi' && P.wmOut);
  P.hasPiano = () => !!hasOut();
  P.hasInput = () => (P.mode === 'bridge' && P.bridge && !!P.bridge.in) || (P.mode === 'webmidi' && !!P.wmIn);
  /** sofort senden (nicht abbrechbar): [[ms,[bytes]],…] */
  function out(ev) {
    if (!hasOut() || !ev.length) return;
    if (!P.inited) { ev = INIT.map((m, i) => [i * 15, m]).concat(ev.map(([d, m]) => [d + 70, m])); P.inited = true; }
    if (P.mode === 'bridge') { for (let i = 0; i < ev.length; i += 1900) post('/midi/out', ev.slice(i, i + 1900)); }
    else { const t = performance.now(); for (const [d, m] of ev) { if (m[0] === 0xF0 && !P.sysex) continue; try { P.wmOut.send(m, t + d); } catch (e) {} } }
  }
  P.out = out;
  const soundToPiano = () => hasOut() && (P.opt.sound === 'piano' || P.opt.sound === 'auto');
  const soundToWeb = () => P.opt.sound === 'browser' || (P.opt.sound === 'auto' && !hasOut());

  /* ---------- Browser-Klang ---------- */
  let AC = null, master = null;
  function audio() { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); const c = AC.createDynamicsCompressor(); master = AC.createGain(); master.gain.value = .55; master.connect(c); c.connect(AC.destination); }
    if (AC.state === 'suspended') AC.resume(); return AC; }
  P.audio = audio;
  const webVoices = new Map();
  function webNote(p, v, t0, dur, bus) {
    audio(); const f = 440 * Math.pow(2, (p - 69) / 12), g = AC.createGain(), a = v / 127, end = t0 + Math.min(dur + 0.3, 8);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(a * .22, t0 + .006); g.gain.exponentialRampToValueAtTime(a * .08, t0 + .45);
    g.gain.setTargetAtTime(0.0001, t0 + dur, 0.12); g.connect(bus || master);
    const os = [[1, 'triangle', 1], [2, 'sine', .35], [3, 'sine', .1]].map(([m, type, lv]) => { const o = AC.createOscillator(), og = AC.createGain(); o.type = type; o.frequency.value = f * m; og.gain.value = lv; o.connect(og); og.connect(g); o.start(t0); o.stop(end + 0.4); return o; });
    return { g, os };
  }
  function webOn(p, v = 85) { webOff(p); const now = audio().currentTime; const n = webNote(p, v, now, 30); webVoices.set(p, n); }
  function webOff(p) { const n = webVoices.get(p); if (!n || !AC) return; webVoices.delete(p); const t = AC.currentTime;
    try { n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(Math.max(n.g.gain.value, 0.0002), t); n.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); n.os.forEach(o => o.stop(t + 0.35)); } catch (e) {} }
  /** kurzer Klick (Metronom) */
  P.click = (hi = false) => { if (P.opt.sound === 'off') return;
    const a = audio(), t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.frequency.value = hi ? 1600 : 1100; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .06); o.connect(g); g.connect(master); o.start(t); o.stop(t + .07); };

  /* ---------- einzelne Töne (sofort) ---------- */
  P.noteOn = (p, v = 85) => { v = Math.round(Math.min(127, v * P.opt.vol)); if (soundToPiano()) out([[0, [0x90 | SCH, p, v]]]); if (soundToWeb()) webOn(p, v); P.sounding.set(p, 'app'); emit('screen'); };
  P.noteOff = p => { if (soundToPiano()) out([[0, [0x80 | SCH, p, 0]]]); webOff(p); P.sounding.delete(p); emit('screen'); };

  /** einzelner Ton für `ms` (z. B. Bass beim Mitspielen) – ohne laufende Abläufe zu stören */
  P.tone = (p, ms = 1500, v = 70) => { v = Math.round(Math.min(127, v * P.opt.vol)); if (soundToPiano()) out([[0, [0x90 | SCH, p, v]], [ms, [0x80 | SCH, p, 0]]]);
    if (soundToWeb()) { audio(); webNote(p, v, AC.currentTime, ms / 1000); } P.sounding.set(p, 'l'); emit('screen'); setTimeout(() => { P.sounding.delete(p); emit('screen'); }, ms); };

  /* ---------- statisches Tastenlicht ---------- */
  function lightMsgs(changes) { return changes.map(([p, mode]) => [0, [0x90 | LCH, p, mode ? LV[mode] || 2 : 0]]); }
  /** Lichter setzen: {midi: 'on'|'blink'} oder Liste (alle 'on'); ersetzt die bisherigen */
  P.setLights = (spec) => {
    const want = new Map(); if (Array.isArray(spec)) spec.forEach(p => want.set(p, 'on')); else if (spec instanceof Map) spec.forEach((v, k) => want.set(+k, v)); else if (spec) for (const k in spec) want.set(+k, spec[k]);
    const ch = [];
    for (const [p] of P.lit) if (!want.has(p)) ch.push([p, null]);
    for (const [p, m] of want) if (P.lit.get(p) !== m) ch.push([p, m]);
    P.lit = want; if (P.opt.light) out(lightMsgs(ch.filter(([p]) => p >= 21 && p <= 108)));
    blinkTick();
    emit('screen');
  };
  /* Software-Blinken für statische Lichter: blinkende Tasten im Takt an/aus */
  let blinkTimer = null, blinkPhase = true;
  function blinkTick() {
    const want = P.opt.light && hasOut() && [...P.lit.values()].includes('blink');
    if (!want) { clearInterval(blinkTimer); blinkTimer = null; return; }
    if (blinkTimer) return;
    blinkPhase = true;
    blinkTimer = setInterval(() => {
      const ps = [...P.lit].filter(([p, m]) => m === 'blink' && p >= 21 && p <= 108).map(([p]) => p);
      if (!ps.length || !P.opt.light || !hasOut()) { clearInterval(blinkTimer); blinkTimer = null; return; }
      blinkPhase = !blinkPhase; out(ps.map(p => [0, [0x90 | LCH, p, blinkPhase ? 2 : 0]]));
    }, BLINK_MS);
  }
  P.blinkTick = blinkTick;
  P.clearLights = () => P.setLights([]);
  P.addLights = (ps, mode = 'on') => { const m = new Map(P.lit); ps.forEach(p => m.set(p, mode)); P.setLights(m); };
  function restoreLights() { if (!P.opt.light) return; const ev = []; for (let p = 21; p <= 108; p++) ev.push([0, [0x90 | LCH, p, P.lit.has(p) ? LV[P.lit.get(p)] : 0]]); out(ev); }
  P.restoreLights = restoreLights;
  /** zweimal blinken lassen (freundliche Fehlerhilfe), danach wieder wie vorher */
  P.flash = (ps, times = 2, ms = 220) => {
    const ev = []; for (let i = 0; i < times; i++) ps.forEach(p => { ev.push([i * 2 * ms, [0x90 | LCH, p, 2]], [i * 2 * ms + ms, [0x90 | LCH, p, 0]]); });
    ps.forEach(p => ev.push([times * 2 * ms + 10, [0x90 | LCH, p, P.lit.has(p) ? LV[P.lit.get(p)] : 0]]));
    if (P.opt.light) out(ev);
    ps.forEach(p => P.shown.set(p, 'flash')); emit('screen'); setTimeout(() => { ps.forEach(p => P.shown.delete(p)); emit('screen'); }, times * 2 * ms);
  };
  /** Erfolgs-Welle über die Tastatur */
  P.wave = (dur = 900, up = true) => {
    const ev = [], n = 88; for (let i = 0; i < n; i++) { const p = up ? 21 + i : 108 - i, t = Math.round(i * dur / n); ev.push([t, [0x90 | LCH, p, 2]], [t + 120, [0x90 | LCH, p, P.lit.has(p) ? LV[P.lit.get(p)] : 0]]);
      setTimeout(() => { P.shown.set(p, 'wave'); emit('screen'); setTimeout(() => { P.shown.delete(p); emit('screen'); }, 120); }, t); }
    if (P.opt.light) out(ev);
    return new Promise(r => setTimeout(r, dur + 150));
  };
  /** Einzähler / Metronom: Taste `p` pulsiert `n`-mal im Tempo */
  P.pulse = (p, n = 4, bpm = 80) => { const ms = 60000 / bpm / P.opt.speed, ev = [];
    for (let i = 0; i < n; i++) { ev.push([i * ms, [0x90 | LCH, p, 2]], [i * ms + ms * .45, [0x90 | LCH, p, 0]]); setTimeout(() => { P.click(i === 0); P.shown.set(p, 'pulse'); emit('screen'); setTimeout(() => { P.shown.delete(p); emit('screen'); }, ms * .45); }, i * ms); }
    if (P.opt.light) out(ev); return new Promise(r => setTimeout(r, n * ms)); };

  /* ---------- Lichtreihen (Stream Lights haben mehrere LEDs pro Taste) ---------- */
  /** Probe: Taste p auf Kanal ch (0 = Kanal 1) mit Velocity vel für ms leuchten lassen – zum Herausfinden, welche Reihe angeht */
  P.probe = (p, ch, vel, ms = 1600) => { probeSent.set(p, performance.now()); out([[0, [0x90 | ch, p, vel]], [ms, [0x90 | ch, p, 0]]]); };
  /** Vorschau-Licht („kommt gleich“) auf einer anderen Reihe, falls im Test gefunden: P.preview = {ch, vel} */
  P.previewOn = (ps) => { if (!P.preview || !P.opt.light) return; ps.forEach(p => probeSent.set(p, performance.now())); out(ps.map(p => [0, [0x90 | P.preview.ch, p, P.preview.vel]])); };
  P.previewOff = (ps) => { if (!P.preview || !P.opt.light) return; out(ps.map(p => [0, [0x90 | P.preview.ch, p, P.lit.has(p) && P.preview.ch === LCH ? 2 : 0]])); };

  /* ---------- Abläufe (Vormachen, Begleitung, Lieder) ---------- */
  /** seq = {notes:[{t,e,p,v}], lights:[{t,e,p,mode}]} in Sekunden (ohne Tempofaktor).
   *  o.lights: true = Noten leuchten mit (lead s Vorlauf), o.sound: false = stumm. Liefert Promise (Ende/Abbruch). */
  P.play = (seq, o = {}) => {
    const k = 1 / (P.opt.speed * (o.speed || 1)), gen = ++P.seqGen, OFF = 0.12, lead = o.lead || 0;
    const notes = (seq.notes || []).map(n => ({ ...n, t: n.t * k, e: n.e * k }));
    const lights = (seq.lights || []).map(l => ({ ...l, t: l.t * k, e: l.e * k }));
    if (o.lights !== false) notes.forEach(n => { if (!n.nolight) lights.push({ t: Math.max(0, n.t - lead), e: n.e - lead, p: n.p, mode: n.mode || 'on' }); });
    const dur = Math.max(0.1, ...notes.map(n => n.e), ...lights.map(l => l.e)) + 0.1;
    const useSound = o.sound !== false, toPiano = useSound && soundToPiano(), toWeb = useSound && soundToWeb();
    P.stopSeq(true); P.seqGen = gen;
    if (hasOut() && (toPiano || (P.opt.light && lights.length))) {
      const T = t => Math.round((t + OFF) * 1000), ev = INIT.map((m, i) => [i * 15, m]);
      if (toPiano) { const byP = {}; notes.forEach(n => (byP[n.p] = byP[n.p] || []).push(n));
        for (const p in byP) { const L = byP[p].sort((a, b) => a.t - b.t); L.forEach((n, i) => { const nx = L[i + 1]; let e = n.e; if (nx && nx.t < e + 0.005) e = Math.max(n.t + 0.01, nx.t - 0.005);
          ev.push([T(n.t), [0x90 | SCH, +p, Math.max(1, Math.min(127, Math.round((n.v || 80) * P.opt.vol)))]], [T(e), [0x80 | SCH, +p, 0]]); }); }
        (seq.pedals || []).forEach(([d, u]) => { ev.push([T(d * k), [0xB0 | SCH, 64, 127]], [T(u * k) - 20, [0xB0 | SCH, 64, 0]]); }); }
      if (P.opt.light && P.preview && o.stream) { const pv = P.preview, ahead = (o.stream === true ? 0.8 : o.stream) * 1000;
        lights.filter(l => l.mode !== 'blink').forEach(l => { const t1 = Math.max(80, T(l.t)); const t0 = Math.max(80, t1 - ahead); if (t1 - t0 > 60) ev.push([t0, [0x90 | pv.ch, l.p, pv.vel]], [t1 - 5, [0x90 | pv.ch, l.p, 0]]); }); }
      if (P.opt.light) { const byK = {}; lights.forEach(l => (byK[l.p] = byK[l.p] || []).push(l));
        for (const p in byK) { const L = byK[p].sort((a, b) => a.t - b.t); L.forEach((x, i) => { const nx = L[i + 1]; let e = x.e; if (nx && nx.t < e + 0.03) e = nx.t - Math.min(0.04, (nx.t - x.t) / 2); if (e <= x.t) return;
          const t0 = Math.max(80, T(x.t)), t1 = Math.max(81, T(e));
          if (x.mode === 'blink') { for (let t = t0, on = true; t < t1; t += BLINK_MS, on = !on) ev.push([t, [0x90 | LCH, +p, on ? 2 : 0]]); ev.push([t1, [0x90 | LCH, +p, 0]]); }
          else ev.push([t0, [0x90 | LCH, +p, 2]], [t1, [0x90 | LCH, +p, 0]]); }); }
      }
      const isOff = m => (m[0] & 0xF0) === 0x80 || ((m[0] & 0xF0) === 0x90 && m[2] === 0);
      const sorted = ev.map((e, i) => [e, i]).sort((a, b) => a[0][0] - b[0][0] || (isOff(b[0][1]) - isOff(a[0][1])) || a[1] - b[1]).map(x => x[0]);
      if (P.mode === 'bridge') post('/midi/play', sorted); else { const t0 = performance.now(); for (const [d, m] of sorted) { if (m[0] === 0xF0 && !P.sysex) continue; try { P.wmOut.send(m, t0 + d); } catch (e) {} } }
      P.inited = true; P.seqActive = true; P._seqSent = true;
      // /midi/play löscht am Server alle Lichter → statisches Licht gleich wieder setzen
      if (P.opt.light && P.lit.size) out([...P.lit].map(([p, m]) => [0, [0x90 | LCH, p, LV[m]]]));
    }
    // Browser-Klang
    let bus = null;
    if (toWeb) { audio(); bus = AC.createGain(); bus.connect(master); const t0 = AC.currentTime + OFF; notes.forEach(n => webNote(n.p, (n.v || 80) * P.opt.vol, t0 + n.t, n.e - n.t, bus)); }
    P._bus = bus;
    // Bildschirm
    const timers = []; P._timers = timers; P.seqT0 = performance.now() + OFF * 1000; P.seqK = k; P.seqActive = true;
    const at = (t, f) => timers.push(setTimeout(() => { if (P.seqGen === gen) f(); }, (t + OFF) * 1000));
    (seq.pedals || []).forEach(([d, u]) => { at(d * k, () => { P.appPedal = true; emit('screen'); }); at(u * k, () => { P.appPedal = false; emit('screen'); }); });
    notes.forEach(n => { at(n.t, () => { P.sounding.set(n.p, n.h || 'app'); emit('screen'); }); at(n.e, () => { P.sounding.delete(n.p); emit('screen'); }); });
    lights.forEach(l => { at(l.t, () => { P.shown.set(l.p, l.mode === 'blink' ? 'blink' : 'seq'); emit('screen'); }); at(l.e, () => { if (P.shown.get(l.p) !== 'wave') P.shown.delete(l.p); emit('screen'); }); });
    if (o.onBeat && o.bpm) { const spb = 60 / o.bpm * k; for (let b = 0; b * spb < dur; b++) at(b * spb, () => o.onBeat(b)); }
    if (o.onTime) (o.onTime.list || []).forEach(x => at(x.t * k, () => o.onTime.cb(x)));
    return new Promise(res => { P._seqRes = res; timers.push(setTimeout(() => { if (P.seqGen !== gen) return; P.seqActive = false; P._seqRes = null; P.shown.clear(); P.sounding.clear(); emit('screen'); if (P.lit.size) restoreLights(); res(true); }, (dur + OFF) * 1000 + 60)); });
  };
  /** laufenden Ablauf abbrechen */
  P.stopSeq = (silent) => {
    const was = P.seqActive && P._seqSent; P._seqSent = false; P.seqGen++; (P._timers || []).forEach(clearTimeout); P._timers = []; P.appPedal = false;
    if (P._bus) { try { P._bus.disconnect(); } catch (e) {} P._bus = null; }
    if (was && hasOut()) { if (P.mode === 'bridge') { post('/midi/stop'); P.inited = false; restoreLights(); } else { try { P.wmOut.clear && P.wmOut.clear(); } catch (e) {} for (let c of [LCH, SCH]) out([[0, [0xB0 | c, 123, 0]]]); restoreLights(); } }
    P.seqActive = false; P.shown.clear(); P.sounding.clear(); emit('screen');
    if (P._seqRes) { const r = P._seqRes; P._seqRes = null; r(false); }
  };
  /** Zeit (s, ohne Tempofaktor) seit Beginn des laufenden Ablaufs */
  P.seqTime = () => P.seqActive ? (performance.now() - P.seqT0) / 1000 / (P.seqK || 1) : 0;
  /** alles aus: Töne, Lichter, Abläufe */
  P.panic = () => { P.stopSeq(); P.lit = new Map(); P.pedalOut(false); if (hasOut()) { if (P.mode === 'bridge') post('/midi/stop'); P.inited = false; } webVoices.forEach((_, p) => webOff(p)); emit('screen'); };

  /* ---------- Eingang ---------- */
  function onMidi(d) {
    const st = d[0] & 0xF0, ch = d[0] & 0x0F, n = d[1], v = d[2];
    if (st === 0xB0 && ch !== SCH && n === 64) { setPedal(v >= 64, 'piano'); return; } // rechtes Pedal (Sustain)
    if (st === 0xB0 && ch !== SCH && (n === 66 || n === 67)) { const kind = n === 67 ? 'soft' : 'sost', down = v >= 64; if (P[kind] !== down) { P[kind] = down; emit('pedal', { down, kind, src: 'piano', t: performance.now() }); emit('screen'); } return; } // linkes/mittleres Pedal
    if (st !== 0x90 && st !== 0x80) return;
    if (ch === SCH) return;                                  // eigenes Klang-Echo
    if (ch === LCH && st === 0x90 && probeSent.has(n) && performance.now() - probeSent.get(n) < 600) return; // Echo des Lichtreihen-Tests
    if (st === 0x90 && v > 0 && v <= 2 && ch === LCH) return; // eigenes Licht-Echo
    if (P.opt.remote && REMOTE[n]) { if (st === 0x90 && v > 0) emit('remote', REMOTE[n]); return; }
    if (st === 0x90 && v > 0) press(n, v, 'piano'); else release(n, 'piano');
  }
  const probeSent = new Map();
  function setPedal(down, src) { if (P.pedal === down) return; P.pedal = down; if (!down) { sustained.forEach(p => !P.held.has(p) && webOff(p)); sustained.clear(); } emit('pedal', { down, kind: 'sustain', src, t: performance.now() }); emit('screen'); }
  /** Pedal am Bildschirm (Knopf) – klingt über das Piano mit, wenn der Klang dort läuft */
  P.pedalScreen = (down) => { if (soundToPiano()) out([[0, [0xB0 | SCH, 64, down ? 127 : 0]]]); setPedal(down, 'screen'); };
  /** Pedal für den App-Klang (Vormachen) */
  P.pedalOut = (down) => { if (soundToPiano()) out([[0, [0xB0 | SCH, 64, down ? 127 : 0]]]); };
  function press(n, v, src) { P.held.add(n); emit('note', { on: true, p: n, v, src, t: performance.now() }); emit('screen'); }
  function release(n, src) { if (!P.held.has(n)) return; P.held.delete(n); emit('note', { on: false, p: n, src, t: performance.now() }); emit('screen'); }
  /** Bildschirm-Taste / Computertastatur / Test */
  P.press = (n, v = 85) => { if (P.opt.remote && REMOTE[n]) { emit('remote', REMOTE[n]); return; } if (!P.hasInput() || soundToWeb()) webOn(n, v); else if (soundToPiano()) out([[0, [0x90 | SCH, n, v]]]); press(n, v, 'screen'); };
  const sustained = new Set();
  P.release = n => { if (P.pedal) sustained.add(n); else webOff(n); if (soundToPiano()) out([[0, [0x80 | SCH, n, 0]]]); release(n, 'screen'); };
  P.simulate = (ps, ms = 400) => { ps.forEach(p => press(p, 80, 'sim')); return new Promise(r => setTimeout(() => { ps.forEach(p => release(p, 'sim')); r(); }, ms)); };

  /* ---------- Verbinden ---------- */
  function status() { emit('status', P.describe()); }
  P.describe = () => {
    if (P.mode === 'bridge' && P.bridge) return P.bridge.in || P.bridge.out ? { ok: true, txt: '🎹 ' + (P.bridge.in || P.bridge.out) + (P.bridge.in && P.bridge.out ? '' : ' (nur ' + (P.bridge.in ? 'Eingang' : 'Ausgang') + ')') } : { ok: false, txt: 'Brücke läuft – Piano nicht gefunden' };
    if (P.mode === 'webmidi') return { ok: !!P.wmIn, txt: '🎹 ' + (P.wmIn ? P.wmIn.name : 'kein Eingang') + (P.sysex ? '' : ' · Licht nur am Bildschirm') };
    return { ok: false, txt: 'Kein Piano – Bildschirm-Tastatur & Browser-Klang' };
  };
  function openBridge() {
    return fetch('/midi/status').then(r => r.ok ? r.json() : null).then(st => {
      if (!st || !st.bridge) return false;
      P.mode = 'bridge'; P.bridge = { in: st.in, out: st.out };
      const es = new EventSource('/midi/events'); P.bridge.es = es;
      es.onmessage = ev => { const m = JSON.parse(ev.data); if (m.t === 'midi') onMidi(m.d); else if (m.t === 'status') { const was = P.bridge.out; P.bridge.in = m.in; P.bridge.out = m.out; if (m.out && !was) { P.inited = false; setTimeout(restoreLights, 300); } status(); } };
      es.onerror = () => { P.bridge.in = P.bridge.out = null; status(); };
      status(); return true;
    }).catch(() => false);
  }
  function openWebMidi() {
    if (!navigator.requestMIDIAccess) { status(); return; }
    const use = a => { const ins = [...a.inputs.values()].filter(i => !/through|thru/i.test(i.name)), outs = [...a.outputs.values()].filter(o => !/through|thru|wavetable|microsoft/i.test(o.name));
      P.wmIn = ins.find(i => /csp|clavinova|yamaha/i.test(i.name)) || ins[0] || null; P.wmOut = outs.find(o => /csp|clavinova|yamaha/i.test(o.name)) || outs[0] || null;
      ins.forEach(i => i.onmidimessage = e => { if (i === P.wmIn) onMidi(e.data); }); if (P.wmIn || P.wmOut) { if (P.mode !== 'webmidi') P.inited = false; P.mode = 'webmidi'; } else if (P.mode === 'webmidi' || !P.mode) P.mode = P.bridge ? 'bridge' : 'none'; status(); if (P.mode === 'webmidi') setTimeout(restoreLights, 300); };
    navigator.requestMIDIAccess({ sysex: true }).then(a => { P.sysex = true; a.onstatechange = () => use(a); use(a); })
      .catch(() => navigator.requestMIDIAccess({ sysex: false }).then(a => { a.onstatechange = () => use(a); use(a); }).catch(() => status()));
  }
  /** Auf dem PC: Brücke (server.py). Auf einem anderen Gerät (Handy/Tablet im WLAN) mit eigenem USB-MIDI: direkt per Web-MIDI;
   *  findet das Gerät dort kein Piano (oder kann kein Web-MIDI, z. B. iPad), steuert es das Piano am PC über die Brücke. */
  const isLocal = () => ['localhost', '127.0.0.1', '[::1]', '::1', ''].includes(location.hostname);
  P.connect = async () => {
    if (!isLocal() && navigator.requestMIDIAccess) {
      const found = await new Promise(res => { openWebMidi(); let n = 0; const t = setInterval(() => { if (P.mode === 'webmidi' || ++n > 12) { clearInterval(t); res(P.mode === 'webmidi'); } }, 250); });
      if (found) return;
    }
    if (location.protocol !== 'file:' && await openBridge()) return; openWebMidi(); };

  /* Computertastatur (zum Ausprobieren ohne Piano): a w s e d f t g z h u j k … ab C4 */
  const KMAP = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, z: 8, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, 'ö': 16, 'ä': 17 };
  P.kbOctave = 60; const kdown = new Set();
  addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return; if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase(); if (!(k in KMAP) || kdown.has(k)) return; kdown.add(k); P.press(P.kbOctave + KMAP[k]); });
  addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (!kdown.has(k)) return; kdown.delete(k); P.release(P.kbOctave + KMAP[k]); });

  root.PIANO = P;
})(window);
