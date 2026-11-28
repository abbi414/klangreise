/* Klangreise – Akkord-Trainer
 * Akkorde + Umkehrungen auf allen 12 Grundtönen üben – auch solche, die man noch nie gespielt hat.
 * Unbekannte Akkorde werden erst erklärt (Bauplan, Töne, Umkehrung, Finger), mit Licht gespielt und dann aus dem Kopf.
 * Jede Kombination (Grundton × Art × Umkehrung) hat ein eigenes Gedächtnis-Fach (box 0–5) in GED.D.trainer.
 */
(function (root) {
  const mod = (a, n) => ((a % n) + n) % n, $q = (el, s) => el.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = t => (root.E && E.fmt) ? E.fmt(t) : esc(t);
  const MIN = 6e4, DAY = 864e5, INT = [0, 10 * MIN, DAY, 3 * DAY, 7 * DAY, 21 * DAY];

  // zusätzliche Akkordarten (nur hier gebraucht)
  TH.Q.dim7 = TH.Q.dim7 || { s: [0, 3, 6, 9], st: [0, 2, 4, 6], suf: '°7', de: 'vermindert (Sept)' };
  TH.Q.m7b5 = TH.Q.m7b5 || { s: [0, 3, 6, 10], st: [0, 2, 4, 6], suf: 'm7♭5', de: 'halbvermindert' };

  const TYPES = [
    { q: 'maj', name: 'Dur', bild: 'hell und fröhlich', bau: 'große Terz (4) + kleine Terz (3)' },
    { q: 'min', name: 'Moll', bild: 'dunkler, traurig-schön', bau: 'kleine Terz (3) + große Terz (4)' },
    { q: 'dim', name: 'vermindert', bild: 'eng und unheimlich', bau: 'kleine Terz (3) + kleine Terz (3)' },
    { q: 'aug', name: 'übermäßig', bild: 'schwebend, wie im Traum', bau: 'große Terz (4) + große Terz (4)' },
    { q: 'sus2', name: 'sus2', bild: 'offen und luftig – weder Dur noch Moll', bau: 'große Sekunde (2) + Quarte (5) – die Terz wird durch die Sekunde ersetzt' },
    { q: 'sus4', name: 'sus4', bild: 'wartend – will sich zu Dur auflösen', bau: 'Quarte (5) + große Sekunde (2) – die Terz wird durch die Quarte ersetzt' },
    { q: 'dom7', name: '7 (Sept)', bild: 'Spannung, will weiter', bau: 'Dur-Dreiklang + kleine Septime (10 Halbtöne über dem Grundton)' },
    { q: 'maj7', name: 'maj7', bild: 'weich und jazzig', bau: 'Dur-Dreiklang + große Septime (11 Halbtöne – ein Halbton unter der Oktave)' },
    { q: 'm7', name: 'm7', bild: 'sanft, melancholisch', bau: 'Moll-Dreiklang + kleine Septime (10)' },
    { q: 'm7b5', name: 'm7♭5', bild: 'halbvermindert, suchend', bau: 'verminderter Dreiklang + kleine Septime (10)' },
    { q: 'dim7', name: '°7', bild: 'sehr gespannt – Krimi-Akkord', bau: 'drei kleine Terzen übereinander (3 + 3 + 3)' },
  ];
  const TY = Object.fromEntries(TYPES.map(t => [t.q, t]));
  const MINORISH = new Set(['min', 'dim', 'm7', 'm7b5', 'dim7']);
  const RN_MAJ = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const RN_MIN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const WHITE = [0, 2, 4, 5, 7, 9, 11];
  const ROLE = (s, q) => s === 0 ? 'Grundton' : s === 3 || s === 4 ? 'Terz' : s === 2 ? 'Sekunde' : s === 5 ? 'Quarte' : s === 6 ? 'verminderte Quinte' : s === 7 ? 'Quinte' : s === 8 ? 'übermäßige Quinte' : s === 9 ? (q === 'dim7' ? 'verminderte Septime' : 'Sexte') : 'Septime';
  const IVN = { 1: 'kleine Sekunde', 2: 'große Sekunde', 3: 'kleine Terz', 4: 'große Terz', 5: 'Quarte', 6: 'Tritonus', 7: 'Quinte', 8: 'kleine Sexte', 9: 'große Sexte' };
  const INVN = ['Grundstellung', '1. Umkehrung', '2. Umkehrung', '3. Umkehrung'];
  const FING = { r3: [[1, 3, 5], [1, 2, 5], [1, 3, 5]], l3: [[5, 3, 1], [5, 3, 1], [5, 2, 1]],
    r4: [[1, 2, 3, 5], [1, 2, 3, 5], [1, 2, 4, 5], [1, 2, 4, 5]], l4: [[5, 3, 2, 1], [5, 4, 2, 1], [5, 4, 2, 1], [5, 3, 2, 1]] };

  /* ---------- Daten ---------- */
  const DEF = { qs: ['maj', 'min'], invs: [0, 1, 2], roots: 'alle', hand: 'r', neu: 2, len: 5, pick: [], pq: 'maj', pinvs: [0], dauer: 'mittel' };
  const D = () => { const d = GED.D.trainer || (GED.D.trainer = {}); d.items = d.items || {}; d.best = d.best || {}; d.sel = d.sel || {}; for (const k in DEF) if (d.sel[k] === undefined) d.sel[k] = Array.isArray(DEF[k]) ? DEF[k].slice() : DEF[k]; return d; }; // dasselbe Objekt behalten (Auswahl-Klicks!)
  const dn = n => GED.D.settings.deNames ? TH.deName(n) : n;

  /** Aufgabe: Grundton r, Art q, Umkehrung inv */
  function item(r, q, inv) {
    const rn = (MINORISH.has(q) ? RN_MIN : RN_MAJ)[mod(r, 12)], c = TH.chord(r, q, 0, false, rn), n = c.semis.length;
    const order = [...Array(n).keys()].map(i => (i + inv) % n);
    const bassS = c.semis[inv];
    return { key: `${mod(r, 12)}|${q}|${inv}`, r: mod(r, 12), q, inv, c, n, name: dn(c.name), notes: order.map(i => dn(c.notes[i])), roles: order.map(i => ROLE(c.semis[i], q)),
      bassPc: mod(r + bassS, 12), invTxt: inv ? `${INVN[inv]} – ${ROLE(bassS, q)} (${dn(c.notes[inv])}) unten` : 'Grundstellung – Grundton unten' };
  }
  /** Tasten für die Anzeige: unterster Ton im Bereich der Hand */
  function voicing(it, hand) {
    const v = it.c.semis.map(s => it.r + s); for (let i = 0; i < it.inv; i++) v.push(v.shift() + 12);
    const lo = hand === 'l' ? 48 : 60, k = Math.floor((v[0] - lo) / 12); return v.map(x => x - 12 * k);
  }
  const fingers = (it, hand) => (FING[(hand === 'l' ? 'l' : 'r') + (it.n >= 4 ? 4 : 3)] || [])[it.inv] || [];
  function check(ps, it) {
    if (!ps.length) return null; const s = [...ps].sort((a, b) => a - b), pcs = new Set(s.map(p => mod(p, 12)));
    const missing = it.c.pcs.filter(p => !pcs.has(p)), extra = [...pcs].filter(p => !it.c.pcs.includes(p));
    return { ok: !missing.length && !extra.length && mod(s[0], 12) === it.bassPc, missing, extra, bassOk: mod(s[0], 12) === it.bassPc, bass: s[0], full: pcs.size >= it.c.pcs.length };
  }
  const stat = it => D().items[it.key];
  const state = s => !s ? 'neu' : s.box >= 4 ? 'sicher' : s.box >= 2 ? 'gut' : 'lernen';
  function record(it, r) {
    const d = D(), s = d.items[it.key] || (d.items[it.key] = { seen: 0, ok: 0, bad: 0, box: 0, due: 0, ms: null, first: Date.now() });
    const clean = r.ok && !r.help && !r.errors && !r.skipped;
    s.seen++; s.last = Date.now();
    if (clean) { s.ok++; s.box = Math.min(5, s.box + 1); s.ms = s.ms ? Math.round(s.ms * 0.6 + r.ms * 0.4) : Math.round(r.ms); }
    else { s.bad++; s.box = Math.max(1, s.box - (s.box >= 3 ? 2 : 1)); }
    s.due = Date.now() + INT[s.box]; GED.save(); return clean;
  }
  function pool(sel = D().sel) {
    const roots = sel.roots === 'weiss' ? WHITE : sel.roots === 'schwarz' ? [1, 3, 6, 8, 10] : [...Array(12).keys()];
    const out = []; sel.qs.forEach(q => roots.forEach(r => sel.invs.forEach(inv => { if (inv < TH.Q[q].s.length) out.push(item(r, q, inv)); }))); return out;
  }
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /** Runde zusammenstellen: fällige/schwache zuerst, dann eine Handvoll neue, Rest: lange nicht gespielt */
  function pickRound(sel = D().sel) {
    const P = pool(sel), now = Date.now(), N = sel.len || 10;
    const seen = P.filter(stat), fresh = shuffle(P.filter(it => !stat(it)));
    const due = seen.filter(it => stat(it).due <= now).sort((a, b) => stat(a).box - stat(b).box || stat(a).due - stat(b).due);
    const rest = seen.filter(it => stat(it).due > now).sort((a, b) => stat(a).last - stat(b).last);
    const nNew = Math.min(sel.neu, fresh.length);
    let L = due.slice(0, N - nNew); L = L.concat(fresh.slice(0, Math.max(nNew, N - L.length - rest.length)).slice(0, N - L.length));
    L = L.concat(rest.slice(0, N - L.length)); L = shuffle(L.slice(0, N));
    for (let i = 1; i < L.length; i++) if (L[i].r === L[i - 1].r && L[i].q === L[i - 1].q) { const j = L.findIndex((x, k) => k > i && !(x.r === L[i - 1].r && x.q === L[i - 1].q)); if (j > 0) [L[i], L[j]] = [L[j], L[i]]; }
    return L;
  }

  /* ---------- Spielen & Prüfen ---------- */
  class Stop extends Error {}
  const TR = { TYPES, item, voicing, check, pool, pickRound, record, D, Stop };
  let A = null; // aktive Bühne {el, cancel, help, hear, skip}
  let cur = null; const pianoHeld = new Set(), picked = new Set();
  PIANO.listen('note', e => { if (e.src !== 'screen') { if (e.on) pianoHeld.add(e.p); else pianoHeld.delete(e.p); } if (cur) cur(e); });
  const live = my => A && A.tok === my;
  const sleep = (ms, my) => new Promise((res, rej) => setTimeout(() => live(my) ? res() : rej(new Stop()), ms));
  const hearIt = (v, arp = true) => PIANO.play({ notes: v.map((p, i) => ({ p, t: arp ? i * 0.28 : 0, e: (arp ? v.length * 0.28 : 0) + 1.3, v: 70 })) }, { lights: false });

  function noteHint(n) { // Hilfe für ungewohnte Namen: E♭, F♯, B♭♭ …
    const bare = n.replace(/[♭♯𝄪]/g, ''); if (n === bare) return '';
    const L = GED.D.settings.deNames ? { H: 'B' }[bare] || bare : bare;
    if (/♭♭|𝄪/.test(n) || /^(E♯|B♯|H♯|C♭|F♭)$/.test(n)) return `${n} klingt wie ${dn(TH.pcName(mod(TH.parse(n.replace(/^H/, 'B')).pc, 12)))}`;
    return `${n} = schwarze Taste ${/♭/.test(n) ? 'links' : 'rechts'} neben ${dn(L)}`;
  }

  /** Auf den Akkord warten. o: {light: 0 = nichts, 1 = Basston, 2 = alle; hand; above/below: Basston höher/tiefer als …} */
  function waitPlay(it, o = {}) {
    const my = A.tok, hand = o.hand || D().sel.hand, v = voicing(it, hand);
    return new Promise((res, rej) => {
      let help = 0, errors = 0, bad = false, done = false; const t0 = performance.now();
      picked.clear(); KB.clearMarks();
      const fg = fingers(it, hand);
      const paint = () => { const lv = Math.max(o.light || 0, help >= 3 ? 2 : help >= 2 ? 1 : 0);
        const L = {}; if (lv >= 2) v.forEach(p => L[p] = 'on'); else if (lv === 1) L[v[0]] = 'blink'; PIANO.setLights(L);
        const lab = {}; if (lv >= 2 || o.labels) v.forEach((p, i) => lab[p] = it.notes[i] + (fg[i] ? ' ' + fg[i] : '')); else if (lv === 1) lab[v[0]] = it.notes[0]; KB.setLabels(lab); };
      const msg = (t, cls = '') => { const m = $q(A.el, '.trmsg'); if (m) { m.className = 'trmsg ' + cls; m.innerHTML = fmt(t); } };
      const helpTxt = () => { const h = $q(A.el, '.trhelp'); if (!h) return;
        if (help >= 1) h.innerHTML = fmt(`Töne von unten nach oben: **${it.notes.join(' – ')}**` + (help >= 2 ? ' · der unterste Ton blinkt' : '') + (help >= 3 ? ' · jetzt leuchten alle' : '') + (it.notes.map(noteHint).filter(Boolean).length ? `<br><small>${it.notes.map(noteHint).filter(Boolean).join(' · ')}</small>` : '')); else h.innerHTML = ''; };
      paint(); helpTxt();
      const fin = r => { if (done) return; done = true; cur = null; A.help = A.hear = A.skip = null; KB.setLabels({}); res(Object.assign({ ms: performance.now() - t0, errors, help, voicing: v }, r)); };
      A.cancel = () => { if (done) return; done = true; cur = null; PIANO.clearLights(); KB.setLabels({}); KB.clearMarks(); rej(new Stop()); };
      A.help = () => { help = Math.min(3, help + 1); paint(); helpTxt(); };
      A.hear = () => { help = Math.max(help, 1); helpTxt(); hearIt(v).then(() => !done && paint()); };
      A.skip = () => { PIANO.flash(v, 2); fin({ ok: false, skipped: true }); };
      cur = e => {
        if (done) return;
        if (e.src === 'screen') { if (!e.on) return; if (picked.has(e.p)) { picked.delete(e.p); KB.mark(e.p, null); } else { picked.add(e.p); KB.mark(e.p, 'sel'); } }
        else if (!e.on) { if (!pianoHeld.size) { bad = false; KB.clearMarks(); } return; }
        const all = [...new Set([...pianoHeld, ...picked])], ch = check(all, it); if (!ch) return;
        if (ch.ok) {
          if (o.above != null && ch.bass <= o.above) { if (!bad) { bad = true; msg(`Richtiger Akkord – aber **höher** als eben, bitte (die Leiter geht hinauf).`, 'info'); } return; }
          if (o.below != null && ch.bass >= o.below) { if (!bad) { bad = true; msg(`Richtiger Akkord – aber **tiefer** als eben, bitte (die Leiter geht hinunter).`, 'info'); } return; }
          all.forEach(p => KB.mark(p, 'ok')); PIANO.clearLights(); setTimeout(() => KB.clearMarks(), 600); picked.clear(); fin({ ok: true, played: all }); return; }
        const wrong = ch.extra.length ? all.filter(p => ch.extra.includes(mod(p, 12))) : [];
        wrong.forEach(p => KB.mark(p, 'bad'));
        if (!ch.full && !ch.extra.length) return; // noch nicht fertig gegriffen
        if (bad) return; bad = true; errors++;
        if (ch.extra.length) msg(`Nicht im Akkord: **${[...new Set(wrong.map(p => dn(TH.pcName(p))))].join(', ')}**` + (help ? ` – gesucht sind ${it.notes.join(' · ')}` : ' – tipp auf 💡, wenn du Hilfe brauchst.'), 'bad');
        else if (!ch.bassOk) msg(`Die Töne stimmen – aber unten liegt **${dn(TH.pcName(ch.bass))}**. Für die ${it.invTxt.split(' – ')[0]} muss **${it.notes[0]}** der unterste Ton sein.`, 'bad');
        if (picked.size && !ch.ok) setTimeout(() => { if (!done) { picked.clear(); KB.clearMarks(); bad = false; } }, 1400);
      };
    });
  }

  /* ---------- Bühne ---------- */
  function stage(host, title) {
    TR.stop(); const tok = Math.random();
    host.innerHTML = `<div class="trs"><div class="trtop"><b>${esc(title)}</b><span class="trprog"></span><button data-a="end">⏹ Beenden</button></div>
      <div class="trset"></div><div class="trbody"><div class="trname"></div><div class="trinv"></div><div class="trinfo"></div><div class="trhelp"></div><div class="trmsg"></div></div>
      <div class="row trbtn"><button data-a="help">💡 Hilfe</button><button data-a="hear">▶ Anhören</button><button data-a="skip">Überspringen</button><button class="primary" data-a="go" style="display:none">Weiter →</button></div></div>`;
    A = { tok, el: host.firstChild }; if (TR.host) TR.host.classList.add('trrun'); scrollTo({ top: 0 });
    const b = a => $q(A.el, `[data-a=${a}]`);
    b('end').onclick = () => TR.stop(true); b('help').onclick = () => A.help && A.help(); b('hear').onclick = () => A.hear && A.hear(); b('skip').onclick = () => A.skip && A.skip();
    return tok;
  }
  const set = (sel, html) => { const e = A && $q(A.el, sel); if (e) e.innerHTML = html; };
  const showTask = (it, extra = '') => { set('.trname', esc(it.name) + `<small> ${esc(TY[it.q].name)}</small>`); set('.trinv', esc(it.invTxt)); set('.trinfo', extra); set('.trhelp', ''); set('.trmsg', ''); };
  const btns = on => A && ['help', 'hear', 'skip'].forEach(a => { const e = $q(A.el, `[data-a=${a}]`); if (e) e.style.display = on ? '' : 'none'; });
  /** auf „Weiter“ (Knopf, Fußschalter-Weiter oder ein beliebiger Ton) warten */
  function waitGo(label = 'Weiter →', my) {
    return new Promise((res, rej) => { const g = $q(A.el, '[data-a=go]'); g.textContent = label; g.style.display = ''; btns(false);
      const ok = () => { if (cur === h) cur = null; g.style.display = 'none'; btns(true); live(my) ? res() : rej(new Stop()); };
      const h = e => { if (e.on && e.src !== 'screen') ok(); }; g.onclick = ok; cur = h;
      A.cancel = () => { cur = null; rej(new Stop()); }; });
  }
  TR.stop = (show) => { if (TR.host) TR.host.classList.remove('trrun'); if (A) { const a = A; A = null; a.cancel && a.cancel(); } cur = null; PIANO.clearLights(); KB.setLabels({}); KB.clearMarks(); if (show && TR.host) TR.render(TR.host); };

  const endView = () => { TR.stop(); if (TR.host) TR.host.classList.add('trrun'); scrollTo({ top: 0 }); };

  /** Einführung für einen (noch) unbekannten Akkord: erklären → anhören → mit Licht → aus dem Kopf */
  async function learn(it, my, hand) {
    const t = TY[it.q], ivs = []; const v = voicing(it, hand);
    for (let i = 1; i < v.length; i++) ivs.push(v[i] - v[i - 1]);
    const rootPos = item(it.r, it.q, 0);
    let txt = `Bauplan vom Grundton aus: ${t.bau} – klingt ${t.bild}. In Grundstellung: **${rootPos.notes.join(' – ')}**.`;
    if (it.inv) txt += `<br>**${INVN[it.inv]}**: Nimm die Grundstellung und leg ${it.inv === 1 ? 'den untersten Ton' : `die untersten ${it.inv} Töne`} (${rootPos.notes.slice(0, it.inv).join(', ')}) eine Oktave höher. Jetzt liegt die **${it.roles[0]} ${it.notes[0]}** unten.`;
    txt += `<br>Von unten nach oben: **${it.notes.join(' – ')}**, Abstände ${ivs.map(x => `${x} (${IVN[x] || x + ' Halbtöne'})`).join(' + ')}.`;
    const fg = fingers(it, hand), hints = it.notes.map(noteHint).filter(Boolean);
    if (hints.length) txt += `<br>${hints.join(' · ')}`;
    const short = `🌱 **Neu:** ${it.notes.join(' – ')}` + (fg.length ? ` · Finger ${fg.join('-')}` : '');
    showTask(it, fmt(short) + `<details class="trmore"><summary>Wie ist der Akkord gebaut?</summary><div>${fmt(txt)}</div></details>`);
    PIANO.setLights(Object.fromEntries(v.map(p => [p, 'on']))); KB.setLabels(Object.fromEntries(v.map((p, i) => [p, it.notes[i] + (fg[i] ? ' ' + fg[i] : '')])));
    const k = v.length * 0.28 + 0.3; // vorspielen (gebrochen, dann zusammen) – du darfst sofort mitspielen
    PIANO.play({ notes: v.map((p, i) => ({ p, t: i * 0.28, e: k - 0.05, v: 70 })).concat(v.map(p => ({ p, t: k, e: k + 1.4, v: 70 }))) }, { lights: false }).catch(() => {});
    let lvl = 2, streak = 0, r2 = null, n = 0;
    while (streak < 2 && n < 10) { n++;
      set('.trmsg', fmt(`🔂 ${n}. Mal · ${['ohne Licht', 'nur der unterste Ton blinkt', 'mit Licht'][lvl]}`));
      const r = await waitPlay(it, { light: lvl, labels: lvl === 2, hand }); r2 = r;
      const clean = r.ok && !r.help && !r.errors && !r.skipped;
      if (clean) { if (lvl) lvl--; else streak++; } else { streak = 0; lvl = Math.min(2, lvl + 1); }
      set('.trmsg', fmt(clean ? '✓' : 'Gleich nochmal – mit mehr Licht.'), clean ? 'ok' : 'info'); await sleep(clean ? 300 : 800, my); }
    set('.trinfo', '');
    const d = D(), s = d.items[it.key] || (d.items[it.key] = { seen: 0, ok: 0, bad: 0, box: 0, due: 0, ms: null, first: Date.now() });
    s.seen++; s.last = Date.now(); s.box = 1; s.due = Date.now() + INT[1]; if (r2.ok && !r2.help) s.ok++; else s.bad++; GED.save();
    return r2;
  }

  /** Gemischte Runde / Neue entdecken */
  TR.round = async (host, mode = 'mix', only) => {
    const sel = D().sel, hand = sel.hand;
    let L = only ? only : mode === 'neu' ? shuffle(pool().filter(it => !stat(it))).slice(0, Math.max(1, Math.min(5, sel.neu || 3))) : pickRound();
    if (!L.length) { E.toast(mode === 'neu' ? 'Alle Akkorde deiner Auswahl hast du schon kennengelernt – nimm mehr Arten oder Umkehrungen dazu!' : 'Wähl erst Akkordarten und Umkehrungen aus.'); return; }
    const my = stage(host, mode === 'neu' ? '🌱 Neue Akkorde entdecken' : '🎯 Gemischte Runde'); const res = [];
    try {
      for (let i = 0; i < L.length; i++) { const it = L[i]; set('.trprog', `${i + 1} / ${L.length}`);
        if (!stat(it)) { const r = await learn(it, my, hand); res.push({ it, ok: r.ok && !r.help && !r.errors, neu: true }); set('.trmsg', fmt(r.ok && !r.help && !r.errors ? '✓ Aus dem Kopf – stark!' : '✓ Geschafft – kommt bald wieder.'), 'ok'); await sleep(800, my); continue; }
        showTask(it);
        const r = await waitPlay(it, { hand }); const clean = record(it, r); res.push({ it, ok: clean, ms: r.ms });
        set('.trmsg', fmt(r.skipped ? `Das war **${it.notes.join(' – ')}**` : clean ? `✓ ${(r.ms / 1000).toFixed(1)} s` : `✓ Richtig${r.help ? ' (mit Hilfe)' : ''}`), r.skipped ? 'info' : 'ok');
        await sleep(r.skipped ? 1400 : clean ? 300 : 800, my);
      }
      summary(host, res, mode);
    } catch (e) { if (!(e instanceof Stop) && !(e instanceof E.Abbruch)) console.error(e); }
  };
  function summary(host, res, mode) {
    endView(); const ok = res.filter(r => r.ok).length, neu = res.filter(r => r.neu).length, weak = res.filter(r => !r.ok).map(r => r.it);
    host.innerHTML = `<div class="trs"><div class="trtop"><b>Auswertung</b></div><div class="trbody"><div class="trname">${ok} / ${res.length}<small> sauber aus dem Kopf</small></div>
      <p>${neu ? `🌱 ${neu} neue${neu === 1 ? 'r' : ''} Akkord${neu === 1 ? '' : 'e'} kennengelernt. ` : ''}${weak.length ? 'Noch wackelig: ' + weak.map(it => `<b>${esc(it.name)}</b> <small>(${esc(INVN[it.inv])})</small>`).join(', ') + ' – die kommen in der nächsten Runde zuerst.' : 'Alles sicher – super!'}</p></div>
      <div class="row trbtn"><button class="primary big" data-a="again">🎯 Nächste Runde</button>${weak.length ? '<button data-a="weak">🔁 Nur die wackeligen</button>' : ''}<button data-a="back">Zur Übersicht</button></div></div>`;
    $q(host, '[data-a=again]').onclick = () => TR.round(host, mode);
    const w = $q(host, '[data-a=weak]'); if (w) w.onclick = () => TR.round(host, 'mix', weak);
    $q(host, '[data-a=back]').onclick = () => TR.render(TR.host);
  }

  /** 60-Sekunden-Sprint: so viele wie möglich, ohne Licht */
  TR.sprint = async (host) => {
    const P = pool(); if (!P.length) return; const seen = P.filter(stat); const src = seen.length >= 4 ? seen : P;
    const my = stage(host, '⚡ 60-Sekunden-Sprint'); const key = D().sel.qs.join('+') + '/' + D().sel.invs.join('') + '/' + D().sel.roots; let n = 0, last = null;
    try {
      showTask({ name: 'Bereit?', q: 'maj', invTxt: 'Ohne Licht, so viele Akkorde wie möglich in 60 Sekunden. Hilfe kostet nichts, zählt aber nicht.' });
      set('.trname', 'Bereit?'); await waitGo('▶ Los!', my);
      const end = Date.now() + 60000; const tick = setInterval(() => { if (!live(my)) return clearInterval(tick); const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); set('.trprog', `⏱ ${s} s · ✓ ${n}`); if (s <= 0) { clearInterval(tick); A.cancel && A.cancel(); } }, 250);
      while (Date.now() < end) { let it; do it = src[Math.floor(Math.random() * src.length)]; while (src.length > 1 && last && it.key === last.key); last = it;
        showTask(it); let r; try { r = await waitPlay(it, {}); } catch (e) { if (live(my) && Date.now() >= end) break; throw e; }
        if (stat(it)) record(it, r); if (r.ok && !r.help && !r.errors) n++; }
      const best = D().best[key] || 0; if (n > best) { D().best[key] = n; GED.save(); }
      endView(); host.innerHTML = `<div class="trs"><div class="trtop"><b>⚡ Sprint vorbei</b></div><div class="trbody"><div class="trname">${n}<small> Akkorde in 60 s</small></div><p>${n > best ? '🏆 Neuer Rekord!' : `Rekord: ${best}`}</p></div>
        <div class="row trbtn"><button class="primary big" data-a="again">⚡ Nochmal</button><button data-a="back">Zur Übersicht</button></div></div>`;
      $q(host, '[data-a=again]').onclick = () => TR.sprint(host); $q(host, '[data-a=back]').onclick = () => TR.render(TR.host);
    } catch (e) { if (!(e instanceof Stop)) console.error(e); }
  };

  /** Umkehrungs-Leiter: ein Akkord, alle Umkehrungen hinauf und wieder hinunter */
  TR.leiter = async (host, r, q) => {
    const sel = D().sel; if (r == null) { const P = pool().filter(it => it.inv === 0); if (!P.length) return; const w = P.sort((a, b) => ((stat(a) || {}).box ?? -1) - ((stat(b) || {}).box ?? -1)); const pickI = w.slice(0, Math.min(6, w.length)); const x = pickI[Math.floor(Math.random() * pickI.length)]; r = x.r; q = x.q; }
    const n = TH.Q[q].s.length, up = [...Array(n).keys(), 0], steps = up.map((inv, i) => ({ inv, dir: i ? 1 : 0 })).concat(up.slice(0, -1).reverse().map(inv => ({ inv, dir: -1 })));
    const my = stage(host, '🔁 Umkehrungs-Leiter'); let prev = null;
    try {
      const it0 = item(r, q, 0); showTask(it0, fmt(`Alle Lagen hinauf und wieder hinunter.`) + `<details class="trmore"><summary>Wie geht das?</summary><div>${fmt(`Grundstellung → 1. Umkehrung → 2. Umkehrung${n > 3 ? ' → 3. Umkehrung' : ''} → Grundstellung eine Oktave höher – und zurück. Bei jeder Umkehrung wandert der unterste Ton nach oben.`)}</div></details>`);
      await waitGo('▶ Los', my);
      for (let i = 0; i < steps.length; i++) { const st = steps[i], it = item(r, q, st.inv); set('.trprog', `${i + 1} / ${steps.length}`);
        showTask(it, fmt(st.dir > 0 ? '⬆ eine Lage höher' : st.dir < 0 ? '⬇ eine Lage tiefer' : 'Start: ganz normal, Grundton unten'));
        const known = stat(it);
        const res = await waitPlay(it, { light: known ? 0 : 1, above: st.dir > 0 ? prev : null, below: st.dir < 0 ? prev : null, hand: sel.hand });
        if (sel.invs.includes(st.inv) && i < n) record(it, res);
        prev = res.played ? Math.min(...res.played) : null; set('.trmsg', fmt('✓'), 'ok'); await sleep(200, my); }
      endView(); host.innerHTML = `<div class="trs"><div class="trtop"><b>🔁 Leiter geschafft</b></div><div class="trbody"><div class="trname">${esc(it0.name)}<small> in allen Lagen</small></div><p>Merke: Die Töne bleiben gleich – nur die Reihenfolge von unten nach oben ändert sich.</p></div>
        <div class="row trbtn"><button class="primary big" data-a="again">🔁 Anderer Akkord</button><button data-a="same">Nochmal ${esc(it0.name)}</button><button data-a="back">Zur Übersicht</button></div></div>`;
      $q(host, '[data-a=again]').onclick = () => TR.leiter(host); $q(host, '[data-a=same]').onclick = () => TR.leiter(host, r, q); $q(host, '[data-a=back]').onclick = () => TR.render(TR.host);
    } catch (e) { if (!(e instanceof Stop)) console.error(e); }
  };


  /* ---------- Gezielt üben: einüben (mehrmals hintereinander, Licht geht nach und nach aus) → abwechseln ----------
   * Höchstens 3 Akkorde gleichzeitig im Spiel. Ein neuer kommt erst dazu, wenn alle im Spiel 3× hintereinander
   * ohne Licht sauber saßen. Wer sitzt, macht Platz und kommt ab und zu als Wiederholung zurück. */
  const DAUER = { kurz: { n: 20, txt: 'kurz', min: '≈ 3 Min.' }, mittel: { n: 40, txt: 'mittel', min: '≈ 6 Min.' }, lang: { n: 70, txt: 'lang', min: '≈ 10 Min.' } };
  const LVTXT = ['ohne Licht', 'nur der unterste Ton blinkt', 'mit Licht'];
  const ZIEL = 3, MAXSET = 3;
  function explainHtml(it, hand) {
    const t = TY[it.q], v = voicing(it, hand), ivs = []; for (let i = 1; i < v.length; i++) ivs.push(v[i] - v[i - 1]);
    const rp = item(it.r, it.q, 0), fg = fingers(it, hand), hints = it.notes.map(noteHint).filter(Boolean);
    let txt = `Bauplan vom Grundton aus: ${t.bau} – klingt ${t.bild}. In Grundstellung: **${rp.notes.join(' – ')}**.`;
    if (it.inv) txt += `<br>**${INVN[it.inv]}**: leg ${it.inv === 1 ? 'den untersten Ton' : `die untersten ${it.inv} Töne`} (${rp.notes.slice(0, it.inv).join(', ')}) eine Oktave höher – jetzt liegt die **${it.roles[0]} ${it.notes[0]}** unten.`;
    txt += `<br>Abstände von unten: ${ivs.map(x => `${x} (${IVN[x] || x + ' Halbtöne'})`).join(' + ')}.`; if (hints.length) txt += `<br>${hints.join(' · ')}`;
    return fmt(`**${it.notes.join(' – ')}**` + (fg.length ? ` · Finger ${fg.join('-')}` : '')) + `<details class="trmore"><summary>Wie ist der Akkord gebaut?</summary><div>${fmt(txt)}</div></details>`;
  }
  const shortName = it => it.name + (it.inv ? ` <small>${it.inv}.U</small>` : '');
  TR.ueben = async (host, given) => {
    const sel = D().sel, hand = sel.hand, dauer = DAUER[sel.dauer] || DAUER.mittel;
    const invs = sel.pinvs.slice().sort(), items = given ? given.slice() : [];
    if (!given) invs.forEach(inv => sel.pick.forEach(k => { const [r, q] = k.split('|'); if (inv < TH.Q[q].s.length) items.push(item(+r, q, inv)); }));
    if (!items.length) { E.toast('Wähl zuerst oben die Akkorde aus, die du üben willst (z. B. C und D).'); return; }
    const S = items.map(it => { const s = stat(it), known = s && s.box >= 2; return { it, lvl: known ? 0 : 2, streak: 0, n: 0, ok: 0, bad: 0, state: 'wartet', known, first: !s }; });
    const queue = S.slice(), active = [], resting = [];
    let plays = 0, last = null, block = null, force = null, blockN = 0;
    const my = stage(host, given ? '🌱 Neue Akkorde üben' : '📚 Gezielt üben');
    const dots = s => s.state === 'sitzt' ? '✓' : '●'.repeat(Math.min(s.streak, ZIEL)) + '○'.repeat(Math.max(0, ZIEL - s.streak));
    const showSet = cur => set('.trset', S.map(s => `<span class="trchip ${s.state}${s === cur ? ' cur' : ''}">${shortName(s.it)} <i>${s.state === 'wartet' ? '' : dots(s)}</i></span>`).join(''));
    const introduce = () => { const s = queue.shift(); s.state = 'aktiv'; active.forEach(x => x.streak = Math.min(x.streak, 1)); active.push(s); if (!s.known) { block = s; blockN = 0; } return s; };
    try {
      introduce(); if (!block && queue.length && active.length < 2) introduce(); // Bekannte: gleich zu zweit abwechseln
      while (plays < dauer.n) {
        let cur;
        if (block) cur = block;
        else if (force) { cur = force; force = null; }
        else if (resting.length && plays % 5 === 4) { cur = resting[Math.floor(Math.random() * resting.length)]; } // ab und zu Wiederholung
        else { const cand = active.filter(x => x !== last || active.length === 1).sort((a, b) => a.streak - b.streak);
          cur = Math.random() < 0.65 ? cand[0] : cand[Math.floor(Math.random() * cand.length)]; }
        if (!cur) break;
        const mode = block ? `🔂 Einüben – ${blockN + 1}. Mal` : resting.includes(cur) ? '🔁 Wiederholung' : active.length > 1 ? '🔀 Abwechseln' : '🔂 Nochmal';
        showTask(cur.it, cur.first && cur.n === 0 ? explainHtml(cur.it, hand) : (cur.lvl ? fmt(`**${cur.it.notes.join(' – ')}**`) : ''));
        set('.trname', esc(cur.it.name) + `<small> ${esc(TY[cur.it.q].name)}</small>`); set('.trinv', esc(cur.it.invTxt));
        set('.trmsg', fmt(`${mode} · ${LVTXT[cur.lvl]}`)); set('.trprog', `${plays + 1} / ${dauer.n}`); showSet(cur);
        if (cur.first && cur.n === 0) hearIt(voicing(cur.it, hand)).catch(() => {});
        const r = await waitPlay(cur.it, { light: cur.lvl, labels: cur.lvl === 2, hand });
        plays++; cur.n++; last = cur; if (block) blockN++;
        const clean = r.ok && !r.help && !r.errors && !r.skipped;
        if (cur.lvl === 0 || r.skipped) record(cur.it, r);
        if (clean) { if (cur.lvl > 0) cur.lvl--; else { cur.streak++; cur.ok++; } }
        else { cur.bad++; cur.streak = 0; cur.lvl = Math.min(2, cur.lvl + 1); if (!block) force = cur; }
        let fb = clean ? (cur.lvl === 0 && cur.streak ? `✓ ${(r.ms / 1000).toFixed(1)} s` : '✓ – jetzt mit weniger Licht') : r.skipped ? `Das war **${cur.it.notes.join(' – ')}** – gleich nochmal, mit Licht.` : 'Gleich nochmal – diesmal mit mehr Licht.';
        if (block && cur.streak >= 2) { block = null; fb = `✓ **${cur.it.name}** sitzt fürs Erste!` + (active.length > 1 || queue.length ? ' Jetzt abwechseln.' : ''); }
        if (resting.includes(cur) && !clean) { resting.splice(resting.indexOf(cur), 1); cur.state = 'aktiv'; active.push(cur); }
        // Neuen Akkord dazunehmen, wenn alle im Spiel sitzen
        if (!block && !force && queue.length && active.every(x => x.streak >= ZIEL)) {
          if (active.length >= MAXSET) { const done = active.slice().sort((a, b) => b.streak - a.streak)[0]; active.splice(active.indexOf(done), 1); done.state = 'sitzt'; resting.push(done); }
          const nx = introduce(); fb += ` · Neu dazu: **${nx.it.name}**${nx.it.inv ? ' (' + INVN[nx.it.inv] + ')' : ''}`;
        } else if (!block && !queue.length && active.length > 1 && active.every(x => x.streak >= ZIEL + 1)) { // alles sitzt: weiter festigen
          active.forEach(x => x.streak = ZIEL - 1);
        }
        set('.trmsg', fmt(fb)); const m = $q(A.el, '.trmsg'); if (m) m.className = 'trmsg ' + (clean ? 'ok' : 'info'); showSet(null);
        await sleep(clean ? (fb.includes('Neu dazu') || fb.includes('sitzt') ? 1300 : 350) : 900, my);
      }
      endView();
      host.innerHTML = `<div class="trs"><div class="trtop"><b>📚 Geschafft – ${plays} Akkorde gespielt</b></div><div class="trbody">
        <div class="trset">${S.map(s => `<span class="trchip ${s.state === 'wartet' ? 'wartet' : s.bad > s.ok ? 'aktiv' : 'sitzt'}">${shortName(s.it)} <i>${s.n ? `${s.ok}/${s.n}` : '–'}</i></span>`).join('')}</div>
        <p>${queue.length ? `Noch nicht dran gewesen: ${queue.map(s => esc(s.it.name)).join(', ')} – beim nächsten Mal.` : 'Alle gewählten Akkorde waren dran.'} Die Zahlen: sauber ohne Licht / gespielt. Morgen nochmal kurz wiederholen festigt am meisten.</p></div>
        <div class="row trbtn"><button class="primary big" data-a="again">📚 Nochmal üben</button><button data-a="back">Zur Übersicht</button></div></div>`;
      $q(host, '[data-a=again]').onclick = () => TR.ueben(host, given); $q(host, '[data-a=back]').onclick = () => TR.render(TR.host);
    } catch (e) { if (!(e instanceof Stop) && !(e instanceof E.Abbruch)) console.error(e); }
  };

  /* ---------- Übersicht ---------- */
  TR.render = (host) => {
    TR.host = host; TR.stop(); const d = D(), sel = d.sel;
    const P = pool(), cnt = { neu: 0, lernen: 0, gut: 0, sicher: 0 }; P.forEach(it => cnt[state(stat(it))]++);
    const due = P.filter(it => stat(it) && stat(it).due <= Date.now()).length;
    const chip = (grp, val, label, on) => `<button class="chip${on ? ' on' : ''}" data-g="${grp}" data-v="${val}">${label}</button>`;
    const rootsAll = [...Array(12).keys()];
    const selTxt = `${sel.qs.map(q => TY[q].name).join(', ')} · ${sel.invs.map(i => i ? i + '. Umk.' : 'Grundst.').join(', ')} · ${{ alle: 'alle 12', weiss: 'weiße', schwarz: 'schwarze' }[sel.roots]} · ${sel.hand === 'l' ? 'links' : 'rechts'}`;
    const open = TR.selOpen ? ' open' : '';
    host.innerHTML = `<h2>🎯 Akkord-Trainer</h2>
      <details class="trmore trintro"><summary>So funktioniert’s</summary><div class="mute">Akkorde und Umkehrungen auf allen 12 Grundtönen – auch solche, die du noch nie gespielt hast. Neue Akkorde spielst du erst mit Licht, dann aus dem Kopf. Was wackelt, kommt öfter dran. Ohne Klavier: Tasten unten antippen (Tippen = an/aus).</div></details>
            <div class="card trpick"><h3>📚 Gezielt üben</h3>
        <div class="trrow"><span class="lab">Akkordart</span><div class="row">${TYPES.map(t => chip('pq', t.q, esc(t.name), sel.pq === t.q)).join('')}</div></div>
        <div class="trrow"><span class="lab">Grundton</span><div class="row trroots">${rootsAll.map(r => { const k = r + '|' + sel.pq; return `<button class="chip${sel.pick.includes(k) ? ' on' : ''}" data-g="pr" data-v="${k}">${esc(item(r, sel.pq, 0).name)}</button>`; }).join('')}</div></div>
        <div class="trrow"><span class="lab">Lagen</span><div class="row">${[0, 1, 2, 3].map(i => chip('pinv', i, INVN[i], sel.pinvs.includes(i))).join('')}</div></div>
        <div class="trrow"><span class="lab">Dauer</span><div class="row">${Object.entries(DAUER).map(([k, x]) => chip('dauer', k, `${x.txt} <small>${x.min}</small>`, sel.dauer === k)).join('')}</div></div>
        <div class="trpicked">${sel.pick.length ? sel.pick.map(k => { const [r, q] = k.split('|'); return `<button class="trtag" data-k="${k}">${esc(item(+r, q, 0).name)} ✕</button>`; }).join('') + '<button class="trtag clear" data-k="*">alle weg</button>' : '<span class="mute">Tippe Grundtöne an – z. B. C und D bei Dur. Akkordart wechseln, um weitere dazuzunehmen.</span>'}</div>
        <button class="primary big trgo" data-m="ueben"${sel.pick.length ? '' : ' disabled'}>📚 Los${sel.pick.length ? ': ' + esc(sel.pick.map(k => { const [r, q] = k.split('|'); return item(+r, q, 0).name; }).join(', ')) + ' · ' + esc((DAUER[sel.dauer] || DAUER.mittel).txt) : ''}</button>
        <details class="trmore"><summary>Wie wird geübt?</summary><div class="mute">Ein neuer Akkord wird erst mehrmals hintereinander gespielt – mit Licht, dann blinkt nur noch der unterste Ton, dann ohne Licht. Sitzt er, kommt der nächste dazu und ihr wechselt ab. Höchstens 3 sind gleichzeitig im Spiel; ein Fehler heißt: gleich nochmal, mit mehr Licht.</div></details>
      </div>
      <h3 class="trh3">🎲 Zufällig aus vielen Akkorden</h3><details class="card trsel"${open}><summary><b>Auswahl:</b> ${esc(selTxt)}</summary>
        <div class="trrow"><span class="lab">Akkordarten</span><div class="row">${TYPES.map(t => chip('q', t.q, esc(t.name), sel.qs.includes(t.q))).join('')}</div></div>
        <div class="trrow"><span class="lab">Umkehrungen</span><div class="row">${[0, 1, 2, 3].map(i => chip('inv', i, INVN[i] + (i === 3 ? ' <small>(nur 4-Klänge)</small>' : ''), sel.invs.includes(i))).join('')}</div></div>
        <div class="trrow"><span class="lab">Grundtöne</span><div class="row">${chip('roots', 'alle', 'alle 12', sel.roots === 'alle')}${chip('roots', 'weiss', 'nur weiße Tasten', sel.roots === 'weiss')}${chip('roots', 'schwarz', 'nur schwarze', sel.roots === 'schwarz')}</div></div>
        <div class="trrow"><span class="lab">Hand</span><div class="row">${chip('hand', 'r', '✋ rechts', sel.hand === 'r')}${chip('hand', 'l', '🤚 links', sel.hand === 'l')}
          <label class="row" style="gap:6px;margin-left:10px">Neue pro Runde <select id="trNeu">${[0, 1, 2, 3, 4, 5].map(n => `<option${n === sel.neu ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
          <label class="row" style="gap:6px">Rundenlänge <select id="trLen">${[5, 10, 15, 20].map(n => `<option${n === sel.len ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div></div>
        </details>
      <div class="trcount">${P.length} Akkorde: <span class="st-neu">${cnt.neu} noch nie gespielt</span> · <span class="st-lernen">${cnt.lernen} am Lernen</span> · <span class="st-gut">${cnt.gut} gut</span> · <span class="st-sicher">${cnt.sicher} sicher</span>${due ? ` · <b>${due} fällig</b>` : ''}</div>
      <div class="trmodes">
        <button class="trmode" data-m="neu"><b>🌱 Neue entdecken</b><span>${Math.min(cnt.neu, sel.neu || 2) || 'keine'} unbekannte kennenlernen</span></button>
        <button class="trmode" data-m="mix"><b>🎯 Gemischte Runde</b><span>${sel.len} Aufgaben, Wackeliges zuerst</span></button>
        <button class="trmode" data-m="leiter"><b>🔁 Umkehrungs-Leiter</b><span>Ein Akkord in allen Lagen</span></button>
        <button class="trmode" data-m="sprint"><b>⚡ 60-Sekunden-Sprint</b><span>Ohne Licht${d.best[sel.qs.join('+') + '/' + sel.invs.join('') + '/' + sel.roots] ? ' · Rekord ' + d.best[sel.qs.join('+') + '/' + sel.invs.join('') + '/' + sel.roots] : ''}</span></button>
      </div>
      <div id="trStage"></div>
      <details class="card trmore"><summary><b>📊 Dein Überblick</b></summary><p class="mute">Jedes Feld = ein Akkord, die Punkte = seine Umkehrungen. <span class="st-neu">● nie gespielt</span> <span class="st-lernen">● am Lernen</span> <span class="st-gut">● gut</span> <span class="st-sicher">● sicher</span>. Feld antippen = diesen Akkord lernen bzw. als Leiter üben.</p>
        <div class="trgrid" style="grid-template-columns:auto repeat(12,1fr)"><span></span>${rootsAll.map(r => `<span class="trh">${esc(dn(RN_MAJ[r]))}</span>`).join('')}
        ${sel.qs.map(q => `<span class="trh l">${esc(TY[q].name)}</span>` + rootsAll.map(r => { const it0 = item(r, q, 0); const n = TH.Q[q].s.length;
          return `<button class="trcell" data-r="${r}" data-q="${q}" title="${esc(it0.name)}"><small>${esc(it0.name)}</small><i>${[...Array(n).keys()].map(inv => `<em class="st-${state(stat(item(r, q, inv)))}${sel.invs.includes(inv) ? '' : ' off'}">●</em>`).join('')}</i></button>`; }).join('')).join('')}</div></details>`;
    const sd = $q(host, '.trsel'); sd.ontoggle = () => { TR.selOpen = sd.open; };
    host.querySelectorAll('.chip').forEach(b => b.onclick = () => { const g = b.dataset.g, v = b.dataset.v; TR.selOpen = true;
      if (g === 'q') { const s = new Set(sel.qs); s.has(v) ? s.size > 1 && s.delete(v) : s.add(v); sel.qs = TYPES.map(t => t.q).filter(q => s.has(q)); }
      else if (g === 'inv') { const s = new Set(sel.invs); const n = +v; s.has(n) ? s.size > 1 && s.delete(n) : s.add(n); sel.invs = [0, 1, 2, 3].filter(i => s.has(i)); }
      else if (g === 'pr') { const i = sel.pick.indexOf(v); i >= 0 ? sel.pick.splice(i, 1) : sel.pick.push(v); TR.selOpen = false; }
      else if (g === 'pinv') { const s = new Set(sel.pinvs); const n = +v; s.has(n) ? s.size > 1 && s.delete(n) : s.add(n); sel.pinvs = [0, 1, 2, 3].filter(i => s.has(i)); TR.selOpen = false; }
      else if (g === 'pq' || g === 'dauer') { sel[g] = v; TR.selOpen = false; }
      else sel[g] = v; GED.save(); TR.render(host); });
    host.querySelectorAll('.trtag').forEach(b => b.onclick = () => { const k = b.dataset.k; sel.pick = k === '*' ? [] : sel.pick.filter(x => x !== k); GED.save(); TR.render(host); });
    $q(host, '#trNeu').onchange = e => { sel.neu = +e.target.value; GED.save(); TR.render(host); };
    $q(host, '#trLen').onchange = e => { sel.len = +e.target.value; GED.save(); TR.render(host); };
    const st = $q(host, '#trStage');
    host.querySelectorAll('.trmode,.trgo').forEach(b => b.onclick = () => { const m = b.dataset.m; if (m === 'ueben') TR.ueben(st); else if (m === 'neu') { const nn = shuffle(pool().filter(it => !stat(it))).slice(0, Math.max(1, sel.neu || 2)); if (nn.length) TR.ueben(st, nn); else E.toast('Alle Akkorde deiner Auswahl kennst du schon!'); } else if (m === 'sprint') TR.sprint(st); else if (m === 'leiter') TR.leiter(st); else TR.round(st, m); });
    host.querySelectorAll('.trcell').forEach(b => b.onclick = () => { const r = +b.dataset.r, q = b.dataset.q;
      const its = sel.invs.filter(i => i < TH.Q[q].s.length).map(i => item(r, q, i)); const unseen = its.filter(it => !stat(it));
      if (unseen.length) TR.round(st, 'neu', unseen); else TR.leiter(st, r, q); });
  };

  root.TR = TR;
})(window);
