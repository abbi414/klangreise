/* Klangreise – Lektions-Engine: Zeigen (ich mache) → Mitspielen (wir machen) → Allein (du machst),
 * Licht-Fading, freundliche Fehlerhilfe, Hörrätsel. Alle Schritte sind async und abbrechbar. */
(function (root) {
  const $ = s => document.querySelector(s);
  const { mod } = TH;
  const sleep = ms => E.guard(new Promise(r => setTimeout(r, ms)));
  class Abbruch extends Error { constructor() { super('Abbruch'); } }
  class Sprung extends Abbruch { constructor(d) { super(); this.dir = d; } }

  const E = { pending: new Set(), handlers: new Set(), hintFn: null, againFn: null, nextFn: null, k: 0, minor: false, busy: false };
  E.Abbruch = Abbruch; E.sleep = sleep;
  /** in der Lektion einen Schritt zurück (-1) oder weiter (+1) */
  E.jump = (dir) => { if (!E.inLesson) return; const L = [...E.pending]; E.pending.clear(); E.handlers.clear(); E.hintFn = E.againFn = E.nextFn = null;
    PIANO.stopSeq(); PIANO.clearLights(); KB.clearMarks(); KB.setLabels({}); clearTimeout(E._lt); if (window.speechSynthesis) speechSynthesis.cancel(); L.forEach(r => r.rej(new Sprung(dir))); };
  /** Scheibe neben der Lektion zeigen? (nur wenn es um Akkorde geht) */
  const DISC_QUIZ = ['heim', 'nachbar', 'funktion', 'moll', 'septime'];
  E.needsDisc = (s, L) => s.disc ?? (['scheibe', 'tour'].includes(s.t) || !!(s.chords || s.chord || s.song || s.play) || (s.t === 'hoer' && DISC_QUIZ.includes(s.art)) || (s.t === 'merk' && /Scheibe/.test(s.text)) || ['bau', 'mitspiel'].includes(s.t));
  E.showDisc = (on) => { const want = on && GED.D.settings.discAuto !== false; document.body.classList.toggle('disc', want); if (window.SD && SD.svg) SD.moveTo(document.querySelector('#disc')); };
  /** Scheiben-Markierung des gerade klingenden Akkords */
  E.mark = (c, how = 'cur') => { if (window.SD && SD.svg) { SD.highlight(c ? [{ c, how }] : []); } };
  /** Promise, das bei E.abort() mit Abbruch endet */
  E.guard = (p) => new Promise((res, rej) => { const rec = { rej }; E.pending.add(rec); p.then(v => { E.pending.delete(rec); res(v); }, e => { E.pending.delete(rec); rej(e); }); });
  E.abort = () => { const L = [...E.pending]; E.pending.clear(); L.forEach(r => r.rej(new Abbruch())); E.handlers.clear(); E.hintFn = E.againFn = E.nextFn = null;
    PIANO.stopSeq(); PIANO.clearLights(); KB.clearMarks(); KB.setLabels({}); clearTimeout(E._lt); if (window.speechSynthesis) speechSynthesis.cancel(); };
  PIANO.listen('note', e => [...E.handlers].forEach(h => h(e)));
  PIANO.listen('remote', r => { toast({ hilfe: '💡 Hilfe', nochmal: '↺ Nochmal', weiter: '→ Weiter', langsamer: '🐢 langsamer' }[r]);
    if (r === 'hilfe' && E.hintFn) E.hintFn(); else if (r === 'nochmal' && E.againFn) E.againFn(); else if (r === 'weiter' && E.nextFn) E.nextFn();
    else if (r === 'langsamer') { PIANO.opt.speed = Math.max(0.5, Math.round((PIANO.opt.speed - 0.1) * 10) / 10); GED.D.settings.speed = PIANO.opt.speed; GED.save(); toast('Tempo ' + Math.round(PIANO.opt.speed * 100) + ' %'); } });

  /* ---------- Anzeige ---------- */
  function toast(t) { if (!t) return; const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1800); }
  E.toast = toast;
  /** Text mit [[Fachbegriff]] (klickbar: zeig's mir nochmal) und **fett** */
  E.fmt = (t) => String(t || '').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => `<a class="term" data-term="${a}">${b || a}</a>`).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  E.say = (t, opt = {}) => { const el = $('#say'); el.innerHTML = E.fmt(t); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); if (!opt.silent) speak(t); };
  E.task = (t) => { $('#task').innerHTML = E.fmt(t || ''); };
  E.fb = (t, cls) => { const el = $('#fb'); el.innerHTML = E.fmt(t || ''); el.className = cls || ''; };
  E.area = (html) => { const a = $('#area'); if (typeof html === 'string') a.innerHTML = html; else { a.innerHTML = ''; if (html) a.appendChild(html); } return a; };
  E.dots = (n, i) => { $('#dots').innerHTML = n ? Array.from({ length: n }, (_, j) => `<i class="${j < i ? 'd' : j === i ? 'c' : ''}"></i>`).join('') : ''; };
  function speak(t) { if (!GED.D.settings.tts || !window.speechSynthesis) return; speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => b || a).replace(/\*\*/g, '').replace(/[♯]/g, ' is').replace(/♭/g, ' es').replace(/→|–/g, ', ')); u.lang = 'de-DE'; u.rate = 0.95; speechSynthesis.speak(u); }
  /** Knöpfe unten: {again, hint, next} – je Text oder null */
  E.ctrls = (o = {}) => { const set = (id, txt) => { const b = $(id); b.style.display = txt ? '' : 'none'; if (txt) b.textContent = txt; };
    set('#bAgain', o.again); set('#bHint', o.hint); set('#bNext', o.next); };
  $('#bAgain').onclick = () => E.againFn && E.againFn(); $('#bHint').onclick = () => E.hintFn && E.hintFn(); $('#bNext').onclick = () => E.nextFn && E.nextFn();

  /** auf Knopf warten. opts: [{id, txt, cls}] im Bereich; Weiter/Nochmal unten */
  E.choose = (opts, o = {}) => E.guard(new Promise(res => {
    const box = document.createElement('div'); box.className = 'choices' + (o.big ? ' big' : '');
    opts.forEach(x => { const b = document.createElement('button'); b.className = 'ch ' + (x.cls || ''); b.innerHTML = E.fmt(x.txt); if (x.col) b.style.setProperty('--c', x.col); b.onclick = () => res(x.id); box.appendChild(b); });
    if (o.into) { o.into.appendChild(box); } else E.area(box);
  }));
  E.next = (txt = 'Weiter →', again) => E.guard(new Promise(res => { E.ctrls({ next: txt, again: again ? '↺ Nochmal' : null, hint: null });
    E.nextFn = () => { E.nextFn = null; res('weiter'); }; if (again) E.againFn = () => res('nochmal'); }));

  /* ---------- Akkorde & Abspielen ---------- */
  E.ch = (spec) => TH.parseChord(spec, E.k, E.minor);
  E.voicing = (c, prev, mode = 'near') => mode === 'root' || !prev ? TH.rootPos(c) : TH.nearest(prev, c);
  /** Gleiten sichtbar machen: gemeinsame Töne „an“, wandernde „blinken“ */
  E.glideLights = (v, prev) => { const m = {}; v.forEach(p => m[p] = prev && !prev.includes(p) ? 'blink' : 'on'); return m; };
  /** Akkordfolge vorspielen. o: {beats, bpm, arp, voice, bass, light, gap} */
  E.playChords = async (chs, o = {}) => {
    const bpm = o.bpm || 72, spb = 60 / bpm, beats = o.beats || 2, notes = []; let prev = o.prev || null, t = 0; const vs = [];
    chs.forEach(c => { c = typeof c === 'string' ? E.ch(c) : c; const v = E.voicing(c, prev, o.voice || 'near'); vs.push(v);
      if (o.arp) v.forEach((p, i) => notes.push({ t: t + i * spb * 0.5, e: t + beats * spb, p, v: 72 }));
      else v.forEach(p => notes.push({ t, e: t + beats * spb - 0.05, p, v: 74, mode: o.glide && prev && !prev.includes(p) ? 'blink' : 'on' }));
      if (o.bass) notes.push({ t, e: t + beats * spb - 0.05, p: TH.bassOf(c), v: 64, h: 'l', nolight: o.light !== 'alle' });
      prev = v; t += beats * spb + (o.gap || 0); });
    const marks = []; { let tt = 0; chs.forEach(c => { marks.push({ t: tt, c: typeof c === 'string' ? E.ch(c) : c }); tt += beats * spb + (o.gap || 0); }); }
    await E.guard(PIANO.play({ notes }, { lights: o.light !== false, onTime: o.disc === false ? null : { list: marks, cb: x => E.mark(x.c) } }));
    if (o.disc !== false && o.keepMark !== true) E.mark(null);
    return vs;
  };
  E.playNotes = (list, o = {}) => E.guard(PIANO.play({ notes: list.map(([p, t, d, v]) => ({ p, t, e: t + d, v: v || 78 })), pedals: o.pedals || [] }, { lights: o.light !== false }));
  E.playSong = (song, o = {}) => { const c = STILE.arrange(song, o); return E.guard(PIANO.play(c, { lights: true, lead: o.lead || 0, onTime: { list: c.chords, cb: x => E.mark(x.c) } })).then(r => { E.mark(null); return c; }); };

  /* ---------- Warten aufs Piano ---------- */
  /** einen Akkord greifen lassen. o: {level 0–4, voicing, prev, id, quiet, bassOk}
   *  → {errors, helped} */
  E.waitChord = (c, o = {}) => E.guard(new Promise((res) => {
    c = typeof c === 'string' ? E.ch(c) : c;
    const v = o.voicing || E.voicing(c, o.prev, o.voice || 'near'), lvl = o.level ?? 0, id = o.id || 'g:' + c.name;
    let errors = 0, inRow = 0, helped = lvl === 0, attemptBad = false, done = false;
    const full = () => PIANO.setLights(E.glideLights(v, o.glide ? o.prev : null));
    const rootKey = v.find(p => mod(p, 12) === c.r) ?? v[0];
    clearTimeout(E._lt);
    if (lvl === 0) full(); else if (lvl === 1) E._lt = setTimeout(() => { if (!done) { full(); helped = true; } }, 3000);
    else if (lvl === 2) PIANO.setLights({ [rootKey]: 'on' }); else PIANO.clearLights();
    const hint = () => { helped = true; if (lvl >= 3) { PIANO.setLights(Object.fromEntries(v.map(p => [p, 'blink']))); clearTimeout(E._lt); E._lt = setTimeout(() => !done && PIANO.clearLights(), 2500); } else full(); };
    E.hintFn = hint; E.ctrls({ hint: '💡 Hilfe', again: o.again === false ? null : '↺ Vorspielen', next: o.skip ? 'Überspringen' : null });
    E.againFn = () => { helped = true; PIANO.play({ notes: v.map((p, i) => ({ p, t: i * 0.35, e: 1.6, v: 70 })) }, { lights: true }).then(() => !done && (lvl === 0 ? full() : null)); };
    if (o.skip) E.nextFn = () => fin(true);
    const fin = (skipped) => { done = true; clearTimeout(E._lt); E.handlers.delete(h); E.hintFn = E.againFn = E.nextFn = null; res({ errors, helped, skipped: !!skipped, voicing: v }); };
    const h = (e) => {
      if (done) return;
      if (!e.on) { if (!PIANO.held.size) { attemptBad = false; KB.clearMarks(); } return; }
      if (o.lowest != null && e.p < o.lowest) return; // linke Hand / Bass ignorieren
      const held = [...PIANO.held].filter(p => o.lowest == null || p >= o.lowest);
      const m = TH.matches(held, c);
      if (m.ok && held.length >= Math.min(3, c.pcs.length)) { held.forEach(p => KB.mark(p, 'ok')); PIANO.clearLights(); inRow = 0; setTimeout(() => KB.clearMarks(), 700); fin(); return; }
      if (!c.pcs.includes(mod(e.p, 12))) {
        KB.mark(e.p, 'bad'); if (attemptBad) return; attemptBad = true; errors++; inRow++;
        if (inRow >= 2) { inRow = 0; E.fb('Ich spiel’s dir langsam vor …', 'info'); helped = true;
          PIANO.play({ notes: v.map((p, i) => ({ p, t: i * 0.55, e: 2.4, v: 66 })) }, { lights: true, speed: 0.8 }).then(() => !done && full()); }
        else PIANO.flash(v, 2);
      }
    };
    E.handlers.add(h);
  }));
  /** Tasten-Aufgabe: Töne mit Tonklasse in `pcs` drücken, bis `n` verschiedene (oder n Anschläge) */
  E.waitKeys = (pcs, o = {}) => E.guard(new Promise(res => {
    const got = new Set(); let errors = 0; const n = o.n || 1;
    const options = []; for (let p = 21; p <= 108; p++) if (pcs.includes(mod(p, 12))) options.push(p);
    if (o.light) PIANO.setLights(options.filter(p => p >= 36 && p <= 96)); else PIANO.clearLights();
    E.hintFn = () => PIANO.flash(options.filter(p => p >= 48 && p <= 84), 2); E.ctrls({ hint: '💡 Hilfe' });
    const h = e => { if (!e.on) return;
      if (pcs.includes(mod(e.p, 12))) { if (o.distinct && got.has(e.p)) return; if (o.distinctOct && [...got].some(x => Math.floor(x / 12) === Math.floor(e.p / 12))) return;
        got.add(e.p); KB.mark(e.p, 'ok'); o.onHit && o.onHit(got.size, e.p); if (got.size >= n) { E.handlers.delete(h); E.hintFn = null; setTimeout(() => { KB.clearMarks(); res({ errors }); }, 500); } }
      else { errors++; KB.mark(e.p, 'bad'); setTimeout(() => KB.mark(e.p, null), 600);
        const near = options.sort((a, b) => Math.abs(a - e.p) - Math.abs(b - e.p))[0]; if (near) PIANO.flash([near], 2); o.onMiss && o.onMiss(e.p); } };
    E.handlers.add(h);
  }));
  /** Melodie Ton für Ton: notes = [midi…], o.mode 'licht' (nächster Ton leuchtet) | 'du' (nur bei Fehlern) */
  E.waitMelody = (notes, o = {}) => E.guard(new Promise(res => {
    let i = 0, errors = 0; const show = () => { if (o.mode !== 'du' && i < notes.length) PIANO.setLights({ [notes[i]]: 'on', ...(notes[i + 1] != null && o.preview ? { [notes[i + 1]]: 'blink' } : {}) }); else PIANO.clearLights(); o.onStep && o.onStep(i); };
    E.hintFn = () => notes[i] != null && PIANO.flash([notes[i]], 2); E.ctrls({ hint: '💡 Hilfe', again: '↺ Vorspielen' });
    E.againFn = () => PIANO.play({ notes: notes.map((p, j) => ({ p, t: j * 0.45, e: j * 0.45 + 0.42, v: 74 })) }, { lights: true }).then(show);
    const h = e => { if (!e.on) return; const want = notes[i];
      if (mod(e.p, 12) === mod(want, 12) && (!o.exact || e.p === want)) { KB.mark(e.p, 'ok'); setTimeout(() => KB.mark(e.p, null), 300); i++; if (i >= notes.length) { E.handlers.delete(h); E.hintFn = E.againFn = null; PIANO.clearLights(); res({ errors }); return; } show(); }
      else { errors++; KB.mark(e.p, 'bad'); setTimeout(() => KB.mark(e.p, null), 500); PIANO.flash([want], 2); } };
    E.handlers.add(h); show();
  }));

  /* ---------- Hörrätsel (auch für Spiele und Gedächtnis-Kiste) ---------- */
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const QUIZ = {
    durmoll: { frage: 'Fröhlich oder traurig?', async run() { const root = rnd([0, 2, 4, 5, 7, 9]); const q = Math.random() < .5 ? 'maj' : 'min'; const c = TH.chord(root, q);
      const v = TH.rootPos(c); const play = () => E.playNotes(v.map((p, i) => [p, i * 0.3, 2.2 - i * 0.3]).concat(v.map(p => [p, 1.2, 1.4])), { light: false });
      return { play, opts: [{ id: 'maj', txt: '☀️ Dur – fröhlich', col: '#f2c230' }, { id: 'min', txt: '🌧 Moll – traurig', col: '#7fa3d6' }], right: q, show: v, name: c.name + (q === 'maj' ? ' (Dur)' : ' (Moll)') }; } },
    heim: { frage: 'Ist die Musik zu Hause angekommen – oder hängt sie in der Luft?', async run() { const end = rnd(['T', 'D', 'T', 'D', 'S']); const seq = ['T', 'S', 'D', end].map(x => TH.fnChord(x, E.k));
      return { play: () => E.playChords(seq, { beats: 1.6, bpm: 80, bass: true, light: false }), opts: [{ id: 'T', txt: '🏠 Zuhause – fertig' }, { id: 'x', txt: '⚡ hängt in der Luft' }], right: end === 'T' ? 'T' : 'x', showC: seq[3], name: 'Schluss auf ' + seq[3].name + ' (' + seq[3].ab + ')' }; } },
    nachbar: { frage: 'Wohin ging die Reise – Ausflug nach links oder Spannung nach rechts?', async run() { const x = rnd(['S', 'D']); const seq = ['T', x].map(f => TH.fnChord(f, E.k));
      return { play: () => E.playChords(seq, { beats: 2, bpm: 72, bass: true, light: false }), opts: [{ id: 'S', txt: '⬅ Ausflug (S, −1)', col: TH.COL.S }, { id: 'D', txt: 'Spannung (D, +1) ➡', col: TH.COL.D }], right: x, showC: seq[1], name: seq[1].name + ' = ' + seq[1].fname }; } },
    schritt: { frage: 'Halbton (Nachbartaste) oder Ganzton (eine dazwischen)?', tipp: 'Halbton = ganz kleiner Schritt, Ganzton = etwas größer. 💡 zeigt dir die zwei Tasten.', hilfe: r => 'Schau auf die Bildschirm-Tastatur: liegt zwischen den grünen Tasten noch eine Taste? Dann Ganzton.', async run() { const a = 55 + Math.floor(Math.random() * 14), d = rnd([1, 2]);
      return { play: () => E.playNotes([[a, 0, .7], [a + d, .8, 1]], { light: false }), opts: [{ id: 1, txt: 'Halbton' }, { id: 2, txt: 'Ganzton' }], right: d, show: [a, a + d], name: TH.midiName(a) + ' → ' + TH.midiName(a + d) }; } },
    takt: { frage: 'Zählst du in Dreiern (Walzer) oder in Vierern (Marsch)?', async run() { const m = rnd([3, 4]); const notes = []; const spb = 0.5;
      for (let i = 0; i < m * 4; i++) { const one = i % m === 0; notes.push([one ? 48 : 60, i * spb, spb * .8, one ? 96 : 50]); if (!one) notes.push([64, i * spb, spb * .8, 46], [67, i * spb, spb * .8, 46]); }
      return { play: () => E.playNotes(notes, { light: false }), opts: [{ id: 3, txt: '1-2-3 (Dreier)' }, { id: 4, txt: '1-2-3-4 (Vierer)' }], right: m, name: m + 'er-Takt' }; } },
    funktion: { frage: 'Welche Funktion war der zweite Akkord?', tipp: 'Erst kommt immer das Zuhause (T), dann der gesuchte Akkord.', async run(o = {}) { const pool = (o.pool || ['T', 'S', 'D', 'Tp', 'Sp', 'Dp']).filter(x => x !== 'T' || o.pool); const x = rnd(pool); const seq = ['T', x].map(f => TH.fnChord(f, E.k));
      return { play: () => E.playChords(seq, { beats: 2, bpm: 72, bass: true, light: false }), opts: pool.map(f => { const c = TH.fnChord(f, E.k); return { id: f, txt: `<b>${f}</b> – ${c.name}<br><small>${c.fname}</small>`, col: TH.COL[f] }; }), right: x, showC: seq[1], name: seq[1].name + ' = ' + seq[1].fname }; } },
    septime: { frage: 'Klingt der Akkord „glatt“ oder mit Würze (Septime)?', async run() { const r = rnd([7, 2, 9, 0, 5]); const q = rnd(['maj', 'dom7']); const c = TH.chord(r, q);
      return { play: () => E.playChords([c], { beats: 3, bpm: 60, light: false, arp: true }), opts: [{ id: 'maj', txt: 'glatt (Dreiklang)' }, { id: 'dom7', txt: 'mit Würze (Septakkord)' }], right: q, showC: c, name: c.name }; } },
    moll: { frage: 'Dur-Akkord oder Moll-Schwester?', async run() { const x = rnd(['T', 'S', 'D', 'Tp', 'Sp', 'Dp']); const c = TH.fnChord(x, E.k);
      return { play: () => E.playChords([c], { beats: 3, bpm: 60, light: false, arp: true }), opts: [{ id: 'maj', txt: 'schwarz = Dur' }, { id: 'min', txt: 'grau = Moll' }], right: c.q, showC: c, name: c.name + ' (' + c.ab + ')' }; } },
  };
  E.QUIZ = QUIZ;
  /** eine Rätselrunde: → true/false */
  E.quizRound = async (art, o = {}) => {
    const Q = QUIZ[art], r = await Q.run(o); E.task('🎧 ' + Q.frage + '<br><small class="mute">Hör zu und klick unten die Antwort – spielen musst du hier nichts. ' + (Q.tipp || '') + '</small>'); E.fb('');
    E.ctrls({ again: '↺ Nochmal hören', hint: '💡 Tipp' }); E.againFn = () => r.play();
    E.hintFn = () => { const v = r.show || (r.showC ? TH.rootPos(r.showC) : null); if (Q.hilfe) E.fb(Q.hilfe(r), 'info'); if (v) { PIANO.flash(v, 2); v.forEach(p => KB.mark(p, 'ok')); setTimeout(() => KB.clearMarks(), 1200); } };
    PIANO.clearLights(); await r.play();
    const box = document.createElement('div'); E.area(box);
    const ans = await E.choose(r.opts, { into: box, big: true });
    const ok = String(ans) === String(r.right);
    const v = r.show || (r.showC ? TH.rootPos(r.showC) : null);
    if (v) PIANO.setLights(v);
    E.fb((ok ? '✓ Richtig! ' : '✗ Nicht ganz – ') + r.name, ok ? 'ok' : 'bad');
    box.querySelectorAll('button').forEach((b, i) => { if (String(r.opts[i].id) === String(r.right)) b.classList.add('right'); else if (String(r.opts[i].id) === String(ans)) b.classList.add('wrong'); b.disabled = true; });
    if (v) await E.guard(PIANO.play({ notes: v.map(p => ({ p, t: 0, e: 1.6, v: 70 })) }, { lights: true }));
    await sleep(ok ? 700 : 1400); PIANO.clearLights(); E.againFn = E.hintFn = null;
    return ok;
  };

  /* ---------- Gedächtnis-Kiste: eine Karte abfragen ---------- */
  E.runCard = async (card, o = {}) => {
    E.k = card.k || 0; E.minor = !!card.minor; let ok = true;
    if (card.art === 'hoeren') { E.say(card.frage || QUIZ[card.quiz].frage); let good = 0; const n = card.runden || 2; for (let i = 0; i < n; i++) if (await E.quizRound(card.quiz, card)) good++; ok = good >= Math.ceil(n * 0.6); }
    else if (card.art === 'greifen') { const chs = (card.folge || [card.chord]).map(E.ch); E.say(card.frage); let prev = null, errs = 0, helped = false;
      for (const c of chs) { E.task('Spiel: **' + (card.folge ? c.name : '?') + '**'); const r = await E.waitChord(c, { level: Math.max(3, GED.level('g:' + c.name)), prev, glide: true }); errs += r.errors; helped = helped || r.helped; prev = r.voicing; }
      ok = !errs && !helped; E.fb(ok ? '✓ Sitzt!' : '✓ Geschafft – mit Hilfe. Die Karte kommt bald wieder.', ok ? 'ok' : 'info'); }
    else if (card.art === 'taste') { E.say(card.frage); const r = await E.waitKeys(card.pcs, { n: 1 }); ok = !r.errors; E.fb(ok ? '✓ Genau!' : '✓ Gefunden.', 'ok'); }
    else if (card.art === 'wissen') { E.say(card.frage); E.task('');
      const box = document.createElement('div'); E.area(box); if (card.play) { E.ctrls({ again: '▶ Anhören' }); E.againFn = () => E.playChords(card.play.map(E.ch), { beats: 1.5, bpm: 80 }); }
      const ans = await E.choose(card.optionen.map((t, i) => ({ id: i, txt: t })), { into: box, big: true }); ok = ans === card.richtig;
      box.querySelectorAll('button').forEach((b, i) => { b.disabled = true; if (i === card.richtig) b.classList.add('right'); else if (i === ans) b.classList.add('wrong'); });
      E.fb((ok ? '✓ Richtig! ' : '✗ ') + (card.erklaer || ''), ok ? 'ok' : 'bad'); }
    await sleep(900);
    return ok;
  };

  /* ---------- Lektionen ---------- */
  /** Schritt-Typen. ctx: {lesson, song (zuletzt gebaut)} */
  const STEP = {
    async sag(s) { E.say(s.text); E.task(s.task || ''); if (s.licht) PIANO.setLights(s.licht.map(x => typeof x === 'string' ? EPEN.m(x) : x)); if (s.play) await E.playChords(s.play.map(E.ch), s.opt || {}); await E.next(); PIANO.clearLights(); },
    async zeig(s) { E.say(s.text); E.task('👀 Schau und hör zu – die Tasten leuchten mit.');
      const run = async () => { if (s.notes) await E.playNotes(s.notes.map(([p, t, d, v]) => [typeof p === 'string' ? EPEN.m(p) : p, t, d, v]), { pedals: s.pedals });
        else if (s.song) await E.playSong(Object.assign({ k: E.k, minor: E.minor }, s.song, { bars: s.song.bars.map(b => [].concat(b).map(x => { const c = E.ch(x); return { r: c.r, q: c.q, rn: c.rn }; })) }), { light: s.licht || 'rechts' });
        else if (s.licht) { PIANO.setLights(s.licht.map(x => typeof x === 'string' ? EPEN.m(x) : x)); await sleep(s.dauer || 2500); PIANO.clearLights(); }
        else await E.playChords((s.chords || []).map(E.ch), s.opt || {}); };
      await run(); E.task(s.task || '');
      while (await E.next('Weiter →', true) === 'nochmal') { E.ctrls({}); await run(); } },
    async greif(s) { E.say(s.text); const c = E.ch(s.chord), id = 'g:' + c.name, n = s.n || 3, base = Math.min(GED.level(id), 2); E.mark(c);
      for (let i = 0; i < n; i++) { const lvl = s.level ?? Math.min(4, base + i);
        E.task(`Spiel **${s.zeigeName === false ? 'den Akkord' : c.name}** ${['– die Tasten leuchten', '– das Licht kommt nach 3 Sekunden', '– nur der Grundton leuchtet', '– ohne Licht (💡 = Hilfe)', '– ganz allein'][lvl]} (${i + 1}/${n})`);
        E.fb(''); const r = await E.waitChord(c, { level: lvl, voice: s.voice || 'root' });
        if (!r.errors && !r.helped && lvl >= 2) GED.setLevel(id, GED.level(id) + 1); else if (r.errors >= 2) GED.setLevel(id, GED.level(id) - 1);
        E.fb(r.errors ? '✓ Geschafft!' : ['✓ Schön!', '✓ Super!', '✓ Klasse!'][i % 3], 'ok'); await sleep(700); }
      if (c.ab) GED.learn(c.ab); },
    async folge(s) { E.say(s.text); const chs = s.chords.map(E.ch), runden = s.runden || 2, wir = s.mode === 'wir';
      const fid = 'f:' + chs.map(c => c.name).join('-');
      for (let r = 0; r < runden; r++) { let prev = null;
        const lvl = wir ? 0 : Math.min(4, (s.level ?? Math.min(GED.level(fid), 2)) + r);
        let errs = 0, helped = false;
        for (let i = 0; i < chs.length; i++) { const c = chs[i];
          E.task(`${wir ? '🤝 Wir spielen zusammen' : '🎹 Du spielst'} – Runde ${r + 1}/${runden}: ` + chs.map((x, j) => j === i ? `<b class="now" style="--c:${x.col || '#ffd27a'}">${x.name}</b>` : `<span class="${j < i ? 'past' : ''}">${x.name}</span>`).join(' → '));
          if (window.SD && SD.svg) SD.highlight([{ c, how: 'cur' }]);
          if (wir || s.bass) PIANO.tone(TH.bassOf(c), 2200, 62);
          const res = await E.waitChord(c, { level: lvl, prev, glide: (s.voice || 'near') === 'near', voice: s.voice || 'near', lowest: wir || s.bass ? 50 : null });
          errs += res.errors; helped = helped || res.helped; prev = res.voicing; }
        if (!wir) { if (!errs && !helped && lvl >= 2) GED.setLevel(fid, GED.level(fid) + 1); else if (errs >= 2) GED.setLevel(fid, GED.level(fid) - 1); }
        E.fb(errs ? '✓ Runde geschafft!' : '✓ Fehlerfrei – wunderbar!', 'ok'); await sleep(600); }
      if (window.SD && SD.svg) SD.highlight([]);
      if (s.belohnung !== false) { E.task('🎶 So klingt das zusammen:'); await E.playChords(chs, { beats: 2, bpm: 80, bass: true, voice: s.voice || 'near', glide: true }); } },
    async taste(s) { E.say(s.text); E.task(s.task || ''); const pcs = s.pcs.map(x => typeof x === 'string' ? TH.parse(x).pc : x);
      const r = await E.waitKeys(pcs, { n: s.n || 1, distinct: s.distinct, distinctOct: s.distinctOct, light: s.light, onHit: (k) => E.task((s.task || '') + `  ✓ ${k}/${s.n || 1}`) });
      E.fb(r.errors ? '✓ Gefunden!' : '✓ Genau!', 'ok'); await sleep(500); },
    async melodie(s) { E.say(s.text); const notes = s.notes.map(x => typeof x === 'string' ? EPEN.m(x) : x);
      E.task('👀 Erst zuhören …'); await E.playNotes(notes.map((p, i) => [p, i * 0.5, 0.48]));
      for (const mode of s.modes || ['licht', 'du']) { E.task(mode === 'licht' ? '🎹 Spiel mit – der nächste Ton leuchtet.' : '🎹 Jetzt allein (💡 = Hilfe).');
        const r = await E.waitMelody(notes, { mode, preview: true }); E.fb(r.errors ? '✓ Geschafft!' : '✓ Fehlerfrei!', 'ok'); await sleep(600); } },
    async hoer(s) { E.say(s.text || QUIZ[s.art].frage); let good = 0; const n = s.runden || 5;
      for (let i = 0; i < n; i++) { if (await E.quizRound(s.art, s)) good++; E.dots2 && E.dots2(i); }
      E.fb(`${good} von ${n} richtig. ${good >= n * 0.8 ? 'Dein Ohr ist super!' : 'Das Ohr lernt mit jedem Mal – kein Stress.'}`, 'ok'); await E.next(); },
    async wahl(s) { E.say(s.text); E.task(s.frage || ''); if (s.play) { E.ctrls({ again: '▶ Anhören' }); E.againFn = () => E.playChords(s.play.map(E.ch), { beats: 1.5, bpm: 80 }); }
      while (true) { const box = document.createElement('div'); E.area(box); const ans = await E.choose(s.optionen.map((t, i) => ({ id: i, txt: t })), { into: box, big: true });
        if (ans === s.richtig) { E.fb('✓ ' + (s.erklaer || 'Richtig!'), 'ok'); break; } E.fb('Noch nicht – ' + (s.tipp || 'probier’s nochmal.'), 'bad'); await sleep(500); }
      await E.next(); },
    async scheibe(s) { E.k = s.k ?? E.k; E.minor = !!s.minor; if (window.SD && SD.svg) { SD.setKey(E.k, E.minor); if (s.zeige) SD.highlight(s.zeige.map(ab => ({ ab, how: 'sug' }))); if (s.focus) SD.focus(s.focus); if (s.pfeil) s.pfeil.forEach(([a, b]) => SD.arrow(a, b)); }
      if (s.chords) { E.ctrls({ again: '▶ Anhören' }); E.againFn = () => E.playChords(s.chords.map(E.ch), { beats: 1.6, bass: true, keepMark: true }); }
      E.say(s.text); E.task(s.task || ''); if (s.spiel) { const c = E.ch(s.spiel); E.task(s.task || 'Spiel den Akkord, den du auf der Scheibe gefunden hast (💡 = Hilfe).'); await E.waitChord(c, { level: 3, voice: 'root' }); E.fb('✓ Gefunden: ' + c.name + (c.ab ? ' (' + c.ab + ')' : ''), 'ok'); await sleep(900); } else await E.next();
      if (window.SD && SD.svg) SD.highlight([]); },
    async frei(s) { E.say(s.text); await JAM.run({ chords: s.chords, style: s.style || 'ballade', scale: s.scale, save: s.speichern, title: s.titel, bpm: s.bpm }); },
    async bau(s, ctx) { E.say(s.text); const song = await BK.inline(s); if (song) ctx.song = song; },
    async labor(s) { E.say(s.text); await LABOR.run(s); },
    async spiel(s) { E.say(s.text || ''); await SPIELE.run(s.spiel, Object.assign({ inline: true }, s)); },
    async mitspiel(s, ctx) { E.say(s.text); const song = Object.assign({ k: E.k, minor: E.minor, style: 'ballade' }, s.song, { bars: s.song.bars.map(b => [].concat(b).map(x => { const c = E.ch(x); return { r: c.r, q: c.q, rn: c.rn }; })) });
      E.task('🎧 Erst anhören – die Tasten zeigen die Akkorde.'); await E.playSong(song, { light: 'rechts' });
      const r = await SPIELE.playAlong(song, { tempo: s.tempo || 0.85, loops: s.loops || 1 }); E.fb(`🎉 ${r.hit} von ${r.total} Akkorden getroffen!`, 'ok'); await E.next(); },
    /** Scheiben-Tour: Bereiche nacheinander hervorheben und erklären. s.teile = [{focus, text, chords?, zeige?}] */
    async tour(s) { E.showDisc(true); const T = s.teile || TOUR;
      for (let j = 0; j < T.length; j++) { const x = T[j]; SD.focus(x.focus || null); SD.highlight((x.zeige || []).map(ab => ({ ab, how: 'sug' })));
        E.say((s.text && j === 0 ? s.text + '\n' : '') + x.text); E.task(`🧭 Die Scheibe – ${j + 1}/${T.length}`);
        E.area(`<div class="tourbar">${T.map((_, q) => `<i class="${q < j ? 'd' : q === j ? 'c' : ''}"></i>`).join('')}</div>`);
        const play = () => E.playChords(x.chords.map(E.ch), { beats: 1.5, bpm: 80, keepMark: true });
        const r = await E.guard(new Promise(res => { E.ctrls({ next: j < T.length - 1 ? 'Weiter →' : 'Verstanden ✓', again: x.chords ? '▶ Anhören' : null, hint: j ? '← zurück' : null });
          E.nextFn = () => res(1); E.hintFn = () => res(-1); if (x.chords) { E.againFn = play; play().catch(() => {}); } }));
        PIANO.stopSeq(); if (r === -1) j -= 2; }
      SD.focus(null); SD.highlight([]); },
    async technik(s) { E.say(s.text); await TK.run(s); },
    async stueck(s) { E.say(s.text || ''); await ST.practice(ST.get(s.stueck), Object.assign({ inline: true }, s)); },
    async merk(s, ctx) { E.say('💬 ' + s.text); E.task('📌 Merksatz – landet im Spickzettel. ' + (s.karten && s.karten.length ? `${s.karten.length} neue Karte${s.karten.length > 1 ? 'n' : ''} in der Gedächtnis-Kiste.` : ''));
      (s.karten || []).forEach(c => GED.addCard(Object.assign({ lesson: ctx.lesson.id, k: ctx.lesson.k || 0, minor: !!ctx.lesson.minor }, c)));
      E.area(`<div class="merk">${E.fmt(s.text)}</div>`); await E.next('Geschafft ✓'); },
  };
  E.STEP = STEP;
  const TOUR = [
    { text: 'Das ist die **Harmonielehre-Scheibe**. Sie ist eine Landkarte für Akkorde: Sie zeigt, welche Akkorde in einer Tonart zusammenpassen – und wie weit sie vom **Zuhause** entfernt sind. Du kannst jedes Feld anklicken: dann hörst du den Akkord, und er leuchtet auf dem Klavier.' },
    { focus: 'start', zeige: ['T'], chords: ['T'], text: 'Oben zeigt der rote **START**-Pfeil auf das **Zuhause** des Liedes – hier **C**. Dreht man die Scheibe (oder wählt eine andere Tonart), steht ein anderer Akkord unter dem Pfeil.' },
    { focus: 'aussen', zeige: ['T', 'S', 'D'], chords: ['T', 'S', 'D', 'T'], text: 'Der **äußere Ring**: Die großen, **schwarz** geschriebenen Akkorde sind **Dur** (fröhlich). Nebeneinanderstehende Akkorde sind gute Nachbarn: C hat links F und rechts G.' },
    { focus: 'zw', zeige: ['Tp', 'Sp', 'Dp'], chords: ['T', 'Tp', 'S', 'Sp'], text: 'Zwischen den Dur-Akkorden stehen kleiner und **grau** die **Moll**-Akkorde (traurig) – jeweils die „Moll-Schwester“ eines Nachbarn, z. B. **Am** neben C.' },
    { focus: 'noten', zeige: ['T'], chords: ['T'], text: 'Unter jedem Akkordnamen stehen seine **drei Töne** – bei C: **C E G**. So kannst du jeden Akkord direkt ablesen und greifen.' },
    { focus: 'mitte', text: 'Der **mittlere Ring** enthält Moll-Akkorde mit demselben Grundton wie der Dur-Akkord außen (C ↔ Cm). Er wird wichtig, wenn ein Lied in **Moll** zu Hause ist (Stufe 8).' },
    { focus: 'sept', text: 'Der **innere Ring** zeigt **Septakkorde** wie G7 – Akkorde mit vier Tönen und viel Spannung. Sie wollen auf der Scheibe **einen Platz nach links** (G7 → C). Das kommt in Stufe 4.' },
    { focus: 'zahlen', zeige: ['T', 'S', 'D'], text: 'Die **Zahlen am Rand** sagen, wie weit ein Akkord vom Zuhause weg ist: **0** = Zuhause, **−1** = ein Schritt nach links, **+1** = ein Schritt nach rechts. Je größer die Zahl, desto „weiter weg“ klingt es.' },
    { focus: 'dreiecke', zeige: ['T', 'S', 'D'], text: 'Die **farbigen Dreiecke** geben den Akkorden Rollen-Namen: **T** (rot, Zuhause), **S** (gelb, Ausflug), **D** (grün, Spannung) … Was du schon gelernt hast, ist auf der Scheibe **farbig hinterlegt**.' },
  ];
  E.TOUR = TOUR;

  /** Lektion ausführen. o.onlyShow: nur die Zeigen-Teile (kurze Wiederholung) */
  E.runLesson = async (L, o = {}) => {
    E.abort(); const ctx = { lesson: L }; E.k = L.k || 0; E.minor = !!L.minor;
    if (window.SD && SD.svg) SD.setKey(E.k, E.minor);
    const steps = o.onlyShow ? L.schritte.filter(s => s.t === 'sag' || s.t === 'zeig' || s.t === 'merk') : L.schritte;
    $('#ltitle').textContent = (o.onlyShow ? 'Kurz auffrischen: ' : '') + L.titel;
    const gen = E.lessonGen = (E.lessonGen || 0) + 1; const mine = () => E.lessonGen === gen;
    E.inLesson = true; const nav = document.querySelector('#lnav'); if (nav) nav.style.display = '';
    try {
      for (let i = 0; i < steps.length;) { const s = steps[i]; E.dots(steps.length, i); E.area(''); E.fb(''); E.task(''); E.ctrls({});
        E.k = s.k ?? L.k ?? 0; E.minor = s.k != null ? !!s.minor : !!L.minor; if (window.SD && SD.svg) { SD.setKey(E.k, E.minor); SD.highlight([]); SD.focus(null); SD.clearArrows(); }
        E.showDisc(E.needsDisc(s, L)); E.stepNr = i;
        const bp = document.querySelector('#bPrev'); if (bp) bp.disabled = i === 0;
        try { await STEP[s.t](s, ctx); i++; }
        catch (e) { if (e instanceof Sprung) { i = Math.max(0, Math.min(steps.length, i + e.dir)); continue; } throw e; }
        PIANO.clearLights(); KB.clearMarks(); KB.setLabels({}); }
      E.dots(steps.length, steps.length); if (mine()) { E.inLesson = false; if (nav) nav.style.display = 'none'; }
      if (window.SD && SD.svg) { SD.focus(null); SD.highlight([]); }
      if (!o.onlyShow) { GED.finishLesson(L.id, L.lernt || []); E.say('🎉 **Lektion geschafft!** ' + (L.danach || 'Lieber kurz und gerne wieder.'));
        E.task(''); E.area(''); E.ctrls({}); await PIANO.wave(900); await PIANO.wave(700, false);
        if (ctx.song) { E.task('🎶 Dein Stück als kleine Lichtshow:'); await E.playSong(ctx.song, { light: 'alle' }); await PIANO.wave(600); } }
      return true;
    } catch (e) { if (mine()) { E.inLesson = false; if (nav) nav.style.display = 'none'; } if (e instanceof Abbruch) return false; console.error(e); E.fb('Hoppla: ' + e.message, 'bad'); return false; }
  };

  root.E = E;
})(window);
