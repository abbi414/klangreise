/* Klangreise – Begleitstile. Baut aus einer Akkordfolge ein Stück über die Kompositions-API (epen/api.js).
 * song = {k, minor, bpm, style, bars:[[{r,q,ab?}, …], …], melody:[{b,p,d,v}], voice:'near'|'root', spice}
 */
(function (root) {
  const STILE = {
    block: { de: 'Blockakkorde', meter: 4 },
    ballade: { de: 'Ballade', meter: 4 },
    pop: { de: 'Pop', meter: 4 },
    walzer: { de: 'Walzer (3/4)', meter: 3 },
    marsch: { de: 'Marsch (Wechselbass)', meter: 4 },
    gebrochen: { de: 'Gebrochener Akkord', meter: 4 },
    film: { de: 'Filmmusik', meter: 4 },
    boogie: { de: 'Boogie', meter: 4 },
    jazz: { de: 'Jazz-Café', meter: 4 },
  };
  const BPM = { block: 72, ballade: 70, pop: 92, walzer: 120, marsch: 104, gebrochen: 76, film: 64, boogie: 120, jazz: 96 };

  /** Akkordfolge eines Liedes: [{bar, beat, len, c (Akkord-Objekt), v (Lage)}] */
  function timeline(song) {
    const meter = (STILE[song.style] || STILE.block).meter, out = [];
    const chs = []; song.bars.forEach((bar, bi) => { const parts = bar.filter(Boolean); parts.forEach((x, i) => {
      let c = TH.chord(x.r, x.q, song.k, song.minor, x.rn); const f = TH.fnOf(c.r, c.q, song.k, song.minor); if (f) Object.assign(c, { ab: f.ab, col: f.col, a: f.a });
      if (song.spice && song.spice[c.q === 'min' ? 'm7' : c.ab === 'D' ? '7' : c.q === 'maj' ? 'maj7' : 'x']) c = Object.assign(TH.spice(c, 'auto', song.k), { ab: c.ab, col: c.col, a: c.a });
      chs.push(c); out.push({ bar: bi, beat: bi * meter + i * meter / parts.length, len: meter / parts.length, c }); }); });
    const vs = TH.voiceSeq(chs, song.voice || 'near'); out.forEach((x, i) => { x.v = vs[i]; x.bass = TH.bassOf(x.c); });
    return { list: out, meter, beats: song.bars.length * meter };
  }

  /** Stück bauen. o: {loops, countIn, hands:'beide'|'links'|'rechts', light:'rechts'|'alle'|'melodie'|'keins', melody:true} */
  function arrange(song, o = {}) {
    const tl = timeline(song), bpm = song.bpm || BPM[song.style] || 80, loops = o.loops || 1, ci = o.countIn ? tl.meter : 0;
    const style = song.style || 'block', light = o.light || 'rechts', hands = o.hands || 'beide';
    const piece = { build(a) {
      a.bpm(bpm * (o.tempo || 1));
      for (let L = 0; L < loops; L++) {
        const off = ci + L * tl.beats;
        tl.list.forEach((x, idx) => {
          const B = off + x.beat, len = x.len, v = x.v, b = x.bass, c = x.c, top = v[v.length - 1];
          const R = (bb, ps, d, vel) => { if (hands !== 'links') a.ch(bb, ps, d, vel, 'r'); };
          const Lh = (bb, p, d, vel) => { if (hands !== 'rechts') a.n(bb, p, d, vel, 'l'); };
          const fifth = b + 7, oct = b + 12, third = b + (c.q === 'min' || c.q === 'm7' ? 3 : 4);
          switch (style) {
            case 'ballade': { const arp = [b, fifth, oct, oct + (third - b)]; for (let i = 0; i < len * 2; i++) Lh(B + i * 0.5, arp[i % 4], 0.5, 58);
              R(B, v, Math.min(2, len), 62); if (len > 2) R(B + 2, v, len - 2, 56); if (hands !== 'rechts') a.ped(B + 0.02, B + len - 0.05); break; }
            case 'pop': { Lh(B, b, 1.4, 72); if (len >= 3) Lh(B + 1.5, b, 0.5, 60), Lh(B + 2, b, 1, 68); if (len >= 4) Lh(B + 3.5, fifth, 0.5, 58);
              const hits = [0, 1.5, 2, 3].filter(t => t < len); hits.forEach(t => R(B + t, v, t === 1.5 ? 0.5 : 0.9, t ? 58 : 68)); break; }
            case 'walzer': { Lh(B, b, 1, 72); for (let t = 1; t < len; t++) R(B + t, v, 0.85, 54); if (len < 2) R(B, v, len, 58); break; }
            case 'marsch': { Lh(B, b, 1, 76); if (len >= 2) R(B + 1, v, 0.8, 60); if (len >= 3) Lh(B + 2, fifth - 12 >= 36 ? fifth - 12 : fifth, 1, 70); if (len >= 4) R(B + 3, v, 0.8, 60); if (len < 2) R(B + 0.5, v, len - 0.5, 58); break; }
            case 'gebrochen': { Lh(B, b, len, 60); const up = v.concat(v.slice(1, -1).reverse()); for (let i = 0; i < len * 2; i++) { const p = up[i % up.length]; if (hands !== 'links') a.n(B + i * 0.5, p, 0.5, 60, 'r'); } if (hands !== 'rechts') a.ped(B + 0.02, B + len - 0.05); break; }
            case 'film': { Lh(B, b - 12 >= 28 ? b - 12 : b, len, 52); Lh(B, fifth - 12 >= 33 ? fifth - 12 : fifth, len, 46); R(B, v, len, 50);
              const hi = v.map(p => p + 12); for (let i = 0; i < len * 2; i++) a.n(B + i * 0.5, hi[(i * 2 + idx) % hi.length], 0.5, 34, 'r'); if (hands !== 'rechts') a.ped(B + 0.02, B + len - 0.05); break; }
            case 'boogie': { const six = b + 9, sev = b + 10, pat = [b, third, fifth, six, sev, six, fifth, third];
              for (let i = 0; i < len * 2; i++) Lh(B + i * 0.5 + (i % 2 ? 0.16 : 0), pat[i % 8], 0.4, i % 2 ? 58 : 70);
              [1.66, 3].filter(t => t < len).forEach(t => R(B + t, v, 0.4, 64)); if (len < 2) R(B, v, len, 60); break; }
            case 'jazz': { Lh(B, b, 1, 66); if (len >= 3) Lh(B + 2, fifth, 1, 58); [0.66, 2.66].filter(t => t < len).forEach(t => R(B + t, v, 0.5, 56)); if (len < 1) R(B, v, len, 56); break; }
            default: { Lh(B, b, len, 64); R(B, v, len, 66); }
          }
          a.section(B, c.name);
        });
        if (o.melody !== false) (song.melody || []).forEach(m => a.n(off + m.b, m.p, m.d, m.v || 78, 'm'));
      }
      if (ci) for (let i = 0; i < ci; i++) a.light(i, 108 - 0, 0.4, 'on');
    } };
    const c = EPEN.compile(piece);
    // Hand 'm' (Melodie) wird von api.js als 'r' gespeichert → nachträglich markieren
    const melSet = new Set(); if (o.melody !== false) for (let L = 0; L < loops; L++) (song.melody || []).forEach(m => melSet.add(Math.round((ci + L * tl.beats + m.b) * 60 / (bpm * (o.tempo || 1)) * 1000) + ':' + m.p));
    const spb = 60 / (bpm * (o.tempo || 1));
    c.notes.forEach(n => { if (melSet.has(Math.round(n.t * 1000) + ':' + n.p)) n.h = 'm';
      n.nolight = !(light === 'alle' || (light === 'rechts' && n.h === 'r') || (light === 'melodie' && n.h === 'm') || (light === 'links' && n.h === 'l')); });
    c.lights = []; // Einzähler: Puls auf dem höchsten C
    if (ci) for (let i = 0; i < ci; i++) c.lights.push({ t: i * spb, e: i * spb + spb * 0.45, p: 96, mode: 'on' });
    c.spb = spb; c.countIn = ci * spb; c.tl = tl; c.loopDur = tl.beats * spb; c.bpm = bpm * (o.tempo || 1);
    c.chords = []; for (let L = 0; L < loops; L++) tl.list.forEach(x => c.chords.push({ t: (ci + L * tl.beats + x.beat) * spb, e: (ci + L * tl.beats + x.beat + x.len) * spb, ...x }));
    return c;
  }

  root.STILE = { list: STILE, BPM, timeline, arrange };
})(window);
