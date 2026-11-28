/* Klangreise – Mini-Spiele, Jam-Session, Akkord-Labor, Mitspielen im Takt. */
(function (root) {
  const { mod } = TH;
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const learnedPool = (extra = []) => { const L = GED.D.learned; const base = ['T', 'S', 'D', 'Tp', 'Sp', 'Dp', 'D7', 'DD'].filter(x => L.includes(x)); return [...new Set(base.concat(extra))]; };
  const toBars = (chs, k = 0, minor = false) => chs.map(x => [].concat(x).map(y => { const c = TH.parseChord(y, k, minor); return { r: c.r, q: c.q, rn: c.rn }; }));
  const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };

  /* ================= Jam-Session ================= */
  const JAM = {};
  /** o: {chords, style, scale ('akkord' | Skala aus TH.SC), save, title, bpm} */
  JAM.run = (o = {}) => E.guard(new Promise(async (res) => {
    const chs = (o.chords || ['T', 'S', 'D', 'T']).map(x => E.ch(x));
    const song = { k: E.k, minor: E.minor, style: o.style || 'ballade', bpm: o.bpm, bars: chs.map(c => [{ r: c.r, q: c.q, rn: c.rn }]) };
    const loops = 4; const c = STILE.arrange(song, { loops, light: 'keins', melody: false });
    c.notes.forEach(n => n.nolight = true);
    const scale = o.scale || 'akkord';
    const safeOf = (ch) => scale === 'akkord' ? Array.from({ length: 30 }, (_, i) => 58 + i).filter(p => ch.pcs.includes(mod(p, 12)))
      : TH.scaleNotes(TH.SC[scale] && TH.SC[scale].root != null ? TH.SC[scale].root : (E.minor ? TH.fnChord('t', E.k, true).r : TH.fnChord('T', E.k).r), scale, 58, 88);
    c.lights = []; c.chords.forEach(x => safeOf(x.c).forEach(p => c.lights.push({ t: x.t, e: x.e - 0.02, p, mode: x.c.pcs.includes(mod(p, 12)) && scale !== 'akkord' ? 'on' : 'on' })));
    const area = E.area(`<div class="jam"><div class="jamnow"></div><div class="row"><button class="big" data-a="stop">⏹ Fertig</button>${o.save ? '<button class="big" data-a="save">💾 Als Lied speichern</button>' : ''}<span class="jamst"></span></div></div>`);
    let on = true, notes = [], loopNo = 0, inSafe = 0, total = 0, saved = null;
    E.task(`🎶 Jam-Session: die leuchtenden Tasten passen immer${scale === 'akkord' ? ' (Töne des Akkords)' : ' (' + TH.SC[scale].de + ')'}. Spiel einfach drauflos – es gibt kein Falsch.`);
    const h = e => { if (!e.on || !on) return; const t = PIANO.seqTime(); total++; if (PIANO.lit.has(e.p) || PIANO.shown.has(e.p)) inSafe++;
      notes.push({ t: t + loopNo * c.duration, p: e.p, on: performance.now() }); area.querySelector('.jamst').textContent = `${total} Töne gespielt`; };
    const hOff = e => { if (e.on) return; const n = [...notes].reverse().find(x => x.p === e.p && !x.d); if (n) n.d = (performance.now() - n.on) / 1000; };
    E.handlers.add(h); E.handlers.add(hOff);
    const finish = (s) => { on = false; E.handlers.delete(h); E.handlers.delete(hOff); PIANO.stopSeq(); res(s); };
    const toMelody = () => { const spb = c.spb, beats = c.tl.beats; const per = {}; notes.forEach(n => { const b = n.t / spb, L = Math.floor(b / beats); (per[L] = per[L] || []).push({ b: Math.round((b - L * beats) * 2) / 2, p: n.p, d: Math.max(0.5, Math.round(((n.d || 0.4) / spb) * 2) / 2), v: 78 }); });
      const best = Object.values(per).sort((a, b) => b.length - a.length)[0] || []; return best.filter(n => n.b < beats); };
    area.querySelector('[data-a=stop]').onclick = () => finish(saved);
    const sb = area.querySelector('[data-a=save]'); if (sb) sb.onclick = () => { const s = GED.saveSong(Object.assign({}, song, { title: o.title || 'Mein Klangspiel', melody: toMelody(), bpm: c.bpm })); saved = s; E.toast('💾 Im Liederbuch: ' + s.title); sb.disabled = true; };
    const show = () => { if (!on) return; const t = PIANO.seqTime(); const cur = c.chords.find(x => x.t <= t && x.e > t); area.querySelector('.jamnow').innerHTML = cur ? `<b style="color:${cur.c.col || '#ffd27a'}">${cur.c.name}</b>` : ''; requestAnimationFrame(show); };
    show();
    while (on) { const ok = await PIANO.play(c, { lights: true }); if (!on || !ok) break; loopNo++; }
    if (total) E.fb(`Du hast ${total} Töne gespielt${total > 4 ? ` – ${Math.round(100 * inSafe / total)} % davon auf leuchtenden Tasten` : ''}. Schön!`, 'ok');
  }));

  /* ================= Akkord-Labor (Ablese-Logik der Advanced-Seite) ================= */
  const LABOR = {};
  const BOX = [['1', 0, 'Grundton'], ['m3', 3, 'kleine Terz (Moll)'], ['3', 4, 'große Terz (Dur)'], ['sus4', 5, 'Quarte (sus4)'], ['5', 7, 'Quinte'], ['M6', 9, 'große Sexte (6)'], ['m7', 10, 'kleine Septime (7)'], ['M7', 11, 'große Septime (maj7)'], ['M9', 14, 'None (9)']];
  LABOR.run = (s = {}) => E.guard(new Promise(res => {
    let root = s.root ?? 0, sel = new Set(['1', '3', '5']); const tasks = (s.aufgaben || []).map(x => TH.parseChord('=' + x)); let ti = 0;
    const area = E.area(`<div class="labor"><div class="row roots">${TH.PCN.map((n, i) => `<button data-r="${i}">${n}</button>`).join('')}</div>
      <div class="row boxes">${BOX.map(([id, s2, de]) => `<button class="box" data-b="${id}" title="${de}"><b>${id}</b><small>${de}</small></button>`).join('')}</div>
      <div class="labres"></div><div class="labtask"></div><div class="row"><button data-a="play">▶ Anhören</button>${tasks.length ? '' : '<button data-a="done" class="primary">Fertig →</button>'}</div></div>`);
    const cur = () => { const semis = BOX.filter(b => sel.has(b[0])).map(b => b[1]); return semis.map(x => 60 + root + x - (root > 7 ? 12 : 0)); };
    const upd = (play = true) => { area.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('on', +b.dataset.r === root)); area.querySelectorAll('[data-b]').forEach(b => b.classList.toggle('on', sel.has(b.dataset.b)));
      const v = cur(), d = TH.detect(v); area.querySelector('.labres').innerHTML = `<b>${d ? d.name : v.length > 1 ? '?' : TH.PCN[root]}</b> <span>${v.map(p => TH.pcName(p)).join(' – ')}</span>`;
      PIANO.setLights(v); if (play) PIANO.play({ notes: v.map((p, i) => ({ p, t: i * 0.12, e: 1.5, v: 70 })) }, { lights: false });
      if (tasks[ti]) { const t = tasks[ti]; const m = TH.matches(v, t); if (m.ok && mod(v[0], 12) === t.r) { E.fb('✓ ' + t.name + ' gebaut!', 'ok'); ti++; setTimeout(() => { if (ti >= tasks.length) { PIANO.clearLights(); res(); } else showTask(); }, 1200); } } };
    const showTask = () => { const t = tasks[ti]; area.querySelector('.labtask').innerHTML = t ? `Aufgabe ${ti + 1}/${tasks.length}: Bau <b>${t.name}</b> (Grundton wählen, dann Kästchen)` : ''; };
    area.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { root = +b.dataset.r; upd(); });
    area.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const id = b.dataset.b; if (id === '1') return; if (sel.has(id)) sel.delete(id); else { sel.add(id); if (id === 'm3') sel.delete('3'); if (id === '3') sel.delete('m3'); if (id === 'sus4') { sel.delete('3'); sel.delete('m3'); } if (id === 'm7') sel.delete('M7'); if (id === 'M7') sel.delete('m7'); } upd(); });
    area.querySelector('[data-a=play]').onclick = () => upd(true);
    const dn = area.querySelector('[data-a=done]'); if (dn) dn.onclick = () => { PIANO.clearLights(); res(); };
    E.task(s.task || 'Dur liest man auf der Advanced-Seite **von links nach rechts** (1 – 3 – 5), Moll **von oben nach unten** (1 – m3 – 5). Kleine Kästchen mit Pfeil sind die Erweiterungen m7, M7, M6, M9.');
    showTask(); upd(false);
  }));

  /* ================= Mitspielen im Takt (Boss-Stücke, Liederbuch, Lichtregen „läuft“) ================= */
  const SPIELE = {};
  SPIELE.playAlong = (song, o = {}) => E.guard(new Promise(async (res) => {
    const c = STILE.arrange(song, { loops: o.loops || 1, countIn: true, tempo: o.tempo || 0.85, light: 'rechts' });
    const lights = []; const notes = [];
    c.notes.forEach(n => { if (n.h === 'r' || n.h === 'm') { if (n.h === 'r') lights.push({ t: Math.max(0, n.t - (o.lead ?? 0.35)), e: n.e - 0.05, p: n.p, mode: 'on' }); if (o.withRight) notes.push(n); } else notes.push(Object.assign({}, n, { nolight: true })); });
    const segs = c.chords.map(x => ({ ...x, hit: false })); let hit = 0;
    // Einzählen: die Tasten des ersten Akkords pulsieren im Takt (statt eines fernen hohen C) + Klick + große Zahl
    const ci = c.lights.map((l, i) => segs[0] ? segs[0].v.map(p => ({ t: l.t, e: l.e, p, mode: 'on' })) : []).flat();
    const seq = { notes, lights: lights.concat(ci), pedals: c.pedals };
    const area = E.area(`<div class="along"><div class="acount"></div><div class="anow"></div><div class="anext"></div><div class="aprog"><i></i></div><div class="ascore"></div><div class="row"><button class="primary big" data-a="go">▶ Bereit – los!</button><button data-a="stop">⏹ Stopp</button></div></div>`);
    E.task('🎹 Gleich spielst du die **rechte Hand** (die Akkorde), ich die linke. Drück auf **„Bereit – los!“** (oder die Taste B0): Ich zähle ' + Math.round(c.countIn / c.spb) + ' Schläge ein – die Tasten des ersten Akkords pulsieren dabei mit. Auf **„Los“** spielst du.');
    await E.guard(new Promise(r => { area.querySelector('[data-a=go]').onclick = r; E.ctrls({ next: '▶ Los' }); E.nextFn = r; })); E.nextFn = null; E.ctrls({});
    area.querySelector('[data-a=go]').style.display = 'none';
    const h = e => { if (!e.on) return; const t = PIANO.seqTime(); const s = segs.find(x => !x.hit && t >= x.t - 0.45 && t < x.e); if (!s) return;
      const held = [...PIANO.held].filter(p => p >= 50); if (TH.matches(held, s.c).ok && held.length >= Math.min(3, s.c.pcs.length)) { s.hit = true; hit++; held.forEach(p => KB.mark(p, 'ok')); setTimeout(() => KB.clearMarks(), 300); } };
    E.handlers.add(h); let on = true;
    const show = () => { if (!on) return; const t = PIANO.seqTime(), i = segs.findIndex(x => x.t <= t + 0.35 && x.e > t + 0.35); const cur = segs[i], nx = segs[i + 1];
      const cnt = t < c.countIn ? Math.ceil((c.countIn - t) / c.spb) : 0; const ac = area.querySelector('.acount'); if (ac.dataset.n !== String(cnt)) { ac.dataset.n = cnt; ac.textContent = cnt ? cnt : ''; ac.classList.toggle('on', !!cnt); if (cnt) { PIANO.click(cnt === Math.round(c.countIn / c.spb)); ac.classList.remove('pop'); void ac.offsetWidth; ac.classList.add('pop'); } else if (t < c.countIn + 0.5) { ac.textContent = 'LOS!'; ac.classList.add('on', 'pop'); setTimeout(() => ac.classList.remove('on'), 600); } }
      const tot = segs.length ? segs[segs.length - 1].e : 1; area.querySelector('.aprog i').style.width = Math.max(0, Math.min(100, t / tot * 100)) + '%';
      area.querySelector('.anow').innerHTML = t < c.countIn ? `<small>erster Akkord:</small> <b style="color:${segs[0].c.col || '#ffd27a'}">${segs[0].c.name}</b>` : cur ? `<b style="color:${cur.c.col || '#ffd27a'}">${cur.c.name}</b>${cur.c.ab ? ' <small>' + cur.c.ab + '</small>' : ''}` : '';
      area.querySelector('.anext').textContent = nx ? 'danach: ' + nx.c.name : ''; area.querySelector('.ascore').textContent = `✓ ${hit} / ${segs.length}`; requestAnimationFrame(show); };
    area.querySelector('[data-a=stop]').onclick = () => PIANO.stopSeq();
    E.task('🎹 Spiel die leuchtenden Akkorde mit – die App spielt die linke Hand. Das Licht kommt kurz vor dem Einsatz; die Scheibe zeigt, wo du bist.'); show();
    let lastC = null; const mk = () => { if (!on) return; const t = PIANO.seqTime(), cur = segs.find(x => x.t <= t + 0.35 && x.e > t + 0.35); if (cur && cur !== lastC) { lastC = cur; E.mark && E.mark(cur.c); } setTimeout(mk, 120); }; mk();
    await PIANO.play(seq, { lights: true, speed: 1 }); on = false; E.handlers.delete(h); res({ hit, total: segs.length });
  }));

  /* ================= Spiele ================= */
  const quizGame = (art, n = 6, pool) => async (o) => { let good = 0; for (let i = 0; i < n; i++) { E.say(`${o.titel} – Runde ${i + 1}/${n} · ✓ ${good}`); if (await E.quizRound(art, { pool: pool && pool() })) good++; } return { good, n }; };
  const G = [
    { id: 'durmoll', icon: '☀️', titel: 'Dur oder Moll?', desc: 'Schnelle Gehörrunde: fröhlich oder traurig?', ab: 's1l1', run: quizGame('durmoll', 8) },
    { id: 'heim', icon: '🏠', titel: 'Heim oder nicht?', desc: 'Eine Kadenz stoppt – ist sie zu Hause angekommen?', ab: 's2l1', run: quizGame('heim', 6) },
    { id: 'nachbar', icon: '↔️', titel: 'Welcher Nachbar?', desc: 'Ausflug nach links (S) oder Spannung nach rechts (D)?', ab: 's2l3', run: quizGame('nachbar', 6) },
    { id: 'funktion', icon: '🎨', titel: 'Welche Farbe?', desc: 'Welche Funktion hörst du nach dem Zuhause?', ab: 's4l1', run: quizGame('funktion', 6, () => learnedPool().filter(x => x !== 'T' && x !== 'D7' && x !== 'DD')) },
    { id: 'detektiv', icon: '🕵️', titel: 'Akkord-Detektiv', desc: 'Ein kurzes Stück läuft – bei jedem Wechsel tippst du die Funktion oder spielst den Akkord.', ab: 's2l5', run: detektiv },
    { id: 'echo', icon: '💡', titel: 'Licht-Echo', desc: 'Die App zeigt eine Folge, du spielst sie nach – jede Runde kommt ein Akkord dazu.', ab: 's2l5', run: echo },
    { id: 'wasfehlt', icon: '🧩', titel: 'Was fehlt?', desc: 'In der Folge ist eine Lücke – finde den passenden Akkord.', ab: 's2l5', run: wasfehlt },
    { id: 'jam', icon: '🎷', titel: 'Jam-Session', desc: 'Begleitung in Schleife, die sicheren Töne leuchten – kein Ziel, kein Fehler.', ab: 's0l4', run: jam },
    { id: 'regen', icon: '🌧', titel: 'Lichtregen', desc: 'Akkorde fallen als Blöcke auf die Tasten zu (wartet auf dich oder läuft im Takt).', ab: 's2l6', run: regen },
    { id: 'ruf', icon: '🗣', titel: 'Ruf & Antwort', desc: 'Die App spielt 2 Takte, du antwortest mit 2 Takten über demselben Akkord.', ab: 's3l3', run: rufantwort },
    { id: 'wohin', icon: '🧲', titel: 'Wohin will er?', desc: 'Ein Septakkord klingt – spiel die Auflösung (1 Grad nach links).', ab: 's7l1', run: wohin },
    { id: 'boss', icon: '👑', titel: 'Boss-Stücke', desc: 'Komplette Stücke zum Mitspielen – je eins pro Stufe.', ab: 's1l5', run: boss },
  ];
  SPIELE.list = G;
  SPIELE.unlocked = g => GED.D.settings.allOpen || !g.ab || GED.done(g.ab);
  SPIELE.run = async (id, o = {}) => { const g = G.find(x => x.id === id); if (!g) return; E.k = o.k ?? (o.inline ? E.k : 0); E.minor = o.inline ? E.minor : false; o.titel = g.titel;
    if (!o.inline) { document.querySelector('#ltitle').textContent = g.icon + ' ' + g.titel; E.dots(0); }
    const r = await g.run(o); if (r && r.n) { E.say(`🎉 ${g.titel}: **${r.good} von ${r.n}**. ${r.good >= r.n * .8 ? 'Stark!' : 'Jedes Mal wird’s leichter.'}`); E.area(''); E.task(''); if (r.good >= r.n * .8) await PIANO.wave(800); }
    return r; };

  async function detektiv(o) { const pool = learnedPool().filter(x => x !== 'D7'); let good = 0, n = 0;
    for (let round = 0; round < 3; round++) { const seq = ['T']; for (let i = 0; i < 3; i++) seq.push(rnd(pool.filter(x => x !== seq[seq.length - 1]))); seq.push('T');
      E.say(`🕵️ Akkord-Detektiv – Stück ${round + 1}/3. Bei jedem Wechsel: welche Funktion? (Tippen **oder** am Klavier spielen)`);
      let prev = null;
      for (let i = 1; i < seq.length - 1; i++) { const c = E.ch(seq[i]); n++;
        E.task(seq.slice(0, i).map(x => E.ch(x).name).join(' → ') + ' → <b>?</b>');
        await E.playChords([seq[i - 1], seq[i]].map(E.ch), { beats: 1.8, bpm: 84, bass: true, light: false, prev });
        const box = document.createElement('div'); E.area(box);
        const viaKeys = E.waitChord(c, { level: 4, again: false }).then(() => seq[i]);
        const ans = await Promise.race([E.choose(pool.map(f => ({ id: f, txt: f + ' – ' + E.ch(f).name, col: TH.COL[f] })), { into: box, big: true }), viaKeys]);
        E.handlers.clear(); const ok = ans === seq[i]; if (ok) good++;
        E.fb(ok ? `✓ ${c.name} = ${c.fname}` : `✗ Das war ${c.name} (${c.ab}) – ${c.bild || c.fname}`, ok ? 'ok' : 'bad'); PIANO.setLights(TH.rootPos(c)); await E.sleep(1100); PIANO.clearLights(); }
      E.task('So klang das ganze Stück:'); await E.playChords(seq.map(E.ch), { beats: 1.6, bpm: 84, bass: true }); }
    return { good, n }; }

  async function echo(o) { const pool = learnedPool().filter(x => x !== 'DD'); const seq = ['T']; let best = 0; const ear = await (async () => { E.say('💡 Licht-Echo: Ich zeige dir eine Folge, du spielst sie nach. Jede Runde kommt ein Akkord dazu.'); return E.choose([{ id: 0, txt: '💡 Mit Licht & Klang' }, { id: 1, txt: '👂 Nur nach Gehör' }], { big: true }); })();
    while (seq.length < 12) { seq.push(rnd(pool.filter(x => x !== seq[seq.length - 1])));
      E.say(`💡 Runde ${seq.length - 1}: ${seq.length} Akkorde. Gut zuhören${ear ? '' : ' und zuschauen'} …`); E.area(''); E.task('');
      await E.playChords(seq.map(E.ch), { beats: 1.5, bpm: 84, light: !ear, glide: true });
      E.say('Jetzt du! (💡 = Hilfe, kostet aber die Runde)'); let prev = null, errs = 0, helped = false;
      for (let i = 0; i < seq.length; i++) { const c = E.ch(seq[i]); E.task(seq.map((x, j) => j < i ? E.ch(x).name : j === i ? '<b>?</b>' : '·').join(' → '));
        const r = await E.waitChord(c, { level: 3, prev, glide: true }); errs += r.errors; helped = helped || r.helped; prev = r.voicing; }
      if (errs || helped) { E.fb(`Bis hierhin geschafft: ${seq.length - 1} Runden. Nochmal?`, 'info'); break; }
      best = seq.length - 1; E.fb('✓ Perfekt!', 'ok'); await PIANO.wave(500); }
    return { good: best, n: Math.max(best, 1) }; }

  const KADS = [['T', 'S', 'D', 'T'], ['T', 'Tp', 'S', 'D'], ['T', 'D', 'Tp', 'S'], ['Sp', 'D7', 'T', 'T'], ['T', 'Tp', 'Sp', 'D7'], ['T', 'S', 'D7', 'T']];
  const FAM = { S: ['S', 'Sp'], Sp: ['Sp', 'S'], T: ['T', 'Tp'], Tp: ['Tp', 'T'], D: ['D', 'D7'], D7: ['D7', 'D'], Dp: ['Dp'] };
  async function wasfehlt(o) { const L = GED.D.learned; const ok = KADS.filter(k => k.every(x => L.includes(x) || GED.D.settings.allOpen)); const list = ok.length ? ok : [KADS[0]]; let good = 0; const n = 5;
    for (let i = 0; i < n; i++) { const kad = rnd(list); let gap = 1 + Math.floor(Math.random() * 2); const chs = kad.map(E.ch);
      E.say(`🧩 Was fehlt? (${i + 1}/${n})`); E.task(kad.map((x, j) => j === gap ? '<b>?</b>' : chs[j].name + ' <small>' + x + '</small>').join(' → '));
      const play = async () => { const notes = []; let prev = null; chs.forEach((c, j) => { const v = E.voicing(c, prev); prev = v; if (j !== gap) v.concat([TH.bassOf(c)]).forEach(p => notes.push({ p, t: j * 1.6, e: j * 1.6 + 1.5, v: 70 })); }); await E.guard(PIANO.play({ notes }, { lights: false })); };
      E.ctrls({ again: '↺ Nochmal hören' }); E.againFn = play; await play();
      const pool = [...new Set(learnedPool().filter(x => x !== 'DD'))]; const box = document.createElement('div'); E.area(box);
      const viaKeys = new Promise(r => { const h = e => { if (!e.on) return; const d = TH.detect([...PIANO.held]); if (d) { const f = TH.fnOf(d.r, d.q, E.k); if (f && pool.includes(f.ab)) { E.handlers.delete(h); r(f.ab); } } }; E.handlers.add(h); });
      const ans = await Promise.race([E.choose(pool.map(f => ({ id: f, txt: f + ' – ' + E.ch(f).name, col: TH.COL[f] })), { into: box, big: true }), viaKeys]); E.handlers.clear();
      const right = kad[gap], fits = (FAM[right] || [right]).includes(ans);
      if (fits) good++; E.fb(ans === right ? '✓ Genau das!' : fits ? `✓ Passt auch! Im Original stand ${E.ch(right).name} (${right}).` : `Hmm – hör mal: mit ${E.ch(ans).name} und mit ${E.ch(right).name} (${right}).`, fits ? 'ok' : 'bad');
      const full = kad.map((x, j) => j === gap ? (fits ? ans : right) : x).map(E.ch); await E.playChords(full, { beats: 1.4, bpm: 86, bass: true }); await E.sleep(500); }
    return { good, n }; }

  async function jam(o) {
    const opts = [{ id: 'tsdt', txt: 'T – S – D – T (Ballade)', ch: ['T', 'S', 'D', 'T'], st: 'ballade', sc: 'akkord' }, { id: 'pop', txt: 'Pop: T – D – Tp – S', ch: ['T', 'D', 'Tp', 'S'], st: 'pop', sc: 'pent' },
      { id: 'moll', txt: 'Moll-Schleife Am – F – G – Am', ch: ['Tp', 'S', 'D', 'Tp'], st: 'film', sc: 'mpent', mk: 9 }, { id: 'blues', txt: 'Blues in C (12 Takte)', ch: ['=C7', '=C7', '=C7', '=C7', '=F7', '=F7', '=C7', '=C7', '=G7', '=F7', '=C7', '=G7'], st: 'boogie', sc: 'blues' },
      { id: 'schwarz', txt: 'Nur schwarze Tasten (Pentatonik)', ch: ['=G♭', '=E♭m', '=G♭', '=D♭'], st: 'film', sc: 'schwarz' }];
    E.say('🎷 Jam-Session – such dir eine Begleitung aus:'); E.task('');
    const id = await E.choose(opts.map(x => ({ id: x.id, txt: x.txt })), { big: true }); const x = opts.find(y => y.id === id);
    if (x.sc === 'blues' || x.sc === 'mpent') { E.k = 0; }
    const scale = x.sc; const saveK = E.k;
    await JAM.run({ chords: x.ch, style: x.st, scale: scale === 'mpent' ? 'mpent' : scale, save: true, title: 'Jam: ' + x.txt });
    E.k = saveK; return null;
  }

  async function regen(o) {
    E.say('🌧 Lichtregen – Akkorde fallen auf die Tasten zu.'); E.task('Welche Folge, und wie?');
    const songs = GED.D.songs.slice(-6).map(s => ({ id: s.id, txt: '📖 ' + s.title }));
    const src = await E.choose([{ id: 'tsdt', txt: 'T – S – D – T' }, { id: 'pop', txt: 'Pop-Folge' }, ...songs], { big: true });
    const mode = await E.choose([{ id: 'wait', txt: '⏸ wartet auf mich' }, { id: 'run', txt: '▶ läuft im Takt' }], { big: true });
    let song = GED.song(src); if (!song) song = { k: 0, style: 'pop', bars: toBars(src === 'pop' ? ['T', 'D', 'Tp', 'S', 'T', 'D', 'Tp', 'S'] : ['T', 'S', 'D', 'T', 'T', 'S', 'D', 'T']) };
    E.k = song.k || 0; E.minor = !!song.minor;
    if (mode === 'run') { const r = await SPIELE.playAlong(song, { tempo: 0.8 }); return { good: r.hit, n: r.total }; }
    const tl = STILE.timeline(song).list; const cv = document.createElement('canvas'); cv.className = 'regen'; E.area(cv); let pos = 0, good = 0, anim = true;
    const draw = () => { if (!anim) return; const W = cv.clientWidth, H = cv.clientHeight; cv.width = W * devicePixelRatio; cv.height = H * devicePixelRatio; const g = cv.getContext('2d'); g.scale(devicePixelRatio, devicePixelRatio);
      const kb = document.querySelector('#kb').getBoundingClientRect(), cr = cv.getBoundingClientRect(); g.clearRect(0, 0, W, H);
      tl.slice(pos, pos + 5).forEach((x, i) => { x.v.forEach(p => { const k = KB.keys[p].getBoundingClientRect(); const y = H - 14 - i * 52 - ((performance.now() / 18) % 52) * (i ? 0 : 0);
        g.fillStyle = i === 0 ? (x.c.col || '#ffd27a') : 'rgba(255,210,122,' + (0.5 - i * 0.08) + ')'; g.fillRect(k.left - cr.left + 1, y - 40, k.width - 2, 40); });
        const k0 = KB.keys[x.v[0]].getBoundingClientRect(); g.fillStyle = '#fff'; g.font = '600 14px Inter,sans-serif'; g.fillText(x.c.name, k0.left - cr.left, H - 14 - i * 52 - 44); });
      requestAnimationFrame(draw); };
    draw(); let prev = null;
    try { for (pos = 0; pos < tl.length; pos++) { const x = tl[pos]; E.task(`Block ${pos + 1}/${tl.length}: **${x.c.name}**`); const r = await E.waitChord(x.c, { level: 0, voicing: x.v, prev, glide: true }); if (!r.errors) good++; prev = r.voicing; } } finally { anim = false; }
    E.area(''); E.task('🎶 Und so klingt es:'); await E.playSong(song, { light: 'alle' });
    return { good, n: tl.length };
  }

  async function rufantwort(o) {
    const chs = ['T', 'T', 'S', 'S', 'D', 'D', 'T', 'T'].map(E.ch); E.say('🗣 Ruf & Antwort: Ich spiele 2 Takte (Ruf), dann antwortest du 2 Takte über demselben Akkord. Die leuchtenden Töne passen.');
    const song = { k: E.k, style: 'ballade', bpm: 76, bars: chs.map(c => [{ r: c.r, q: c.q, rn: c.rn }]) }; const c = STILE.arrange(song, { light: 'keins', melody: false, countIn: true }); c.notes.forEach(n => n.nolight = true);
    const spb = c.spb, rng = EPEN.compile({ build: () => {} }) && Math.random; const lights = [];
    for (let seg = 0; seg < 4; seg++) { const base = c.countIn + seg * 2 * 4 * spb / 2; const call = seg * 2, ch = chs[call];
      const tones = TH.scaleNotes(ch.r, 'dur', 64, 79).filter(p => ch.pcs.includes(mod(p, 12)) || Math.random() < .3);
      const start = c.countIn + call * 4 * spb; const rh = [0, 1, 1.5, 2, 3, 4, 5, 6].slice(0, 5 + Math.floor(Math.random() * 3));
      rh.forEach((b, i) => c.notes.push({ t: start + b * spb, e: start + (rh[i + 1] ?? 7) * spb - 0.03, p: rnd(tones), v: 84, h: 'm', nolight: false }));
      const ans = c.countIn + (call + 1) * 4 * spb; TH.scaleNotes(0, 'akkord' in TH.SC ? 'dur' : 'dur', 60, 84).filter(p => ch.pcs.includes(mod(p, 12))).forEach(p => lights.push({ t: ans, e: ans + 4 * spb - 0.05, p, mode: 'on' })); }
    c.lights = c.lights.concat(lights); let answered = 0, inSafe = 0;
    const h = e => { if (!e.on) return; const t = PIANO.seqTime(), bar = Math.floor((t - c.countIn) / (4 * spb)); if (bar >= 0 && bar % 2 === 1) { answered++; if (PIANO.shown.has(e.p) || PIANO.lit.has(e.p)) inSafe++; } };
    E.handlers.add(h); E.task('👂 Ruf … 🎹 Antwort … (4 Mal)'); await E.guard(PIANO.play(c, { lights: true })); E.handlers.delete(h);
    E.fb(answered ? `Du hast mit ${answered} Tönen geantwortet${answered > 3 ? `, ${Math.round(100 * inSafe / answered)} % auf leuchtenden Tasten` : ''}. Schöne Antworten!` : 'Beim nächsten Mal antwortest du – einfach ein paar leuchtende Töne spielen.', 'ok');
    return { good: Math.min(4, Math.ceil(answered / 3)), n: 4 };
  }

  async function wohin(o) { const list = [['D7', 'T'], ['(D7)Sp', 'Sp'], ['(D7)Tp', 'Tp'], ['(D7)S', 'S'], ['DD7', 'D']].filter(([a, b]) => GED.D.learned.includes(b) || GED.D.settings.allOpen); let good = 0; const n = 6;
    for (let i = 0; i < n; i++) { const [x, y] = rnd(list.length ? list : [['D7', 'T']]); const c7 = E.ch(x), to = E.ch(y);
      E.say(`🧲 Wohin will **${c7.name}**? (${i + 1}/${n}) – Spiel die Auflösung: einen Grad nach links auf der Scheibe.`);
      if (window.SD && SD.svg) { SD.highlight([{ c: c7, how: 'cur' }]); SD.clearArrows(); }
      await E.playChords([c7], { beats: 2.5, bpm: 70, bass: true, light: true });
      const r = await E.waitChord(to, { level: 3, voice: 'near', prev: TH.rootPos(c7) });
      if (window.SD && SD.svg) { SD.highlight([{ c: c7, how: 'cur' }, { c: to, how: 'target' }]); }
      if (!r.errors && !r.helped) good++; E.fb(`✓ ${c7.name} → ${to.name} (${to.ab})`, 'ok'); await E.playChords([c7, to], { beats: 1.5, bpm: 80, bass: true, glide: true }); }
    if (window.SD && SD.svg) SD.highlight([]); return { good, n }; }

  async function boss(o) { const list = (window.LEKTIONEN || []).flatMap(st => st.lektionen.filter(l => l.boss).map(l => ({ l, st }))).filter(x => SPIELE.unlocked({ ab: x.st.lektionen[0].id }) || GED.D.settings.allOpen);
    E.say('👑 Boss-Stücke – such dir eins aus:'); E.task('');
    const id = await E.choose(list.map(x => ({ id: x.l.id, txt: `Stufe ${x.st.nr}: ${x.l.titel}` })), { big: true });
    const L = list.find(x => x.l.id === id).l; await E.runLesson(L); return null; }

  root.JAM = JAM; root.LABOR = LABOR; root.SPIELE = SPIELE; SPIELE.toBars = toBars;
})(window);
