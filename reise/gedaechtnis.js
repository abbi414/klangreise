/* Klangreise – Lernstand, Gedächtnis-Kiste (Leitner/SRS), Liederbuch-Speicher.
 * Gespeichert in localStorage und zusätzlich über server.py als reise-daten.json im Projektordner. */
(function (root) {
  const KEY = 'reise.v1', DAY = 864e5, INT = [1, 3, 7, 14, 30];
  const fresh = () => ({ v: 1, saved: 0, created: Date.now(),
    settings: { sound: 'auto', light: true, disc: false, tts: false, names: 'c', unit: 10, speed: 1, lead: 0, deNames: false, remote: true },
    lessons: {}, learned: ['T'], skill: {}, cards: {}, songs: [], lastVisit: 0, visits: 0, log: [] });
  const G = { D: fresh(), listeners: [] };

  function merge(base, d) { const out = Object.assign(fresh(), d || {}); out.settings = Object.assign(fresh().settings, (d || {}).settings || {}); return out; }
  G.load = async () => {
    let local = null, server = null;
    try { local = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    try { const r = await fetch('/reise/daten', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j && j.v) server = j; } } catch (e) {}
    const best = [local, server].filter(Boolean).sort((a, b) => (b.saved || 0) - (a.saved || 0))[0];
    G.D = merge(fresh(), best); G.serverOk = server !== null || G.serverOk;
    return G.D;
  };
  let tmr = 0;
  G.save = () => {
    G.D.saved = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(G.D)); } catch (e) {}
    clearTimeout(tmr); tmr = setTimeout(() => { fetch('/reise/daten', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(G.D) }).catch(() => {}); }, 800);
    G.listeners.forEach(f => f());
  };
  G.onChange = f => G.listeners.push(f);
  G.exportJson = () => JSON.stringify(G.D, null, 1);
  G.importJson = (txt) => { const d = JSON.parse(txt); if (!d || !d.v) throw new Error('Keine Klangreise-Datei'); G.D = merge(fresh(), d); G.save(); };
  G.reset = () => { G.D = fresh(); G.save(); };

  /* ---------- Besuche (Willkommen zurück) ---------- */
  G.visit = () => { const last = G.D.lastVisit || 0, gap = last ? (Date.now() - last) / DAY : 0; G.D.lastVisit = Date.now(); G.D.visits++; G.save(); return { first: !last, gap }; };

  /* ---------- Lektionen & Gelerntes ---------- */
  G.done = id => !!(G.D.lessons[id] && G.D.lessons[id].done);
  G.finishLesson = (id, learned = []) => { const L = G.D.lessons[id] || (G.D.lessons[id] = { count: 0 }); L.done = L.done || Date.now(); L.last = Date.now(); L.count++;
    learned.forEach(ab => { if (!G.D.learned.includes(ab)) G.D.learned.push(ab); }); G.log('Lektion geschafft: ' + id); G.save(); };
  G.learn = ab => { if (!G.D.learned.includes(ab)) { G.D.learned.push(ab); G.save(); } };
  G.log = t => { G.D.log.push({ t: Date.now(), txt: t }); if (G.D.log.length > 300) G.D.log.splice(0, 100); };

  /* ---------- Hilfe-Stufe je Griff (Scaffolding & Fading) ---------- */
  // 0 Licht sofort · 1 Licht nach 3 s · 2 nur Grundton · 3 Licht nur auf Anfrage · 4 ohne Hilfe
  G.level = id => G.D.skill[id] ?? 0;
  G.setLevel = (id, l) => { G.D.skill[id] = Math.max(0, Math.min(4, l)); G.save(); };

  /* ---------- Gedächtnis-Kiste ---------- */
  G.addCard = (c) => { if (!c || !c.id) return; if (G.D.cards[c.id]) { Object.assign(G.D.cards[c.id], c, { box: G.D.cards[c.id].box, due: G.D.cards[c.id].due }); return; }
    G.D.cards[c.id] = Object.assign({ box: 1, due: Date.now() + DAY, fails: 0, streakBad: 0, added: Date.now() }, c); G.save(); };
  G.cards = () => Object.values(G.D.cards);
  G.due = (now = Date.now()) => G.cards().filter(c => c.due <= now).sort((a, b) => a.due - b.due);
  /** Antwort: true/false → {repeat: true}, wenn zweimal hintereinander nicht gewusst */
  G.answer = (id, ok) => { const c = G.D.cards[id]; if (!c) return {};
    if (ok) { c.box = Math.min(INT.length, c.box + (c.streakBad ? 0 : 1)); c.due = Date.now() + INT[c.box - 1] * DAY; c.streakBad = 0; }
    else { c.box = Math.max(1, c.box - 1); c.due = Date.now() + 10 * 60e3; c.fails++; c.streakBad++; }
    c.last = Date.now(); G.save(); const rep = c.streakBad >= 2; if (rep) c.streakBad = 0; return { repeat: rep, card: c }; };
  G.boxes = () => { const b = [0, 0, 0, 0, 0]; G.cards().forEach(c => b[c.box - 1]++); return b; };
  G.nextDue = () => { const c = G.cards().sort((a, b) => a.due - b.due)[0]; return c ? c.due : null; };

  /* ---------- Liederbuch ---------- */
  G.saveSong = (s) => { s.id = s.id || 'l' + Date.now().toString(36); s.changed = Date.now(); s.created = s.created || Date.now();
    const i = G.D.songs.findIndex(x => x.id === s.id); if (i >= 0) G.D.songs[i] = s; else G.D.songs.push(s); G.log('Lied gespeichert: ' + s.title); G.save(); return s; };
  G.delSong = id => { G.D.songs = G.D.songs.filter(s => s.id !== id); G.save(); };
  G.song = id => G.D.songs.find(s => s.id === id);

  root.GED = G;
})(window);
