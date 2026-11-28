/* Klangreise – Song-Baukasten (geführte Reise nach der Scheibe + freier Baukasten), Coach, Liederbuch, Noten light. */
(function (root) {
  const { mod } = TH;
  const ALL_DUR = ['T', 'S', 'D', 'Tp', 'Sp', 'Dp', 'D7', 'DD', 'SS', 'DDp', 'SSp', 'DD7', '(D7)S', '(D7)Sp', '(D7)Tp', '(D7)Dp', 'mᵒ', 'mₒ', 'Mᵒ', 'Mₒ'];
  const ALL_MOLL = ['t', 's', 'd', 'D', 'D7', 'tP', 'sP', 'dP'];
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const unlocked = ab => GED.D.settings.allOpen || GED.D.learned.includes(ab) || (/^\(D7\)/.test(ab) && GED.D.learned.includes('ZD')) || (/^[mM][ᵒₒ]$/.test(ab) && GED.D.learned.includes('Med')) || (ALL_MOLL.includes(ab) && GED.D.learned.includes('moll') && !['D', 'D7'].includes(ab));
  const newSong = (o = {}) => Object.assign({ title: '', k: 0, minor: false, style: 'ballade', bpm: 0, takte: 4, bars: [], melody: [], voice: 'near', spice: {} }, o);
  const chordOf = (x, song) => { if (!x) return null; let c = TH.chord(x.r, x.q, song.k, song.minor, x.rn); const f = TH.fnOf(c.r, c.q, song.k, song.minor); if (f) Object.assign(c, { ab: f.ab, col: f.col, a: f.a, fname: f.fname }); return c; };

  /* ================= Coach (5 Regeln der Harmonielehre-Scheibe) ================= */
  function coach(song) {
    const flat = []; song.bars.forEach((b, i) => (b || []).filter(Boolean).forEach(x => flat.push({ bar: i, c: chordOf(x, song) })));
    const out = { bands: [], tips: [] }; if (flat.length < 2) { out.tips.push(['💡', 'Leg ein paar Akkorde in die Kästchen – ich sag dir, warum es gut klingt.']); return out; }
    let jumps = 0;
    for (let i = 0; i < flat.length - 1; i++) { const a = flat[i].c, b = flat[i + 1].c, com = TH.common(a, b), sec = TH.secondRel(a, b), fifth = mod(a.r - b.r, 12) === 7 || mod(b.r - a.r, 12) === 7;
      out.bands.push({ i, com: com.map(p => TH.pcName(p, song.k)), sec, fifth }); if (!com.length && !sec) jumps++; }
    if (!jumps) out.tips.push(['①', 'Jeder Wechsel hat einen **gemeinsamen Ton** oder einen Grundton im Sekundschritt – deshalb klingt deine Folge so verbunden.']);
    else out.tips.push(['①', `${jumps} Wechsel ohne gemeinsamen Ton – das klingt sprunghafter (darf es aber!). Die Bänder zwischen den Kästchen zeigen die gemeinsamen Töne.`]);
    const vs = TH.voiceSeq(flat.map(x => x.c), song.voice || 'near'); const tops = vs.map(v => v[v.length - 1]); let big = 0; for (let i = 1; i < tops.length; i++) if (Math.abs(tops[i] - tops[i - 1]) > 4) big++;
    out.tips.push(['②', big ? `Die Oberstimme springt ${big}× weit. ${song.voice === 'root' ? 'Schalt auf **Gleiten**, dann bleibt sie ruhiger.' : 'Probier eine andere Folge, wenn es holpert.'}` : 'Die **Oberstimme** bewegt sich in kleinen Schritten – sie bildet eine Melodie: ' + tops.map(p => TH.pcName(p, song.k)).join(' – ')]);
    const last = flat[flat.length - 1].c, first = flat[0].c;
    if (last.ab === 'D' || last.ab === 'D7' || (song.minor && (last.ab === 'D' || last.ab === 'D7'))) out.tips.push(['③', `Dein Lied endet auf ${last.name} (${last.ab}) – das **zieht schön zurück** zum Anfang ${first.name}. Perfekt für eine Schleife!`]);
    else if (last.r === first.r && last.q === first.q) out.tips.push(['③', 'Ende und Anfang sind gleich – die Schleife ist ruhig. Für mehr Zug zurück: als letzten Akkord die Dominante probieren.']);
    else { const com = TH.common(last, first); out.tips.push(['③', com.length || TH.secondRel(last, first) ? `Der Übergang Ende → Anfang (${last.name} → ${first.name}) ist verbunden – die Schleife läuft.` : `Der Übergang Ende → Anfang (${last.name} → ${first.name}) holpert etwas. Probier am Ende ${TH.fnChord(song.minor ? 'D7' : 'D7', song.k, song.minor).name}.`]); }
    const n = song.bars.length; if (n >= 4 && n % 2 === 0) { const h = n / 2; const step = (i) => { const a = chordOf((song.bars[i] || [])[0], song), b = chordOf((song.bars[i + 1] || [])[0], song); return a && b ? mod(b.r - a.r, 12) : null; };
      const A = [], B = []; for (let i = 0; i < h - 1; i++) { A.push(step(i)); B.push(step(i + h)); }
      const splitA = song.bars.slice(0, h).map(b => (b || []).length), splitB = song.bars.slice(h).map(b => (b || []).length);
      const same = A.join() === B.join(), rhy = splitA.join() === splitB.join() || splitA.join() === splitB.slice().reverse().join();
      out.tips.push(['④', same && rhy ? '**Balance**: beide Hälften haben dieselben Grundton-Schritte und denselben Rhythmus – sehr ausgewogen.' : rhy ? '**Balance**: der Rhythmus der beiden Hälften passt zusammen ✓. Die Grundton-Schritte sind verschieden – reizvoll!' : 'Für mehr **Balance**: gib beiden Hälften denselben (oder spiegelbildlichen) Rhythmus – Knöpfe „gleich“ / „gespiegelt“.']); }
    let run = 0, maxRun = 0; const seen = new Set(); flat.forEach(x => { if (x.c.ab === 'T' || x.c.ab === 't') { seen.clear(); run = 0; } else if (!seen.has(x.c.name)) { seen.add(x.c.name); run++; maxRun = Math.max(maxRun, run); } });
    if (maxRun >= 8) out.tips.push(['⑤', 'Schon 8 verschiedene Akkorde ohne Zuhause – das Ohr vergisst langsam, wo es wohnt. Vielleicht mal kurz heim?']);
    else out.tips.push(['⑤', 'Länge passt – das Zuhause bleibt im Ohr.']);
    return out;
  }

  /* ================= Geführte Reise (Rezept der Scheibe) ================= */
  function guideSuggest(song, palette) {
    const flat = song.bars.map(b => (b || [])[0]).filter(Boolean).map(x => chordOf(x, song)); const T0 = TH.fnChord(song.minor ? 't' : 'T', song.k, song.minor);
    if (!flat.length) return { msg: `Du startest **zu Hause**: ${T0.name}. Leg ihn ins erste Kästchen.`, sug: [T0.ab], home: false };
    const cur = flat[flat.length - 1], n = flat.length, total = song.takte || song.bars.length || 4, homeward = n >= Math.ceil(total / 2);
    const gCur = Math.abs(TH.grad(cur, song.k, song.minor));
    const cand = palette.map(ab => TH.fnChord(ab, song.k, song.minor)).filter(Boolean).filter(c => !(c.r === cur.r && c.q === cur.q));
    let sug;
    if (n >= total - 1) sug = cand.filter(c => c.ab === 'D7' || c.ab === 'D' || (TH.common(c, T0).length >= 2 && c.ab !== T0.ab));
    else if (homeward) sug = cand.filter(c => Math.abs(TH.grad(c, song.k, song.minor)) < gCur + 0.01 && (TH.common(c, cur).length || TH.secondRel(c, cur) || mod(cur.r - c.r, 12) === 7));
    else sug = cand.filter(c => TH.common(c, cur).length || TH.secondRel(c, cur));
    if (!sug.length) sug = cand.filter(c => TH.common(c, cur).length);
    const msg = n >= total ? `Fertig! Hör dir die Schleife an – endet sie mit Zug nach Hause?` : n >= total - 1 ? `Letzter Schritt: ein Akkord, der **zurück nach Hause** zieht (z. B. ${TH.fnChord('D7', song.k, song.minor).name} – Septakkorde wollen 1 Grad nach links).`
      : homeward ? `Und jetzt **Richtung Heimat**: die leuchtenden Felder liegen näher am Zuhause (Grad ${TH.grad(cur, song.k, song.minor) > 0 ? '+' : ''}${TH.grad(cur, song.k, song.minor)}).`
      : `Von ${cur.name} aus in die weite Welt: die leuchtenden Felder haben **einen Ton gemeinsam** oder einen Grundton im **Sekundschritt**.`;
    return { msg, sug: sug.map(c => c.ab), cur, home: homeward };
  }

  /* ================= Baukasten-Ansicht ================= */
  const BK = { song: newSong(), sel: 0, mode: 'reise', playing: false, rec: null };
  BK.newSong = newSong; BK.chordOf = chordOf; BK.coach = coach;
  /** host = Element, o = {inline, palette, takte, vorschlag, stile, done(song)} */
  BK.render = (host, o = {}) => {
    if (BK.preset && !o.inline) { const p = BK.preset; BK.preset = null; const ns = newSong(); ns.k = p.k; ns.minor = p.minor; ns.takte = p.bars.length <= 4 ? 4 : p.bars.length <= 8 ? 8 : 16; ns.bars = p.bars.slice(0, 16); ns.title = 'Mein Weg auf der Scheibe'; BK.song = ns; BK.sel = 0; }
    BK.host = host; BK.o = o; const s = BK.song; s.takte = s.takte || 4; while (s.bars.length < s.takte) s.bars.push([]); s.bars.length = s.takte;
    const pal = (o.palette || (s.minor ? ALL_MOLL : ALL_DUR)).filter(ab => TH.fnChord(ab, s.k, s.minor));
    const g = BK.mode === 'reise' ? guideSuggest(s, pal.filter(unlocked)) : null;
    const co = coach(s); const tl = STILE.timeline(s);
    const stile = o.stile || Object.keys(STILE.list);
    host.innerHTML = `<div class="bk">
      <div class="row bktop">
        ${o.inline ? '' : `<input class="bktitle" placeholder="Titel deines Liedes" value="${esc(s.title)}">`}
        <label>Tonart <select data-k>${Array.from({ length: 12 }, (_, k) => `<option value="${k}" ${k === s.k ? 'selected' : ''}>${TH.keyName(k, s.minor)}</option>`).join('')}</select></label>
        <button data-a="rotL" title="Scheibe eine Quinte zurück">⟲</button><button data-a="rotR" title="Scheibe eine Quinte weiter">⟳</button>
        ${o.inline ? '' : `<label><input type="checkbox" data-minor ${s.minor ? 'checked' : ''} ${GED.D.learned.includes('moll') || GED.D.settings.allOpen ? '' : 'disabled'}> Moll</label>
        <span class="seg"><button data-mode="reise" class="${BK.mode === 'reise' ? 'on' : ''}">🧭 Geführte Reise</button><button data-mode="frei" class="${BK.mode === 'frei' ? 'on' : ''}">🧱 Frei</button></span>
        <label>Takte <select data-takte>${[4, 8, 16].map(n => `<option ${n === s.takte ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`}
        <label>Stil <select data-style>${stile.map(id => `<option value="${id}" ${id === s.style ? 'selected' : ''}>${STILE.list[id].de}</option>`).join('')}</select></label>
        <label>Tempo <input type="range" data-bpm min="50" max="150" value="${s.bpm || STILE.BPM[s.style] || 80}"><span class="bpmv">${s.bpm || STILE.BPM[s.style] || 80}</span></label>
      </div>
      ${g ? `<div class="guide">🧭 ${E.fmt(g.msg)} ${g.cur ? `<span class="dist">Entfernung von zu Hause: <b>${TH.grad(g.cur, s.k, s.minor) > 0 ? '+' : ''}${TH.grad(g.cur, s.k, s.minor)}</b></span>` : ''}</div>` : ''}
      <div class="pal">${pal.map(ab => { const c = TH.fnChord(ab, s.k, s.minor), ok = unlocked(ab), sug = g && g.sug.includes(ab);
        return `<button class="pf ${ok ? '' : 'lock'} ${sug ? 'sug' : ''}" data-ab="${ab}" style="--c:${c.col}" ${ok ? '' : 'disabled title="noch nicht gelernt"'}><b>${c.name}</b><small>${ab}</small></button>`; }).join('')}</div>
      <div class="bars ${s.takte > 8 ? 'many' : ''}">${s.bars.map((b, i) => `${i === s.takte / 2 && s.takte >= 4 ? '<div class="half"></div>' : ''}<div class="bar ${i === BK.sel ? 'sel' : ''}" data-bar="${i}">
          ${(b || []).length ? b.map((x, j) => { const c = chordOf(x, s); return `<div class="bc" style="--c:${c.col || '#556'}"><b>${c.name}</b><small>${c.ab || ''}</small><i data-del="${i}:${j}">×</i></div>`; }).join('') : '<div class="empty">+</div>'}
          <div class="bn">${i + 1}${(b || []).length === 1 ? ' <i data-split="' + i + '" title="Takt teilen (2 Akkorde)">½</i>' : ''}</div></div>`).join('')}</div>
      <div class="bands">${co.bands.map(x => `<span class="band ${x.com.length ? 'c' : x.sec ? 's' : 'n'}">${x.com.length ? '⟷ ' + x.com.join(' ') : x.sec ? '↕ Sekunde' : '·'}</span>`).join('')}</div>
      <div class="row ctl">
        <button class="primary" data-a="play">${BK.playing ? '⏹ Stopp' : '▶ Anhören'}</button>
        <label><input type="checkbox" data-loop ${BK.loop ? 'checked' : ''}> 🔁 Schleife</label>
        <label><input type="checkbox" data-voice ${s.voice !== 'root' ? 'checked' : ''}> gleiten (nächster Weg)</label>
        ${unlocked('D7') && GED.D.learned.includes('spice') || GED.D.settings.allOpen ? `<span class="seg">✨ ${['m7', 'maj7', '7'].map(x => `<button data-spice="${x}" class="${s.spice && s.spice[x] ? 'on' : ''}">${x}</button>`).join('')}</span>` : ''}
        <button data-a="rec">${BK.rec ? '⏺ Aufnahme läuft …' : '🎙 Melodie dazu'}</button>
        ${s.melodyRaw && s.melodyRaw.length ? '<button data-a="quant">🧹 Aufräumen</button>' : ''}${s.melody && s.melody.length ? `<button data-a="mdel">🗑 Melodie (${s.melody.length})</button>` : ''}
        <button data-a="voices">🗣 Stimmen</button>
        <button data-a="along">🎹 Mitspielen</button><button data-a="slow">🐢 In Ruhe üben</button>
        ${s.takte >= 4 ? '<span class="seg">Rhythmus: <button data-rh="gleich">gleich</button><button data-rh="spiegel">gespiegelt</button></span>' : ''}
        <button data-a="clear">Neu</button>
        <button class="primary" data-a="save">💾 ${o.inline ? 'Fertig – ins Liederbuch' : 'Ins Liederbuch'}</button>
      </div>
      <div class="voicesbox"></div>
      <div class="coach">${co.tips.map(([n, t]) => `<p><b>${n}</b> ${E.fmt(t)}</p>`).join('')}</div>
    </div>`;
    const q = sel => host.querySelector(sel), qa = sel => host.querySelectorAll(sel);
    const rerender = () => BK.render(host, o);
    const ti = q('.bktitle'); if (ti) ti.oninput = () => { s.title = ti.value; };
    q('[data-k]').onchange = e => BK.transpose(+e.target.value);
    q('[data-a=rotL]').onclick = () => BK.transpose(mod(s.k - 1, 12)); q('[data-a=rotR]').onclick = () => BK.transpose(mod(s.k + 1, 12));
    const mi = q('[data-minor]'); if (mi) mi.onchange = () => { s.minor = mi.checked; s.bars = s.bars.map(() => []); BK.sel = 0; rerender(); };
    qa('[data-mode]').forEach(b => b.onclick = () => { BK.mode = b.dataset.mode; rerender(); });
    const tk = q('[data-takte]'); if (tk) tk.onchange = () => { s.takte = +tk.value; rerender(); };
    q('[data-style]').onchange = e => { s.style = e.target.value; s.bpm = 0; rerender(); };
    q('[data-bpm]').oninput = e => { s.bpm = +e.target.value; q('.bpmv').textContent = s.bpm; };
    qa('[data-ab]').forEach(b => b.onclick = () => { const c = TH.fnChord(b.dataset.ab, s.k, s.minor); BK.put({ r: c.r, q: c.q, rn: c.rn }); PIANO.play({ notes: TH.rootPos(c).map(p => ({ p, t: 0, e: 1.2, v: 72 })) }, { lights: true }); });
    qa('[data-bar]').forEach(b => b.onclick = e => { if (e.target.dataset.del || e.target.dataset.split) return; BK.sel = +b.dataset.bar; rerender(); const x = (s.bars[BK.sel] || [])[0]; if (x) { const c = chordOf(x, s); PIANO.play({ notes: TH.rootPos(c).map(p => ({ p, t: 0, e: 1.2, v: 72 })) }, { lights: true }); if (window.SD && SD.svg) SD.highlight([{ c, how: 'cur' }]); } });
    qa('[data-del]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.del.split(':').map(Number); s.bars[i].splice(j, 1); BK.sel = i; rerender(); });
    qa('[data-split]').forEach(b => b.onclick = () => { const i = +b.dataset.split; s.bars[i].push(Object.assign({}, s.bars[i][0])); BK.sel = i; BK.selSub = 1; rerender(); });
    qa('[data-rh]').forEach(b => b.onclick = () => { const h = s.takte / 2, A = s.bars.slice(0, h).map(x => (x || []).length); const pat = b.dataset.rh === 'gleich' ? A : A.slice().reverse();
      for (let i = 0; i < h; i++) { const bar = s.bars[h + i] = s.bars[h + i] || []; if (!bar.length) continue; if (pat[i] === 2 && bar.length === 1) bar.push(Object.assign({}, bar[0])); if (pat[i] === 1 && bar.length === 2) bar.pop(); } rerender(); });
    qa('[data-spice]').forEach(b => b.onclick = () => { s.spice = s.spice || {}; s.spice[b.dataset.spice] = !s.spice[b.dataset.spice]; rerender(); });
    q('[data-loop]').onchange = e => { BK.loop = e.target.checked; };
    q('[data-voice]').onchange = e => { s.voice = e.target.checked ? 'near' : 'root'; rerender(); };
    q('[data-a=play]').onclick = () => BK.playing ? BK.stop() : BK.play();
    q('[data-a=rec]').onclick = () => BK.rec ? BK.stop() : BK.record();
    const qu = q('[data-a=quant]'); if (qu) qu.onclick = () => { s.melody = quantize(s.melodyRaw, STILE.timeline(s).beats); E.toast('🧹 Melodie aufgeräumt (Achtel)'); rerender(); };
    const md = q('[data-a=mdel]'); if (md) md.onclick = () => { s.melody = []; s.melodyRaw = []; rerender(); };
    q('[data-a=voices]').onclick = () => BK.showVoices(q('.voicesbox'));
    q('[data-a=along]').onclick = async () => { if (!filled()) return; BK.stop(); try { const r = await SPIELE.playAlong(Object.assign({}, s), { tempo: 0.85 }); E.toast(`✓ ${r.hit}/${r.total} getroffen`); } catch (e) {} rerender(); };
    q('[data-a=slow]').onclick = async () => { if (!filled()) return; BK.stop(); const chs = flatChords(s); E.k = s.k; E.minor = s.minor; try { await E.STEP.folge({ text: 'In Ruhe üben – die App wartet auf dich.', chords: chs.map(c => '=' + c.name.replace('♯', '#')), mode: 'du', runden: 2 }); } catch (e) {} rerender(); };
    q('[data-a=clear]').onclick = () => { if (s.bars.some(b => b && b.length) && !confirm('Neues Lied anfangen? (Das jetzige ist nur gespeichert, wenn es im Liederbuch steht.)')) return; BK.song = newSong({ k: s.k, minor: s.minor, takte: s.takte, style: s.style }); BK.sel = 0; rerender(); };
    q('[data-a=save]').onclick = () => { if (!filled()) return; if (!s.title) s.title = (o.inline && o.titel) || prompt('Wie soll dein Lied heißen?', 'Mein Lied ' + (GED.D.songs.length + 1)) || 'Mein Lied ' + (GED.D.songs.length + 1);
      const saved = GED.saveSong(JSON.parse(JSON.stringify(s))); BK.song = saved; E.toast('💾 Im Liederbuch: ' + saved.title); if (o.done) o.done(saved); else rerender(); };
    if (window.SD && SD.svg) { SD.setKey(s.k, s.minor); SD.highlight(g ? g.sug.map(ab => ({ ab, how: 'sug' })).concat(g.cur ? [{ c: g.cur, how: 'cur' }] : []) : []); SD.pick = (c) => { if (!BK.host || !document.body.contains(BK.host)) return; BK.put({ r: c.r, q: c.q, rn: c.rn }); }; }
  };
  const filled = () => { if (!BK.song.bars.some(b => b && b.length)) { E.toast('Erst Akkorde in die Kästchen legen'); return false; } return true; };
  const flatChords = s => { const out = []; s.bars.forEach(b => (b || []).forEach(x => out.push(chordOf(x, s)))); return out; };
  BK.put = (x) => { const s = BK.song; const bar = s.bars[BK.sel] = s.bars[BK.sel] || []; if (bar.length === 2 && BK.selSub === 1) { bar[1] = x; BK.selSub = 0; } else if (bar.length) bar[0] = x; else bar.push(x);
    if (BK.sel < s.takte - 1 && bar.length === 1) BK.sel++; BK.render(BK.host, BK.o); };
  BK.transpose = (k) => { const s = BK.song, d0 = mod(TH.pcOfPos(k) - TH.pcOfPos(s.k), 12), d = d0 > 6 ? d0 - 12 : d0;
    s.bars = s.bars.map(b => (b || []).map(x => ({ r: mod(x.r + d, 12), q: x.q }))); s.melody = (s.melody || []).map(m => ({ ...m, p: m.p + d })); s.melodyRaw = (s.melodyRaw || []).map(m => ({ ...m, p: m.p + d })); s.k = k;
    E.toast('Scheibe gedreht: ' + TH.keyName(k, s.minor)); BK.render(BK.host, BK.o); };
  /** am Klavier gespielter Akkord → ausgewähltes Kästchen */
  let holdT = 0; PIANO.listen('note', e => { if (!BK.host || !document.body.contains(BK.host) || BK.playing || BK.rec || E.handlers.size) return; clearTimeout(holdT);
    if (!e.on) return; holdT = setTimeout(() => { const d = TH.detect([...PIANO.held], BK.song.k); if (d && PIANO.held.size >= 3) { BK.put({ r: d.r, q: d.q }); E.toast('🎹 ' + d.name + ' eingesetzt'); } }, 280); });

  function quantize(raw, beats) { return (raw || []).map(n => ({ b: Math.round(n.b * 2) / 2, p: n.p, d: Math.max(0.5, Math.round(n.d * 2) / 2), v: n.v || 78 })).filter(n => n.b >= 0 && n.b < beats)
    .filter((n, i, a) => a.findIndex(m => m.b === n.b && m.p === n.p) === i).sort((a, b) => a.b - b.b); }

  BK.play = async (o = {}) => { const s = BK.song; if (!filled()) return; BK.stop(); BK.playing = true; BK.render(BK.host, BK.o);
    const c = STILE.arrange(s, { loops: BK.loop ? 4 : 1, light: o.light || 'rechts', countIn: !!o.countIn }); const gen = ++BK.gen;
    const tick = () => { if (gen !== BK.gen || !BK.playing) return; const t = PIANO.seqTime(); const cur = c.chords.find(x => x.t <= t && x.e > t);
      BK.host.querySelectorAll('.bar').forEach((b, i) => b.classList.toggle('play', !!cur && cur.bar === i)); if (cur && window.SD && SD.svg && cur !== BK._cur) { BK._cur = cur; SD.highlight([{ c: cur.c, how: 'cur' }]); } requestAnimationFrame(tick); };
    tick(); let ok = await PIANO.play(c, { lights: true });
    while (ok && BK.loop && BK.playing && gen === BK.gen && !o.once) ok = await PIANO.play(c, { lights: true });
    if (gen === BK.gen) { BK.playing = false; if (o.onEnd) o.onEnd(c); if (BK.host && document.body.contains(BK.host)) BK.render(BK.host, BK.o); }
    return c; };
  BK.gen = 0;
  BK.stop = () => { BK.gen++; const wasRec = BK.rec; BK.playing = false; PIANO.stopSeq(); if (wasRec) finishRec(); BK.rec = null; if (BK.host && document.body.contains(BK.host)) BK.render(BK.host, BK.o); };
  BK.record = () => { const s = BK.song; if (!filled()) return; s.melody = []; const c = STILE.arrange(s, { loops: 1, countIn: true, light: 'keins', melody: false }); c.notes.forEach(n => n.nolight = true);
    // „sichere Töne“ leuchten
    c.lights = c.lights.concat(c.chords.flatMap(x => Array.from({ length: 22 }, (_, i) => 62 + i).filter(p => x.c.pcs.includes(mod(p, 12))).map(p => ({ t: x.t, e: x.e - 0.02, p, mode: 'on' }))));
    BK.rec = { c, notes: [], open: new Map() }; const gen = ++BK.gen; BK.playing = true; BK.render(BK.host, BK.o); E.toast('🎙 Einzählen … dann rechts eine Melodie spielen');
    PIANO.play(c, { lights: true }).then(() => { if (gen === BK.gen && BK.rec) { finishRec(); BK.rec = null; BK.playing = false; BK.render(BK.host, BK.o); } }); };
  const recH = e => { const R = BK.rec; if (!R) return; const t = PIANO.seqTime(), b = (t - R.c.countIn) / R.c.spb; if (e.p < 58) return;
    if (e.on) R.open.set(e.p, { b, p: e.p, v: e.v }); else { const n = R.open.get(e.p); if (n) { R.open.delete(e.p); n.d = Math.max(0.25, b - n.b); R.notes.push(n); } } };
  PIANO.listen('note', recH);
  function finishRec() { const R = BK.rec; if (!R) return; R.open.forEach(n => { n.d = 1; R.notes.push(n); }); const s = BK.song; s.melodyRaw = R.notes.filter(n => n.b >= -0.25).map(n => ({ ...n, b: Math.max(0, n.b) }));
    s.melody = s.melodyRaw.map(n => ({ b: Math.round(n.b * 4) / 4, p: n.p, d: Math.round(n.d * 4) / 4 || 0.25, v: n.v })); E.toast(`🎙 ${s.melody.length} Töne aufgenommen`); }
  BK.showVoices = (box) => { const s = BK.song, chs = flatChords(s); if (!chs.length) return; const vs = TH.voiceSeq(chs, s.voice || 'near');
    const tops = vs.map(v => v[v.length - 1]), bass = chs.map(c => TH.bassOf(c));
    box.innerHTML = `<div class="voices"><div>Oberstimme: <b>${tops.map(p => TH.pcName(p, s.k)).join(' – ')}</b> <button data-v="top">▶</button></div><div>Bass: <b>${bass.map(p => TH.pcName(p, s.k)).join(' – ')}</b> <button data-v="bass">▶</button></div></div>`;
    box.querySelector('[data-v=top]').onclick = () => E.playNotes(tops.map((p, i) => [p, i * 0.7, 0.65]));
    box.querySelector('[data-v=bass]').onclick = () => E.playNotes(bass.map((p, i) => [p, i * 0.7, 0.65])); };

  /** im Lektions-Schritt: Promise → gespeichertes Lied (oder null) */
  BK.inline = (st) => E.guard(new Promise(res => {
    const last = st.vomLetzten && GED.D.songs.length ? JSON.parse(JSON.stringify(GED.D.songs[GED.D.songs.length - 1])) : null;
    BK.song = last ? Object.assign(last, { id: undefined, title: '', style: (st.stile || [last.style])[0] }) : newSong({ k: E.k, minor: E.minor, takte: st.takte || 4, style: (st.stile || ['ballade'])[0], spice: st.spice || {} });
    if (last && st.k != null) { BK.host = document.createElement('div'); BK.o = {}; BK.transpose(st.k); }
    if (st.vorschlag && !last) BK.song.bars = st.vorschlag.map(x => [].concat(x).filter(Boolean).map(y => { const c = E.ch(y); return { r: c.r, q: c.q, rn: c.rn }; }));
    BK.mode = st.gefuehrt ? 'reise' : 'frei'; BK.sel = BK.song.bars.findIndex(b => !b || !b.length); if (BK.sel < 0) BK.sel = 0;
    const host = E.area('<div></div>').firstChild; E.task(st.task || 'Leg Akkorde in die Kästchen (Klick auf ein Feld oder einfach am Klavier spielen), hör es dir an und speichere dein Lied.');
    E.ctrls({ next: st.optional ? 'Überspringen' : null }); E.nextFn = () => { BK.stop(); res(null); };
    BK.render(host, { inline: true, palette: st.palette, stile: st.stile, titel: st.titel, done: (s) => { BK.stop(); res(s); } });
  }));

  /* ================= Liederbuch ================= */
  BK.renderBook = (host) => {
    const songs = GED.D.songs.slice().reverse(), old = songs.filter(s => Date.now() - (s.played || s.created) > 7 * 864e5);
    host.innerHTML = `<div class="book">${old.length ? `<p class="remind">📖 Lange nicht gespielt: <b>${old.slice(0, 3).map(s => esc(s.title)).join(', ')}</b> – Zeit für ein Wiedersehen?</p>` : ''}
      ${songs.length ? songs.map(s => { const chs = flatChords(s); return `<div class="song" data-id="${s.id}"><div class="sh"><b>${esc(s.title)}</b><small>${TH.keyName(s.k, s.minor)} · ${(STILE.list[s.style] || {}).de || s.style} · ${s.bars.length} Takte${s.melody && s.melody.length ? ' · 🎵 Melodie' : ''}</small></div>
        <div class="sc">${chs.map(c => `<span style="--c:${c.col || '#556'}">${c.name}</span>`).join('')}</div>
        <div class="row"><button data-a="show">✨ Lichtshow</button><button data-a="along">🎹 Mitspielen</button><button data-a="edit">✏️ Bearbeiten</button>
        <button data-a="kd">⟲</button><button data-a="ku">⟳</button><select data-a="style">${Object.keys(STILE.list).map(id => `<option value="${id}" ${id === s.style ? 'selected' : ''}>${STILE.list[id].de}</option>`).join('')}</select>
        <button data-a="noten">🎼 Noten light</button><button data-a="del">🗑</button></div><div class="notes"></div></div>`; }).join('') : '<p class="mute">Noch leer – im Baukasten oder in den Lektionen entstehen deine Lieder.</p>'}</div>`;
    host.querySelectorAll('.song').forEach(card => { const s = GED.song(card.dataset.id); const q = a => card.querySelector(`[data-a=${a}]`);
      q('show').onclick = async () => { s.played = Date.now(); GED.save(); E.k = s.k; await PIANO.wave(700); await PIANO.play(STILE.arrange(s, { light: 'alle' }), { lights: true }); await PIANO.wave(700, false); };
      q('along').onclick = async () => { s.played = Date.now(); GED.save(); E.k = s.k; E.minor = s.minor; const st = document.querySelector('#nav [data-v=lektion]'); root.APP && APP.show('lektion'); document.querySelector('#ltitle').textContent = '🎹 ' + s.title;
        E.say('🎹 Mitspielen: **' + esc(s.title) + '**'); try { const r = await SPIELE.playAlong(s, { tempo: 0.85 }); E.fb(`✓ ${r.hit} von ${r.total} getroffen`, 'ok'); } catch (e) {} };
      q('edit').onclick = () => { BK.song = JSON.parse(JSON.stringify(s)); BK.sel = 0; BK.mode = 'frei'; root.APP && APP.show('bau'); };
      q('kd').onclick = () => { tr(s, -1); BK.renderBook(host); }; q('ku').onclick = () => { tr(s, 1); BK.renderBook(host); };
      q('style').onchange = e => { s.style = e.target.value; s.bpm = 0; GED.saveSong(s); };
      q('noten').onclick = () => { const n = card.querySelector('.notes'); n.innerHTML = n.innerHTML ? '' : notenLight(s); };
      q('del').onclick = () => { if (confirm('„' + s.title + '“ löschen?')) { GED.delSong(s.id); BK.renderBook(host); } }; });
  };
  function tr(s, dir) { const k = mod(s.k + dir, 12), d0 = mod(TH.pcOfPos(k) - TH.pcOfPos(s.k), 12), d = d0 > 6 ? d0 - 12 : d0;
    s.bars = s.bars.map(b => (b || []).map(x => ({ r: mod(x.r + d, 12), q: x.q }))); s.melody = (s.melody || []).map(m => ({ ...m, p: m.p + d })); s.k = k; GED.saveSong(s); E.toast(s.title + ' → ' + TH.keyName(k, s.minor)); }

  /* ---------- Noten light: Akkorde als ganze Noten im Klaviersystem ---------- */
  function notenLight(s) {
    const chs = flatChords(s), vs = TH.voiceSeq(chs, s.voice || 'near'), W = 70, w = 80 + chs.length * W, gap = 9;
    const LETI = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
    const stepOf = (m, c) => { const nm = c.notes.find(n => TH.parse(n).pc === mod(m, 12)) || TH.pcName(m, s.k); const L = LETI[nm[0]]; let oct = Math.floor(m / 12) - 1; if (nm.startsWith('C♭')) oct++; if (nm.startsWith('B♯')) oct--; return { st: L + 7 * oct, acc: nm.slice(1) }; };
    const yT = st => 60 - (st - 30) * gap / 2, yB = st => 150 - (st - 18) * gap / 2;
    let svg = `<svg viewBox="0 0 ${w} 190" class="noten">`;
    for (let i = 0; i < 5; i++) { svg += `<line x1="10" x2="${w - 10}" y1="${60 - i * gap}" y2="${60 - i * gap}"/><line x1="10" x2="${w - 10}" y1="${150 - i * gap}" y2="${150 - i * gap}"/>`; }
    svg += `<text x="14" y="62" class="clef">𝄞</text><text x="14" y="146" class="clefb">𝄢</text>`;
    chs.forEach((c, i) => { const x = 70 + i * W; svg += `<text x="${x - 6}" y="12" class="cn">${c.name}</text><line x1="${x + W / 2 + 4}" x2="${x + W / 2 + 4}" y1="24" y2="150" class="bl"/>`;
      vs[i].forEach(m => { const { st, acc } = stepOf(m, c), y = yT(st); svg += ledger(x, st, 30, 38, yT) + `<ellipse cx="${x + 12}" cy="${y}" rx="6.5" ry="4.5" class="nh"/>` + (acc ? `<text x="${x - 2}" y="${y + 4}" class="acc">${acc}</text>` : ''); });
      const bm = TH.bassOf(c), b = stepOf(bm, c), yb = yB(b.st); svg += ledger(x, b.st, 18, 26, yB) + `<ellipse cx="${x + 12}" cy="${yb}" rx="6.5" ry="4.5" class="nh"/>` + (b.acc ? `<text x="${x - 2}" y="${yb + 4}" class="acc">${b.acc}</text>` : ''); });
    return svg + '</svg><p class="mute">Noten light: so sähen deine Akkorde in Noten aus (rechte Hand oben, Grundton unten) – nur zum Anschauen.</p>';
  }
  function ledger(x, st, lo, hi, Y) { let s = ''; for (let l = lo - 2; l >= st; l -= 2) s += `<line x1="${x + 3}" x2="${x + 21}" y1="${Y(l)}" y2="${Y(l)}"/>`; for (let l = hi + 2; l <= st; l += 2) s += `<line x1="${x + 3}" x2="${x + 21}" y1="${Y(l)}" y2="${Y(l)}"/>`; return s; }

  root.BK = BK;
})(window);
