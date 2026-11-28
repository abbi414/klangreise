/* Klangreise – Technik-Werkstatt: Spieltechniken üben und am echten Spiel messen
 * (Anschlagstärke, Tondauer, Abstände, Tempo, Pedal). TK.run(schritt) ist der Schritt-Typ „technik“. */
(function (root) {
  const now = () => performance.now();
  const M = x => typeof x === 'string' ? EPEN.m(x) : x;
  const PCN = p => TH.midiName(p);
  const TK = {};

  /* ---------- Bausteine der Oberfläche ---------- */
  function ui(s) {
    const a = E.area(`<div class="tk"><div class="tkhead"><b class="tkgoal"></b><span class="tkcount"></span></div>
      <div class="tkmeter"><i></i></div><div class="tkmsg"></div>
      <div class="tkvel"><span>Anschlag</span><div class="tkvbar"><i class="pz"></i><i class="fz"></i><b></b></div><em></em></div>
      <div class="tkped">🦶 Pedal: <b>oben</b></div></div>`);
    const root = a.querySelector('.tk'), DUMMY = { style: {}, classList: { toggle() {}, add() {}, remove() {} } };
    const q = c => root.querySelector(c) || DUMMY;
    const api = { el: root,
      goal: t => q('.tkgoal').innerHTML = E.fmt(t || ''),
      count: t => q('.tkcount').textContent = t || '',
      progress: x => q('.tkmeter i').style.width = Math.round(Math.max(0, Math.min(1, x)) * 100) + '%',
      msg: (t, cls) => { const m = q('.tkmsg'); m.innerHTML = E.fmt(t || ''); m.className = 'tkmsg ' + (cls || ''); },
      vel: v => { q('.tkvbar b').style.left = Math.round(v / 127 * 100) + '%'; q('.tkvel em').textContent = v + (v >= TK.F ? ' · forte (laut)' : v <= TK.P ? ' · piano (leise)' : ' · mittel'); },
      ped: () => { const d = PIANO.pedal; const e = q('.tkped b'); e.textContent = d ? 'unten (Töne klingen weiter)' : 'oben'; q('.tkped').classList.toggle('on', d); },
    };
    q('.tkvbar .pz').style.width = (TK.P / 127 * 100) + '%'; q('.tkvbar .fz').style.left = (TK.F / 127 * 100) + '%';
    if (!s.zeigeAnschlag) q('.tkvel').style.display = 'none';
    if (!s.zeigePedal) q('.tkped').style.display = 'none';
    return api;
  }
  TK.P = 58; TK.F = 78;   // Grenzen leise/laut (Velocity)

  /** Schritt ausführen: s.check = Art der Prüfung (siehe CHECKS) */
  TK.run = (s) => E.guard(new Promise((res) => {
    const C = CHECKS[s.check]; if (!C) throw new Error('Unbekannte Technik-Prüfung: ' + s.check);
    const A = ui(s); let done = false, timers = [];
    const st = { s, timers };
    const finish = (r = {}) => { if (done) return; done = true; timers.forEach(t => { clearTimeout(t); clearInterval(t); }); offN(); offP(); E.handlers.delete(hN);
      E.hintFn = E.againFn = E.nextFn = null; PIANO.clearLights(); KB.setLabels({}); setTimeout(() => KB.clearMarks(), 400); res(r); };
    A.done = (msg) => { A.progress(1); if (msg) A.msg(msg, 'ok'); E.fb('✓ Geschafft!', 'ok'); setTimeout(() => finish({}), 1100); };
    A.timer = (f, ms, iv) => { const t = iv ? setInterval(f, ms) : setTimeout(f, ms); timers.push(t); return t; };
    A.goal(s.task || C.goal || ''); A.ped(); A.progress(0);
    const hN = e => { if (done) return; if (!A.el.isConnected) { finish({}); return; } if (e.on && s.zeigeAnschlag) A.vel(e.v); C.note && C.note(st, e, A); };
    E.handlers.add(hN);
    const offN = () => {};
    const offP = PIANO.listen('pedal', e => { if (done) return; if (!A.el.isConnected) { finish({}); return; } A.ped(); C.pedal && C.pedal(st, e, A); });
    const demo = () => { if (s.demo) return playDemo(s.demo); if (C.demo) return C.demo(st); };
    E.ctrls({ again: s.demo || C.demo ? '▶ Vormachen' : null, hint: '💡 Hilfe', next: 'Überspringen' });
    E.againFn = () => { const r = demo(); if (r && r.then) r.then(() => C.show && !done && C.show(st, A)); };
    E.hintFn = () => { if (C.hint) C.hint(st, A); else if (s.tipp) A.msg('💡 ' + s.tipp, 'info'); };
    E.nextFn = () => finish({ skipped: true });
    C.init(st, A);
  }));

  /** Demo: {notes:[[p,t,d,v]], pedals:[[t0,t1]]} */
  function playDemo(d) {
    const notes = (d.notes || []).map(([p, t, dd, v]) => ({ p: M(p), t, e: t + dd, v: v || 76 }));
    return E.guard(PIANO.play({ notes, pedals: d.pedals || [] }, { lights: true }));
  }
  TK.demo = playDemo;

  /* ---------- Prüfungen ---------- */
  const avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const cv = a => { const m = avg(a); return m ? Math.sqrt(avg(a.map(x => (x - m) ** 2))) / m : 0; };
  const CHECKS = {
    /** Pedal n-mal ganz treten und loslassen */
    pedal: { goal: 'Tritt das **rechte Pedal** ganz runter und lass es wieder hoch.',
      init(st, A) { st.n = 0; A.count(`0 / ${st.s.n || 3}`); A.msg('Fuß mit der Ferse auf den Boden, Fußballen aufs Pedal.', 'info'); },
      pedal(st, e, A) { if (e.kind !== 'sustain') return; if (e.down) { A.msg('🦶 unten – und wieder hoch lassen.', 'info'); return; }
        st.n++; A.count(`${st.n} / ${st.s.n || 3}`); A.progress(st.n / (st.s.n || 3)); if (st.n >= (st.s.n || 3)) A.done('✓ Prima – das Pedal hast du im Griff.'); else A.msg('✓ Gut! Nochmal.', 'ok'); } },
    /** Linkes (soft) oder mittleres (sost) Pedal finden */
    pedal2: { init(st, A) { st.kind = st.s.kind || 'soft'; A.msg(st.kind === 'soft' ? 'Das **linke** Pedal macht den Klang weicher und leiser.' : 'Das **mittlere** Pedal hält nur die Töne, die gerade gedrückt sind.', 'info'); },
      pedal(st, e, A) { if (e.kind === st.kind && e.down) A.done('✓ Gefunden!'); else if (e.kind !== st.kind && e.down) A.msg('Das war ein anderes Pedal – probier das ' + (st.kind === 'soft' ? 'linke' : 'mittlere') + '.', 'bad'); } },
    /** Akkord mit Pedal halten, Hände weg – Klang bleibt */
    pedalhalten: {
      init(st, A) { st.c = E.ch(st.s.chord || '=C'); st.v = TH.rootPos(st.c); st.phase = 0; PIANO.setLights(st.v); A.count(''); A.msg('1. Akkord anschlagen · 2. Pedal treten · 3. Hände hoch – der Klang bleibt!', 'info'); },
      check(st, A) { const held = [...PIANO.held]; const ok = TH.matches(held, st.c).ok && held.length >= 3;
        if (st.phase === 0 && ok && PIANO.pedal) { st.phase = 1; PIANO.clearLights(); A.msg('Super – jetzt **Hände hoch**, der Fuß bleibt unten …', 'info'); } },
      note(st, e, A) { this.check(st, A);
        if (!e.on && st.phase === 1 && !PIANO.held.size && PIANO.pedal) { st.phase = 2; st.t0 = now(); const need = st.s.sek || 2;
          const iv = A.timer(() => { const d = (now() - st.t0) / 1000; A.progress(d / need); A.count(d.toFixed(1) + ' s');
            if (!PIANO.pedal) { clearInterval(iv); st.phase = 0; PIANO.setLights(st.v); A.msg('Fuß zu früh hoch – noch einmal: Akkord, Pedal, Hände weg.', 'bad'); }
            else if (d >= need) { clearInterval(iv); A.done('✓ Hörst du? Der Klang schwebt weiter, obwohl keine Taste mehr gedrückt ist.'); } }, 100, true); } },
      pedal(st, e, A) { this.check(st, A); },
      demo: () => playDemo({ notes: [['C4', 0, 0.6], ['E4', 0, 0.6], ['G4', 0, 0.6]], pedals: [[0.1, 3]] }) },
    /** Pedalwechsel (Legato-Pedal): neuer Akkord → Pedal hoch → Pedal runter */
    pedalwechsel: {
      init(st, A) { st.chs = (st.s.chords || ['T', 'S', 'D', 'T']).map(E.ch); st.i = 0; st.good = 0; st.prev = null; st.state = 'wait'; this.show(st, A); A.count(`0 / ${st.chs.length}`);
        A.msg('Erst den **neuen Akkord** anschlagen – **dann** kurz Pedal hoch und gleich wieder runter.', 'info'); },
      show(st, A) { const c = st.chs[st.i]; if (!c) return; st.v = st.prev ? TH.nearest(st.prev, c) : TH.rootPos(c); PIANO.setLights(st.v); E.mark(c);
        E.task(`🦶 Pedalwechsel: ` + st.chs.map((x, j) => j === st.i ? `<b class="now" style="--c:${x.col || '#ffd27a'}">${x.name}</b>` : `<span class="${j < st.i ? 'past' : ''}">${x.name}</span>`).join(' → ')); },
      note(st, e, A) { if (!e.on || st.state !== 'wait') return; const c = st.chs[st.i]; const held = [...PIANO.held];
        if (TH.matches(held, c).ok && held.length >= 3) { st.tOn = now(); PIANO.clearLights();
          if (st.i === 0) { st.state = 'first'; A.msg(PIANO.pedal ? 'Akkord ✓ – Pedal ist unten. Jetzt den nächsten Akkord.' : 'Akkord ✓ – jetzt **Pedal treten**.', 'info'); if (PIANO.pedal) this.next(st, A, true); }
          else { st.state = 'change'; st.wasUp = false; A.msg('Akkord ✓ – **jetzt** Pedal hoch … und runter!', 'info'); } } },
      pedal(st, e, A) { if (e.kind !== 'sustain') return;
        if (st.state === 'first' && e.down) { this.next(st, A, true); return; }
        if (st.state === 'wait' && !e.down && st.i > 0) { A.msg('Zu früh! Der Fuß geht erst hoch, **nachdem** der neue Akkord klingt – sonst entsteht eine Lücke.', 'bad'); return; }
        if (st.state === 'change') { if (!e.down) st.wasUp = true; else if (st.wasUp) { const dt = now() - st.tOn; this.next(st, A, dt < 1500); } } },
      next(st, A, good) { if (good) st.good++; st.prev = st.v; st.i++; A.progress(st.i / st.chs.length); A.count(`${st.good} / ${st.chs.length}`);
        if (st.i >= st.chs.length) { A.done(`✓ ${st.good} von ${st.chs.length} Wechseln sauber – so klingt es verbunden und trotzdem klar.`); return; }
        A.msg(good ? '✓ Sauber gewechselt! Nächster Akkord.' : '✓ Weiter – das ging etwas langsam, aber gut.', 'ok'); st.state = 'wait'; this.show(st, A); },
      demo(st) { const chs = st.chs, notes = []; let prev = null, peds = [];
        chs.forEach((c, i) => { const v = prev ? TH.nearest(prev, c) : TH.rootPos(c); prev = v; v.forEach(p => notes.push({ p, t: i * 1.4, e: i * 1.4 + 1.2, v: 70 })); peds.push([i * 1.4 + 0.15, i * 1.4 + 1.48]); });
        return E.guard(PIANO.play({ notes, pedals: peds }, { lights: true })); } },
    /** Tonfolge nachspielen – art: 'legato' | 'staccato' | 'gleich' | 'frei' */
    folge: {
      init(st, A) { const s = st.s; st.notes = s.notes.map(M); st.round = 0; st.rounds = s.runden || 2; this.reset(st, A); },
      reset(st, A) { st.i = 0; st.rec = []; st.good = 0; st.bad = 0; this.show(st, A); A.count(`Runde ${st.round + 1}/${st.rounds}`); },
      show(st, A) { const p = st.notes[st.i]; if (p == null) { PIANO.clearLights(); return; } const L = { [p]: 'on' }; PIANO.setLights(L);
        const lab = {}; if (st.s.finger) st.notes.forEach((q, j) => { if (j >= st.i && j < st.i + 3 && lab[q] == null) lab[q] = String(st.s.finger[j]); }); if (st.s.haende) lab[p] = (lab[p] ? lab[p] + ' ' : '') + st.s.haende[st.i]; KB.setLabels(lab);
        A.progress(st.i / st.notes.length); },
      note(st, e, A) { const s = st.s, art = s.art || 'frei';
        if (e.on) { const want = st.notes[st.i]; if (want == null) return;
          if (e.p !== want) { KB.mark(e.p, 'bad'); setTimeout(() => KB.mark(e.p, null), 400); PIANO.flash([want], 2); return; }
          const r = { p: e.p, on: e.t, off: null, v: e.v }; st.rec.push(r); const prev = st.rec[st.rec.length - 2];
          if (art === 'legato' && prev) { if (prev.off == null) { st.good++; A.msg('✓ verbunden', 'ok'); } else { const gap = Math.round(e.t - prev.off); if (gap <= 45) { st.good++; A.msg('✓ verbunden', 'ok'); } else { st.bad++; A.msg(`Lücke von ${gap} ms – halte den Ton, bis der nächste erklingt.`, 'bad'); } } }
          KB.mark(e.p, 'ok'); setTimeout(() => KB.mark(e.p, null), 250); st.i++; this.show(st, A); }
        else { const r = st.rec.find(x => x.p === e.p && x.off == null); if (!r) return; r.off = e.t; const dur = Math.round(r.off - r.on);
          if (art === 'staccato') { if (dur <= (s.maxMs || 230)) { st.good++; A.msg(`✓ kurz (${dur} ms)`, 'ok'); } else { st.bad++; A.msg(`${dur} ms – noch kürzer: tippen wie auf eine heiße Herdplatte!`, 'bad'); } }
          if (art === 'legato') { const nx = st.rec[st.rec.indexOf(r) + 1]; if (nx && r.off - nx.on > 350) { A.msg('Etwas zu lange festgehalten – loslassen, sobald der neue Ton klingt.', 'info'); } }
          if (st.i >= st.notes.length && st.rec.every(x => x.off != null)) this.end(st, A); } },
      end(st, A) { const s = st.s, art = s.art || 'frei'; let txt = '', ok = true;
        if (art === 'legato') { const n = st.notes.length - 1; ok = st.good >= Math.ceil(n * 0.7); txt = `${st.good} von ${n} Übergängen verbunden.`; }
        else if (art === 'staccato') { const n = st.notes.length; ok = st.good >= Math.ceil(n * 0.7); txt = `${st.good} von ${n} Tönen schön kurz.`; }
        else if (art === 'gleich') { const ioi = st.rec.slice(1).map((r, j) => r.on - st.rec[j].on); const c = cv(ioi); ok = c < (s.maxCv || 0.25);
          txt = `Gleichmäßigkeit: ${Math.max(0, Math.round((1 - c) * 100))} %` + (ok ? ' – sehr ruhig!' : ' – versuch, wie eine Uhr zu spielen (tick-tick-tick).'); }
        else txt = 'Geschafft!';
        st.round++; A.msg((ok ? '✓ ' : '') + txt, ok ? 'ok' : 'info');
        if (st.round >= st.rounds || (ok && st.round >= (s.minRunden || 1))) { A.done((ok ? '✓ ' : '') + txt); return; }
        A.timer(() => this.reset(st, A), 1400); },
      demo(st) { const s = st.s, art = s.art || 'frei', step = s.demoStep || 0.45;
        const notes = st.notes.map((p, j) => [p, j * step, art === 'staccato' ? 0.12 : art === 'legato' ? step + 0.05 : step * 0.9, s.demoVel ? s.demoVel[j] : 74]);
        return playDemo({ notes }); } },
    /** Laut/leise nach Muster: s.muster = ['f','p',…]; s.notes optional (sonst beliebige Taste) */
    dynamik: {
      init(st, A) { st.m = st.s.muster; st.i = 0; st.notes = st.s.notes ? st.s.notes.map(M) : null; this.show(st, A); },
      show(st, A) { const w = st.m[st.i]; if (w == null) return; A.count(`${st.i + 1} / ${st.m.length}`); A.progress(st.i / st.m.length);
        E.task('Spiel ' + st.m.map((x, j) => `<b class="${j === st.i ? 'now' : j < st.i ? 'past' : ''}" style="--c:${x === 'f' ? '#ff8f5c' : '#8fc1ff'}">${x === 'f' ? 'LAUT (f)' : 'leise (p)'}</b>`).join(' · '));
        if (st.notes) PIANO.setLights([st.notes[st.i % st.notes.length]]); },
      note(st, e, A) { if (!e.on) return; const w = st.m[st.i]; if (w == null) return; if (st.notes && e.p !== st.notes[st.i % st.notes.length]) return;
        const ok = w === 'f' ? e.v >= TK.F : e.v <= TK.P;
        if (ok) { st.i++; A.msg(`✓ ${w === 'f' ? 'kräftig' : 'zart'} (${e.v})`, 'ok'); if (st.i >= st.m.length) A.done('✓ Laut und leise – das ist Musik mit Gefühl!'); else this.show(st, A); }
        else A.msg(w === 'f' ? `Noch kräftiger (${e.v}) – mit Armgewicht, nicht nur mit dem Finger.` : `Noch leiser (${e.v}) – ganz langsam in die Taste sinken.`, 'bad'); },
      demo(st) { return playDemo({ notes: st.m.map((x, j) => [st.notes ? st.notes[j % st.notes.length] : 67, j * 0.6, 0.5, x === 'f' ? 100 : 38]) }); } },
    /** Crescendo (lauter werden) oder Decrescendo: s.n Töne, s.richtung 'auf'|'ab' */
    crescendo: {
      init(st, A) { st.vs = []; st.notes = st.s.notes ? st.s.notes.map(M) : null; st.n = st.s.n || (st.notes ? st.notes.length : 6); this.show(st, A); },
      show(st, A) { A.count(`${st.vs.length} / ${st.n}`); A.progress(st.vs.length / st.n); if (st.notes) PIANO.setLights([st.notes[st.vs.length]]); },
      note(st, e, A) { if (!e.on) return; if (st.notes && e.p !== st.notes[st.vs.length]) return; st.vs.push(e.v); this.show(st, A);
        if (st.vs.length < st.n) return; const up = st.s.richtung !== 'ab', v = st.vs, steps = v.slice(1).filter((x, j) => up ? x >= v[j] - 5 : x <= v[j] + 5).length, span = up ? v[v.length - 1] - v[0] : v[0] - v[v.length - 1];
        if (steps >= v.length - 2 && span >= 25) A.done(`✓ Schön ${up ? 'lauter geworden' : 'leiser geworden'}: ${v.join(' → ')}`);
        else { A.msg(`${v.join(' → ')} – ${span < 25 ? 'der Unterschied von Anfang zu Ende darf größer sein' : 'gleichmäßig Schritt für Schritt ' + (up ? 'lauter' : 'leiser')}. Nochmal!`, 'bad'); st.vs = []; this.show(st, A); } },
      demo(st) { const up = st.s.richtung !== 'ab', n = st.n; return playDemo({ notes: Array.from({ length: n }, (_, j) => [st.notes ? st.notes[j] : 60 + [0, 2, 4, 5, 7, 9, 11, 12][j % 8], j * 0.45, 0.4, Math.round(up ? 35 + j * 70 / (n - 1) : 105 - j * 70 / (n - 1))]) }); } },
    /** Akzent: in 4er-Gruppen ist der erste Ton betont */
    akzent: {
      init(st, A) { st.g = []; st.done = 0; st.need = st.s.gruppen || 3; st.notes = st.s.notes.map(M); this.show(st, A); },
      show(st, A) { const p = st.notes[st.g.length % st.notes.length]; PIANO.setLights({ [p]: 'on' }); A.count(`${st.done} / ${st.need} Gruppen`); KB.setLabels({ [p]: st.g.length === 0 ? '>' : '' }); },
      note(st, e, A) { if (!e.on || e.p !== st.notes[st.g.length % st.notes.length]) return; st.g.push(e.v);
        if (st.g.length < 4) { this.show(st, A); return; } const [a, ...r] = st.g, ok = a >= Math.max(...r) + 12;
        if (ok) { st.done++; A.msg(`✓ Betont: ${st.g.join(' · ')}`, 'ok'); } else A.msg(`${st.g.join(' · ')} – der **erste** Ton soll deutlich lauter sein als die anderen drei.`, 'bad');
        st.g = []; A.progress(st.done / st.need); if (st.done >= st.need) A.done('✓ Akzente sitzen – so bekommt Musik ihren Schwung.'); else this.show(st, A); },
      demo(st) { return playDemo({ notes: Array.from({ length: 8 }, (_, j) => [st.notes[j % 4], j * 0.38, 0.3, j % 4 ? 52 : 100]) }); } },
    /** Schneller Wechsel zweier Töne: Tremolo (weit), Triller (Nachbarn) – oder Tonrepetition (ein Ton) */
    wechsel: {
      init(st, A) { st.paar = st.s.paar.map(M); st.streak = []; PIANO.setLights(st.paar); A.count(''); A.msg(st.s.tipp || '', 'info'); },
      note(st, e, A) { if (!e.on) return; const s = st.s, P = st.paar; if (!P.includes(e.p)) { st.streak = []; A.progress(0); return; }
        const last = st.streak[st.streak.length - 1];
        if (last && (now() - last.t > 700 || (P.length > 1 && last.p === e.p))) st.streak = [];
        st.streak.push({ p: e.p, t: now() }); const n = st.streak.length, dur = n > 1 ? (st.streak[n - 1].t - st.streak[0].t) / 1000 : 0, rate = n > 1 ? (n - 1) / dur : 0;
        const need = s.n || 12, minRate = s.rate || 5; A.progress(n / need); A.count(`${n} Töne · ${rate.toFixed(1)} pro Sekunde`);
        if (n >= need) { if (rate >= minRate) A.done(`✓ ${n} Töne mit ${rate.toFixed(1)} pro Sekunde – ${s.lob || 'toll!'}`); else { A.msg(`Gleichmäßig, aber noch etwas schneller (Ziel: ${minRate} pro Sekunde). Locker aus dem Handgelenk!`, 'info'); st.streak = []; } } },
      demo(st) { const P = st.paar, n = 16, notes = []; for (let j = 0; j < n; j++) notes.push([P[j % P.length], j * 0.12, 0.11, 72]); return playDemo({ notes }); } },
    /** Glissando: schnell über die weißen Tasten wischen */
    glissando: {
      init(st, A) { st.run = []; const a = M(st.s.von || 'C4'), b = M(st.s.bis || 'C6'), L = []; for (let p = Math.min(a, b); p <= Math.max(a, b); p++) if (!TH.isBlack(p)) L.push(p); PIANO.setLights(L); },
      note(st, e, A) { if (!e.on) return; const r = st.run, last = r[r.length - 1], white = !TH.isBlack(e.p);
        if (!white) { st.run = []; return; }
        if (last && now() - last.t < 220) { const dir = Math.sign(e.p - last.p), step = Math.abs(e.p - last.p); if (step <= 2 && (!st.dir || dir === st.dir)) { st.dir = dir; r.push({ p: e.p, t: now() }); } else { st.run = [{ p: e.p, t: now() }]; st.dir = 0; } }
        else { st.run = [{ p: e.p, t: now() }]; st.dir = 0; }
        const n = st.run.length, need = st.s.n || 8; A.progress(n / need); A.count(n + ' Tasten');
        if (n >= need) A.done('✓ Wusch! Ein echtes Glissando.'); },
      demo(st) { const a = M(st.s.von || 'C4'), b = M(st.s.bis || 'C6'), L = []; for (let p = a; p <= b; p++) if (!TH.isBlack(p)) L.push(p); return playDemo({ notes: L.map((p, j) => [p, j * 0.045, 0.3, 70]) }); } },
    /** Vorschlag: kleiner Ton ganz kurz vor dem Hauptton. s.paare = [[vorschlag, haupt], …] */
    vorschlag: {
      init(st, A) { st.P = st.s.paare.map(([a, b]) => [M(a), M(b)]); st.i = 0; st.good = 0; this.show(st, A); },
      show(st, A) { const pr = st.P[st.i]; if (!pr) return; PIANO.setLights({ [pr[0]]: 'blink', [pr[1]]: 'on' }); KB.setLabels({ [pr[0]]: 'klein', [pr[1]]: 'HAUPT' }); A.count(`${st.i + 1} / ${st.P.length}`); A.progress(st.i / st.P.length); st.tG = null; },
      note(st, e, A) { const pr = st.P[st.i]; if (!pr || !e.on) return;
        if (e.p === pr[0]) { st.tG = e.t; return; }
        if (e.p === pr[1]) { if (st.tG == null) { A.msg('Erst den kleinen (blinkenden) Ton – ganz kurz – dann gleich den Hauptton.', 'bad'); return; }
          const dt = Math.round(e.t - st.tG); if (dt >= 15 && dt <= 200) { st.good++; A.msg(`✓ ${dt} ms dazwischen – schön knapp!`, 'ok'); } else A.msg(`${dt} ms – noch knapper: fast gleichzeitig, wie ein kleiner Stolperer.`, 'info');
          st.i++; if (st.i >= st.P.length) A.done(`✓ ${st.good} von ${st.P.length} Vorschlägen schön knapp.`); else this.show(st, A); } },
      demo(st) { const notes = []; st.P.forEach(([a, b], j) => { notes.push([a, j * 0.8, 0.07, 60], [b, j * 0.8 + 0.08, 0.6, 80]); }); return playDemo({ notes }); } },
    /** Oktaven: zwei Töne im Abstand 12 gleichzeitig */
    oktave: {
      init(st, A) { st.N = st.s.notes.map(M); st.i = 0; this.show(st, A); },
      show(st, A) { const p = st.N[st.i]; if (p == null) return; PIANO.setLights([p, p + 12]); KB.setLabels({ [p]: '1', [p + 12]: '5' }); A.count(`${st.i + 1} / ${st.N.length}`); A.progress(st.i / st.N.length); },
      note(st, e, A) { if (!e.on) return; const p = st.N[st.i]; if (p == null) return; const held = [...PIANO.held];
        if (held.includes(p) && held.includes(p + 12)) { st.i++; A.msg('✓ Oktave!', 'ok'); if (st.i >= st.N.length) A.done('✓ Oktaven klingen voll und kräftig – Hand als feste Klammer.'); else this.show(st, A); }
        else if (e.p !== p && e.p !== p + 12) { KB.mark(e.p, 'bad'); setTimeout(() => KB.mark(e.p, null), 400); } },
      demo(st) { const notes = []; st.N.forEach((p, j) => notes.push([p, j * 0.6, 0.5, 84], [p + 12, j * 0.6, 0.5, 84])); return playDemo({ notes }); } },
    /** Im Takt: zum Klick spielen. s.bpm, s.n, s.taste */
    takt: {
      init(st, A) { const s = st.s; st.p = M(s.taste || 'C4'); st.spb = 60000 / (s.bpm || 80) / PIANO.opt.speed; st.hits = 0; st.offs = []; st.t0 = now() + st.spb; st.beat = 0;
        PIANO.setLights([st.p]); A.msg('Hör auf den Klick: erst 4× zuhören, dann **auf jeden Klick** die Taste spielen.', 'info');
        A.timer(() => { const b = st.beat++; PIANO.click(b % 4 === 0); E.say && null; if (b < 4) A.count('Einzählen … ' + (4 - b)); else A.count(`Treffer: ${st.hits} / ${s.n || 12}`); }, st.spb, true);
        A.timer(() => { PIANO.click(true); st.beat = 1; A.count('Einzählen … 3'); }, 0); st.t0 = now(); },
      note(st, e, A) { if (!e.on || e.p !== st.p || st.beat < 4) return; const s = st.s, ph = (now() - st.t0) / st.spb, nearest = Math.round(ph), off = Math.round((ph - nearest) * st.spb) - (s.latenz || 0);
        if (nearest < 4) return;
        if (Math.abs(off) <= (s.toleranz || 100)) { st.hits++; st.offs.push(off); A.msg(`✓ ${off === 0 ? 'genau' : Math.abs(off) + ' ms ' + (off < 0 ? 'früh' : 'spät')}`, 'ok'); }
        else A.msg(`${Math.abs(off)} ms zu ${off < 0 ? 'früh' : 'spät'} – mitzählen: 1, 2, 3, 4 …`, 'bad');
        A.progress(st.hits / (s.n || 12)); if (st.hits >= (s.n || 12)) A.done(`✓ Im Takt! Durchschnittlich ${Math.round(avg(st.offs.map(Math.abs)))} ms daneben – sehr gut.`); } },
  };
  TK.CHECKS = CHECKS;

  /* ---------- Technik-Werkstatt (eigene Spur neben den Stufen) ---------- */
  const DEMO_SCALE = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
  const T = [
    { id: 't1', titel: 'Hand & Fingersatz', ab: 0, ziel: 'Fünftonlage, Fingernummern', schritte: [
      { t: 'sag', text: 'Bevor es um Techniken geht: die **Hand**. Stell dir vor, du hältst einen kleinen Ball – die Finger sind leicht gebogen, das Handgelenk locker. Die Finger haben Nummern: **1 = Daumen**, 2 = Zeigefinger, 3 = Mittelfinger, 4 = Ringfinger, **5 = kleiner Finger** – an beiden Händen.' },
      { t: 'zeig', text: 'Die **Fünftonlage**: Jeder Finger wohnt auf einer Taste – rechts Daumen auf C4, kleiner Finger auf G4. Die Zahlen auf der Bildschirm-Tastatur zeigen den Finger.', notes: [['C4', 0, .45], ['D4', .5, .45], ['E4', 1, .45], ['F4', 1.5, .45], ['G4', 2, .9], ['F4', 3, .45], ['E4', 3.5, .45], ['D4', 4, .45], ['C4', 4.5, .9]] },
      { t: 'technik', check: 'folge', art: 'frei', text: 'Spiel die fünf Töne hoch und wieder runter – jeder Finger bleibt über „seiner“ Taste.', notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'F4', 'E4', 'D4', 'C4'], finger: [1, 2, 3, 4, 5, 4, 3, 2, 1], runden: 1 },
      { t: 'stueck', stueck: 'morgenlicht', text: 'Dein erstes Stück in der Fünftonlage: **Morgenlicht**. Die App wartet auf dich – die Zahlen zeigen die Finger.', modus: 'warten', haende: 'r' },
      { t: 'merk', text: 'Finger **1 = Daumen … 5 = kleiner Finger**. In der **Fünftonlage** hat jeder Finger seine eigene Taste – dann muss die Hand nicht wandern.', karten: [
        { id: 'k:finger', art: 'wissen', frage: 'Welche Nummer hat der Daumen?', optionen: ['1', '5', '0'], richtig: 0, erklaer: 'Daumen = 1, kleiner Finger = 5 – an beiden Händen.' }] }] },
    { id: 't2', titel: 'Legato – gebunden', ab: 1, ziel: 'Töne nahtlos verbinden', schritte: [
      { t: 'sag', text: '**Legato** heißt „gebunden“: Ein Ton geht **nahtlos** in den nächsten über, wie beim Singen. Der Trick: Lass eine Taste erst los, **wenn** der nächste Finger schon drückt – wie beim Gehen: ein Fuß ist immer am Boden.' },
      { t: 'zeig', text: 'Hör den Unterschied: erst abgehackt … dann gebunden.', notes: [['C4', 0, .25], ['D4', .5, .25], ['E4', 1, .25], ['F4', 1.5, .25], ['G4', 2, .25], ['C4', 3, .52], ['D4', 3.5, .52], ['E4', 4, .52], ['F4', 4.5, .52], ['G4', 5, .8]] },
      { t: 'technik', check: 'folge', art: 'legato', text: 'Spiel gebunden. Ich messe die Lücke zwischen den Tönen – Ziel: **keine Lücke**.', notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'F4', 'E4', 'D4', 'C4'], finger: [1, 2, 3, 4, 5, 4, 3, 2, 1], runden: 3, minRunden: 1, demoStep: 0.5 },
      { t: 'stueck', stueck: 'abendlied', text: 'Das **Abendlied** lebt vom Legato in der rechten Hand. Erst nur rechts – die App spielt links.', modus: 'warten', haende: 'r' },
      { t: 'merk', text: '**Legato** = gebunden: die alte Taste erst loslassen, wenn die neue klingt. Keine Lücke – wie ein Fuß, der immer am Boden ist.', karten: [
        { id: 'k:legato', art: 'wissen', frage: 'Was bedeutet Legato?', optionen: ['gebunden, ohne Lücke', 'kurz und abgehackt', 'sehr laut'], richtig: 0, erklaer: 'Legato = gebunden. Gegenteil: Staccato.' }] }] },
    { id: 't3', titel: 'Staccato – kurz & spritzig', ab: 1, ziel: 'Kurze, federnde Töne', schritte: [
      { t: 'sag', text: '**Staccato** heißt „abgestoßen“: Jeder Ton ist **kurz** – als wäre die Taste eine heiße Herdplatte. In Noten steht dafür ein **Punkt** über der Note. Die Bewegung kommt locker aus dem Handgelenk.' },
      { t: 'zeig', text: 'Staccato klingt spritzig und fröhlich:', notes: [['C4', 0, .1], ['E4', .4, .1], ['G4', .8, .1], ['E4', 1.2, .1], ['C4', 1.6, .1], ['G4', 2.2, .1], ['C5', 2.6, .12]] },
      { t: 'technik', check: 'folge', art: 'staccato', text: 'Spiel jeden Ton ganz kurz. Ich zeige dir, wie viele Millisekunden die Taste unten war (Ziel: unter 230 ms).', notes: ['C4', 'E4', 'G4', 'E4', 'C4', 'D4', 'F4', 'D4', 'C4'], finger: [1, 3, 5, 3, 1, 2, 4, 2, 1], runden: 3, minRunden: 1 },
      { t: 'stueck', stueck: 'marsch', text: 'Der **Kleine Marsch** ist voller Staccato-Punkte. Erst rechts allein.', modus: 'warten', haende: 'r' },
      { t: 'merk', text: '**Staccato** = kurz und abgestoßen (Punkt über der Note). Locker aus dem Handgelenk federn.', karten: [
        { id: 'k:stacc', art: 'wissen', frage: 'Ein Punkt über der Note bedeutet …', optionen: ['Staccato – kurz spielen', 'Pedal treten', 'laut spielen'], richtig: 0 }] }] },
    { id: 't4', titel: 'Laut & leise', ab: 1, ziel: 'forte und piano', schritte: [
      { t: 'sag', text: 'Dein Klavier merkt, **wie schnell** du die Taste drückst: langsam = **leise** (*piano*, p), schnell und mit Armgewicht = **laut** (*forte*, f). Das ist die **Dynamik**. Ich zeige dir bei jedem Ton, wie stark der Anschlag war.' },
      { t: 'zeig', text: 'Gleicher Ton – erst laut, dann leise, wie ein Echo:', notes: [['G4', 0, .5, 104], ['G4', .7, .5, 36], ['C5', 1.6, .5, 104], ['C5', 2.3, .5, 36]] },
      { t: 'technik', check: 'dynamik', text: 'Spiel abwechselnd **laut** und **leise** – die Leiste zeigt deinen Anschlag.', muster: ['f', 'p', 'f', 'p', 'f', 'p'], notes: ['G4'], zeigeAnschlag: true },
      { t: 'stueck', stueck: 'echo', text: '**Echo im Tal**: Jede Zeile kommt erst laut, dann leise als Echo zurück.', modus: 'warten', haende: 'r' },
      { t: 'merk', text: '**forte (f)** = laut, **piano (p)** = leise. Die Lautstärke kommt von der **Geschwindigkeit** des Anschlags, nicht vom Drücken danach.', karten: [
        { id: 'k:fp', art: 'wissen', frage: 'Was bedeutet „p“ in den Noten?', optionen: ['piano – leise', 'Pedal', 'Pause'], richtig: 0, erklaer: 'p = piano (leise), f = forte (laut).' }] }] },
    { id: 't5', titel: 'Crescendo & Decrescendo', ab: 2, ziel: 'Allmählich lauter oder leiser', schritte: [
      { t: 'sag', text: '**Crescendo** heißt „wachsend“: Die Musik wird **Schritt für Schritt lauter**, wie ein Sonnenaufgang. **Decrescendo** ist das Gegenteil. In Noten: ein sich öffnender Keil **<** oder ein schließender **>**.' },
      { t: 'zeig', text: 'Die Tonleiter wird lauter … und wieder leiser.', notes: DEMO_SCALE.map((p, j) => [p, j * .42, .4, 32 + j * 10]).concat(DEMO_SCALE.slice().reverse().map((p, j) => [p, 3.6 + j * .42, .4, 102 - j * 10])) },
      { t: 'technik', check: 'crescendo', text: 'Spiel die Tonleiter hinauf und werde dabei **gleichmäßig lauter**.', notes: DEMO_SCALE, richtung: 'auf', zeigeAnschlag: true },
      { t: 'technik', check: 'crescendo', text: 'Und jetzt hinunter – dabei **leiser** werden.', notes: DEMO_SCALE.slice().reverse(), richtung: 'ab', zeigeAnschlag: true },
      { t: 'merk', text: '**Crescendo (<)** = allmählich lauter, **Decrescendo (>)** = allmählich leiser. Kleine, gleichmäßige Schritte.', karten: [
        { id: 'k:cresc', art: 'wissen', frage: 'Crescendo bedeutet …', optionen: ['allmählich lauter', 'plötzlich leise', 'schneller'], richtig: 0 }] }] },
    { id: 't6', titel: 'Akzente', ab: 3, ziel: 'Einen Ton betonen', schritte: [
      { t: 'sag', text: 'Ein **Akzent** (in Noten: **>** über der Note) hebt einen einzelnen Ton hervor. Betont man immer die „1“ eines Taktes, bekommt die Musik **Schwung** – man spürt den Puls.' },
      { t: 'technik', check: 'akzent', text: 'Spiel immer 4 Töne: den **ersten betont** (laut), die drei anderen leicht.', notes: ['C4', 'E4', 'G4', 'E4'], gruppen: 3, zeigeAnschlag: true },
      { t: 'merk', text: 'Ein **Akzent (>)** betont einen Ton. Betonte „Einsen“ geben dem Takt Schwung.', karten: [] }] },
    { id: 't7', titel: 'Das rechte Pedal', ab: 1, ziel: 'Haltepedal: Töne klingen weiter', schritte: [
      { t: 'sag', text: 'Dein Klavier hat **drei Pedale**. Das wichtigste ist das **rechte**: das **Haltepedal** (Sustain). Solange es unten ist, klingen alle Töne weiter – auch wenn du die Tasten loslässt. Die Ferse bleibt am Boden, der Fußballen drückt.' },
      { t: 'technik', check: 'pedal', text: 'Erst mal fühlen: Tritt das rechte Pedal dreimal ganz durch.', n: 3, zeigePedal: true },
      { t: 'zeig', text: 'Hör: erst ohne Pedal (der Akkord endet sofort) … dann mit Pedal (er schwebt weiter).', notes: [['C4', 0, .5], ['E4', 0, .5], ['G4', 0, .5], ['C4', 2, .5], ['E4', 2, .5], ['G4', 2, .5]], pedals: [[2.1, 5]] },
      { t: 'technik', check: 'pedalhalten', text: 'Jetzt du: Akkord spielen, Pedal treten, **Hände hoch** – und 2 Sekunden lauschen.', chord: '=C', sek: 2, zeigePedal: true },
      { t: 'stueck', stueck: 'inseln', text: '**Schwarze Inseln**: Das Pedal bleibt jeden Takt unten – dann verschwimmen die schwarzen Tasten zu einem Klangteppich.', modus: 'warten', haende: 'r' },
      { t: 'merk', text: 'Das **rechte Pedal** (Haltepedal) lässt die Töne weiterklingen. Ferse am Boden, Fußballen drückt.', karten: [
        { id: 'k:ped', art: 'wissen', frage: 'Was macht das rechte Pedal?', optionen: ['Töne klingen weiter', 'macht leiser', 'transponiert'], richtig: 0, erklaer: 'Rechts = Haltepedal (Sustain). Links = leiser/weicher.' }] }] },
    { id: 't8', titel: 'Pedal wechseln', ab: 2, ziel: 'Verbunden, aber nicht verschmiert', schritte: [
      { t: 'sag', text: 'Lässt man das Pedal immer unten, **verschmieren** die Akkorde ineinander. Der Profi-Trick heißt **Pedalwechsel** (Legato-Pedal): **1.** neuen Akkord anschlagen, **2.** sofort danach Pedal **kurz hoch und wieder runter**. So klingt alles verbunden – aber sauber.' },
      { t: 'zeig', text: 'Erst verschmiert (Pedal immer unten) … dann mit Pedalwechsel.', notes: [['C4', 0, 1.1], ['E4', 0, 1.1], ['G4', 0, 1.1], ['C4', 1.2, 1.1], ['F4', 1.2, 1.1], ['A4', 1.2, 1.1], ['B3', 2.4, 1.1], ['D4', 2.4, 1.1], ['G4', 2.4, 1.1], ['C4', 4.6, 1.1], ['E4', 4.6, 1.1], ['G4', 4.6, 1.1], ['C4', 5.8, 1.1], ['F4', 5.8, 1.1], ['A4', 5.8, 1.1], ['B3', 7, 1.1], ['D4', 7, 1.1], ['G4', 7, 1.1]], pedals: [[0.05, 4.2], [4.75, 5.95], [5.95, 7.15], [7.15, 8.6]] },
      { t: 'technik', check: 'pedalwechsel', text: 'Jetzt du: T – S – D – T mit Pedalwechsel.', chords: ['T', 'S', 'D', 'T'], zeigePedal: true },
      { t: 'technik', check: 'pedalwechsel', text: 'Noch eine Runde, mit den Moll-Geschwistern: C – Am – F – G – C.', chords: ['T', 'Tp', 'S', 'D', 'T'], zeigePedal: true },
      { t: 'stueck', stueck: 'abendlied', text: 'Das **Abendlied** mit beiden Händen und Pedalwechsel in jedem Takt – die Hinweise „🦶“ sagen dir, wann.', modus: 'warten', haende: 'b' },
      { t: 'merk', text: '**Pedalwechsel**: erst der neue Akkord, **dann** Pedal kurz hoch und gleich wieder runter. Verbunden, aber nicht verschmiert.', karten: [
        { id: 'k:pedw', art: 'wissen', frage: 'Wann wechselt man das Pedal?', optionen: ['direkt NACH dem Anschlag des neuen Akkords', 'vor dem neuen Akkord', 'nie'], richtig: 0, erklaer: 'Erst anschlagen, dann wechseln – so entsteht keine Lücke.' }] }] },
    { id: 't9', titel: 'Daumenuntersatz & Tonleiter', ab: 3, ziel: 'Die ganze Tonleiter mit einer Hand', schritte: [
      { t: 'sag', text: 'Eine Tonleiter hat 8 Töne – aber die Hand nur 5 Finger. Der Trick: der **Daumenuntersatz**. Rechts aufwärts: **1-2-3**, dann schlüpft der Daumen **unter** der Hand durch auf das F, und weiter **1-2-3-4-5**. Abwärts klettert der 3. Finger **über** den Daumen.' },
      { t: 'zeig', text: 'C-Dur rechts: 1 2 3 – Daumen drunter – 1 2 3 4 5, und zurück.', notes: DEMO_SCALE.map((p, j) => [p, j * .45, .43]).concat(DEMO_SCALE.slice(0, 7).reverse().map((p, j) => [p, 3.6 + j * .45, .43])) },
      { t: 'technik', check: 'folge', art: 'gleich', text: 'Spiel die Tonleiter hinauf und hinunter – **gleichmäßig wie eine Uhr**. Die Zahlen zeigen die Finger.', notes: [...DEMO_SCALE, 'B4', 'A4', 'G4', 'F4', 'E4', 'D4', 'C4'], finger: [1, 2, 3, 1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 1], runden: 3, minRunden: 1 },
      { t: 'stueck', stueck: 'treppe', text: 'Der **Treppenläufer** übt den Daumenuntersatz – erst in Vierteln, dann doppelt so schnell.', modus: 'warten', haende: 'r' },
      { t: 'merk', text: '**Daumenuntersatz**: Der Daumen schlüpft unter der Hand durch – so reicht eine Hand für die ganze Tonleiter. Ruhig und gleichmäßig.', karten: [
        { id: 'k:dus', art: 'wissen', frage: 'C-Dur rechts aufwärts: Nach Finger 3 (auf E) kommt auf F …', optionen: ['der Daumen (untergesetzt)', 'Finger 4', 'Finger 5'], richtig: 0 }] }] },
    { id: 't10', titel: 'Gebrochene Akkorde & Arpeggio', ab: 2, ziel: 'Akkordtöne nacheinander über die Oktaven', schritte: [
      { t: 'sag', text: 'Statt alle Töne zusammen zu spielen, kann man sie **nacheinander** spielen: ein **gebrochener Akkord**. Geht das über mehrere Oktaven hinauf und herunter, heißt es **Arpeggio** – wie eine Harfe.' },
      { t: 'zeig', text: 'C-Dur als Arpeggio mit Pedal:', notes: ['C3', 'G3', 'C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6'].map((p, j) => [p, j * .2, 2.4 - j * .2]), pedals: [[0.05, 2.6]] },
      { t: 'technik', check: 'folge', art: 'gleich', text: 'Spiel das Arpeggio hinauf: C – E – G – C – E – G – C. Der Daumen springt nach jedem G über.', notes: ['C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6'], finger: [1, 2, 3, 1, 2, 3, 5], runden: 2, minRunden: 1, maxCv: 0.3 },
      { t: 'stueck', stueck: 'mondnacht', text: '**Mondnacht** in a-Moll: links läuft ein Arpeggio, rechts singt die Melodie. Erst links allein!', modus: 'warten', haende: 'l' },
      { t: 'merk', text: '**Gebrochener Akkord** = Akkordtöne nacheinander. **Arpeggio** = über mehrere Oktaven, wie eine Harfe.', karten: [
        { id: 'k:arp', art: 'wissen', frage: 'Ein Arpeggio ist …', optionen: ['ein Akkord, dessen Töne nacheinander über Oktaven gespielt werden', 'ein sehr leiser Ton', 'ein Pedal'], richtig: 0 }] }] },
    { id: 't11', titel: 'Alberti-Bass', ab: 3, ziel: 'Die klassische Begleitfigur', schritte: [
      { t: 'sag', text: 'Der **Alberti-Bass** ist eine Begleitfigur, die schon Mozart liebte: Die linke Hand spielt die Akkordtöne in der Reihenfolge **tief – hoch – Mitte – hoch**. Bei C: C – G – E – G.' },
      { t: 'zeig', text: 'C – G7 – C als Alberti-Bass:', notes: ['C3', 'G3', 'E3', 'G3', 'C3', 'G3', 'E3', 'G3', 'B2', 'G3', 'F3', 'G3', 'B2', 'G3', 'F3', 'G3', 'C3', 'G3', 'E3', 'G3'].map((p, j) => [p, j * .25, .24]) },
      { t: 'technik', check: 'folge', art: 'gleich', text: 'Jetzt du mit der **linken Hand**: C – G – E – G, zweimal. Finger 5 – 1 – 3 – 1.', notes: ['C3', 'G3', 'E3', 'G3', 'C3', 'G3', 'E3', 'G3'], finger: [5, 1, 3, 1, 5, 1, 3, 1], runden: 3, minRunden: 1 },
      { t: 'stueck', stueck: 'alberti', text: 'Der **Alberti-Spaziergang** – erst die linke Hand allein.', modus: 'warten', haende: 'l' },
      { t: 'merk', text: '**Alberti-Bass**: tief – hoch – Mitte – hoch. Klingt klassisch und hält die Musik in Bewegung.', karten: [] }] },
    { id: 't12', titel: 'Tremolo', ab: 3, ziel: 'Schnelles Zittern zwischen zwei Tönen', schritte: [
      { t: 'sag', text: 'Beim **Tremolo** (italienisch „zitternd“) wechselt man **sehr schnell zwischen zwei Tönen** hin und her – meist eine Terz, Quinte oder Oktave auseinander. Das Geheimnis: Die Finger drücken kaum, die Bewegung ist ein lockeres **Drehen des Unterarms**, wie beim Türknauf-Öffnen.' },
      { t: 'zeig', text: 'So klingt ein Tremolo – erst langsam, dann schnell:', notes: Array.from({ length: 8 }, (_, j) => [j % 2 ? 'E4' : 'C4', j * .3, .28]).concat(Array.from({ length: 24 }, (_, j) => [j % 2 ? 'E4' : 'C4', 2.6 + j * .09, .09])) },
      { t: 'technik', check: 'wechsel', text: 'Spiel abwechselnd **C und E** – erst langsam, dann immer schneller. Ziel: 16 Töne mit 5 pro Sekunde.', paar: ['C4', 'E4'], n: 16, rate: 5, tipp: 'Daumen auf C, Mittelfinger auf E – und dann die Hand locker hin- und herdrehen.', lob: 'ein echtes Tremolo!' },
      { t: 'technik', check: 'wechsel', text: 'Jetzt das **Oktav-Tremolo** (kleiner Finger und Daumen): C4 – C5.', paar: ['C4', 'C5'], n: 16, rate: 4.5, tipp: 'Die Hand wie eine Klammer spannen und drehen.', lob: 'klingt wie ein Gewitter!' },
      { t: 'stueck', stueck: 'gloeckchen', text: '**Glöckchen** – ein Stück aus lauter Tremoli. Die App wartet bei jedem Tremolo, bis du einmal hin- und hergewechselt hast.', modus: 'warten', haende: 'r' },
      { t: 'merk', text: '**Tremolo** = sehr schneller Wechsel zwischen zwei Tönen. Locker aus der Unterarm-Drehung, nicht aus den Fingern.', karten: [
        { id: 'k:trem', art: 'wissen', frage: 'Woher kommt die Bewegung beim Tremolo?', optionen: ['aus der Drehung des Unterarms', 'aus dem Fuß', 'nur aus dem Daumen'], richtig: 0 }] }] },
    { id: 't13', titel: 'Triller', ab: 4, ziel: 'Nachbartöne schnell abwechseln', schritte: [
      { t: 'sag', text: 'Ein **Triller** (in Noten: **tr**) ist ein schneller Wechsel zwischen einem Ton und seinem **oberen Nachbarn** – wie ein Vogel, der zwitschert. Am besten mit Finger **2 und 3** oder **3 und 4**.' },
      { t: 'zeig', text: 'Triller auf E (mit F) – mit Abschluss:', notes: Array.from({ length: 16 }, (_, j) => [j % 2 ? 'F4' : 'E4', j * .085, .085]).concat([['D4', 1.38, .12], ['E4', 1.5, .12], ['C4', 1.65, .8]]) },
      { t: 'technik', check: 'wechsel', text: 'Triller zwischen **E und F** (Finger 2 und 3): 12 Töne mit mindestens 6 pro Sekunde.', paar: ['E4', 'F4'], n: 12, rate: 6, tipp: 'Die Finger bleiben ganz nah an den Tasten – nur kleine, leichte Bewegungen.', lob: 'wie ein Vogel!' },
      { t: 'technik', check: 'wechsel', text: 'Und mit einer schwarzen Taste: **G und A♭**.', paar: ['G4', 'G#4'], n: 12, rate: 6, lob: 'zwitschert prima!' },
      { t: 'merk', text: '**Triller (tr)** = schneller Wechsel mit dem oberen Nachbarton. Kleine Bewegungen, Finger nah an der Taste.', karten: [] }] },
    { id: 't14', titel: 'Vorschlag', ab: 4, ziel: 'Kleine Verzierung vor dem Hauptton', schritte: [
      { t: 'sag', text: 'Ein **Vorschlag** ist eine winzige Note **direkt vor** dem Hauptton – ein kleiner „Stolperer“, der der Melodie Witz gibt. Er wird **ganz kurz** gespielt, der Hauptton bekommt die Betonung. Oft rutscht man von einer schwarzen Taste auf die weiße daneben.' },
      { t: 'zeig', text: 'So klingt es:', notes: [['D#4', 0, .06, 60], ['E4', .07, .6, 84], ['F#4', .9, .06, 60], ['G4', .97, .6, 84], ['C#5', 1.8, .06, 60], ['D5', 1.87, .6, 84]] },
      { t: 'technik', check: 'vorschlag', text: 'Erst die **blinkende** (kleine) Taste ganz kurz, dann sofort die **leuchtende** Hauptnote.', paare: [['D#4', 'E4'], ['F#4', 'G4'], ['C#5', 'D5'], ['D#4', 'E4']] },
      { t: 'stueck', stueck: 'tanz', text: 'Der **Vorschlags-Tanz** steckt voller kleiner Stolperer.', modus: 'warten', haende: 'r' },
      { t: 'merk', text: 'Ein **Vorschlag** ist eine winzige Note direkt vor dem Hauptton – kurz und leicht, die Betonung liegt auf dem Hauptton.', karten: [] }] },
    { id: 't15', titel: 'Oktaven', ab: 4, ziel: 'Daumen und kleiner Finger als Klammer', schritte: [
      { t: 'sag', text: 'Eine **Oktave** sind zwei Töne mit demselben Namen, 8 weiße Tasten auseinander (C4 und C5). Daumen und kleiner Finger spannen die Hand wie eine **Klammer** – die anderen Finger bleiben locker in der Luft. Oktaven klingen **voll und kräftig**.' },
      { t: 'technik', check: 'oktave', text: 'Spiel die Oktaven nacheinander – beide Töne genau **gleichzeitig**.', notes: ['C4', 'E4', 'G4', 'C4', 'F4', 'D4', 'G4', 'C4'] },
      { t: 'stueck', stueck: 'glocken', text: '**Oktavenglocken**: Die rechte Hand läutet in Oktaven.', modus: 'warten', haende: 'r' },
      { t: 'merk', text: '**Oktave** = gleicher Ton, 8 Tasten höher. Daumen + kleiner Finger als feste Klammer, Handgelenk locker.', karten: [] }] },
    { id: 't16', titel: 'Glissando', ab: 3, ziel: 'Über die Tasten wischen', schritte: [
      { t: 'sag', text: 'Beim **Glissando** gleitet man mit dem **Fingernagel** (Rückseite des Mittelfingers oder Daumennagel) schnell über die weißen Tasten – ein Effekt wie ein Wasserfall. Nicht drücken, nur **wischen**!' },
      { t: 'zeig', text: 'Hinauf …', notes: Array.from({ length: 15 }, (_, j) => j).map(j => { const w = [0, 2, 4, 5, 7, 9, 11]; const p = 60 + 12 * Math.floor(j / 7) + w[j % 7]; return [p, j * .045, .3, 70]; }) },
      { t: 'technik', check: 'glissando', text: 'Jetzt du: von C4 aufwärts über mindestens 8 weiße Tasten – schnell und leicht.', von: 'C4', bis: 'C6', n: 8 },
      { t: 'merk', text: '**Glissando** = mit dem Fingernagel über die Tasten gleiten. Leicht wischen, nicht drücken.', karten: [] }] },
    { id: 't17', titel: 'Tonrepetition', ab: 4, ziel: 'Einen Ton schnell wiederholen', schritte: [
      { t: 'sag', text: 'Bei der **Tonrepetition** wird **derselbe Ton** schnell wiederholt – zum Beispiel für Spannung oder ein Trommel-Gefühl. Tipp: **Fingerwechsel** 3-2-1-3-2-1 auf derselben Taste, und die Taste nur halb hochkommen lassen.' },
      { t: 'zeig', text: 'So klingt es:', notes: Array.from({ length: 12 }, (_, j) => ['G4', j * .14, .1, j % 3 ? 62 : 84]) },
      { t: 'technik', check: 'wechsel', text: 'Wiederhole **G** 12-mal, mindestens 5-mal pro Sekunde.', paar: ['G4'], n: 12, rate: 5, tipp: 'Finger 3-2-1 abwechseln – wie ein kleines Trommeln.', lob: 'wie ein Trommelwirbel!' },
      { t: 'merk', text: '**Tonrepetition**: denselben Ton schnell wiederholen – am leichtesten mit wechselnden Fingern (3-2-1).', karten: [] }] },
    { id: 't18', titel: 'Übergreifen', ab: 3, ziel: 'Eine Hand kreuzt über die andere', schritte: [
      { t: 'sag', text: 'Manchmal muss eine Hand **über die andere greifen**: Die linke Hand springt über die rechte nach oben (oder umgekehrt). Das sieht spektakulär aus und ist gar nicht schwer – die Hand in einem **Bogen** heben, nicht seitlich schieben.' },
      { t: 'zeig', text: 'Rechts hält Akkorde, links springt darüber für die hohen Glockentöne:', notes: [['C3', 0, .9], ['C4', 0, 1.9], ['E4', 0, 1.9], ['G4', 0, 1.9], ['C6', 1, .9], ['G5', 2, .9], ['C3', 3, .9], ['E6', 3.5, .9]] },
      { t: 'technik', check: 'folge', art: 'frei', text: 'Spiel nacheinander: **links** tiefes C – **rechts** C4 – **links** über die Rechte hinweg C6. Die Buchstaben L/R zeigen die Hand.', notes: ['C3', 'C4', 'C6', 'G3', 'G4', 'G5', 'C3', 'E4', 'E6'], haende: ['L', 'R', 'L', 'L', 'R', 'L', 'L', 'R', 'L'], runden: 2, minRunden: 1 },
      { t: 'stueck', stueck: 'zaun', text: '**Über den Zaun**: Die linke Hand hüpft immer wieder über die rechte. Erst beide Hände im Warte-Modus.', modus: 'warten', haende: 'b' },
      { t: 'merk', text: '**Übergreifen**: Die Hand im Bogen über die andere heben – nicht schieben. Augen schon zum Ziel.', karten: [] }] },
    { id: 't19', titel: 'Im Takt bleiben', ab: 1, ziel: 'Mit dem Metronom spielen', schritte: [
      { t: 'sag', text: 'Ein **Metronom** tickt gleichmäßig wie eine Uhr. Mit ihm zu spielen ist das beste Training für ein ruhiges, sicheres Tempo. Erst zuhören und innerlich mitzählen: **1, 2, 3, 4** – dann spielen.' },
      { t: 'technik', check: 'takt', text: 'Spiel **C4** genau auf jeden Klick (Tempo 70).', taste: 'C4', bpm: 70, n: 12, toleranz: 110 },
      { t: 'technik', check: 'takt', text: 'Etwas schneller: Tempo 96.', taste: 'C4', bpm: 96, n: 12, toleranz: 100 },
      { t: 'merk', text: 'Mit dem **Metronom** üben: erst zuhören und mitzählen, dann spielen. Lieber langsam und gleichmäßig als schnell und wackelig.', karten: [] }] },
    { id: 't20', titel: 'Die anderen Pedale', ab: 4, ziel: 'Linkes und mittleres Pedal', schritte: [
      { t: 'sag', text: 'Das **linke Pedal** (*una corda*) macht den Klang **weicher und etwas leiser** – für zarte Stellen. Das **mittlere Pedal** (*Sostenuto*) hält **nur die Töne, die gerade gedrückt sind** – alles danach klingt normal.' },
      { t: 'technik', check: 'pedal2', kind: 'soft', text: 'Tritt das **linke** Pedal.', zeigePedal: false },
      { t: 'technik', check: 'pedal2', kind: 'sost', text: 'Und jetzt das **mittlere** Pedal.' },
      { t: 'merk', text: '**Links** = weicher & leiser (una corda), **Mitte** = hält nur die gerade gedrückten Töne (Sostenuto), **rechts** = hält alles (Haltepedal).', karten: [
        { id: 'k:3ped', art: 'wissen', frage: 'Welches Pedal macht den Klang weicher?', optionen: ['das linke', 'das rechte', 'das mittlere'], richtig: 0 }] }] },
  ];
  T.forEach(l => { l.k = l.k ?? 0; l.stufe = 'T'; l.technik = true; });
  root.TECHNIK = T;
  const old = root.LEKTION; root.LEKTION = id => old(id) || T.find(l => l.id === id) || null;
  root.TK = TK;
})(window);
