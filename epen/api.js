/* Klavier-Epen – Kompositions-API.
 * Jedes Stück ist eine Datei epen/stuecke/NN-name.js, die sich so registriert:
 *
 *   EPEN.add({ id:'05', title:'…', homage:'Frédéric Chopin', form:'Ballade', key:'g-Moll',
 *              desc:'1–2 Sätze', build(a){ a.bpm(72); a.n(0,'G2',1,70,'l'); … } });
 *
 * Zeit in Schlägen (Vierteln), ab 0. Tonhöhen als MIDI-Zahl oder Name ('C4' = 60, 'F#5', 'Bb2').
 * Hände: 'r' (rechts) / 'l' (links) – bestimmt den Lichtkanal am Piano.
 * Läuft im Browser (window.EPEN) und in Node (require) – für die Prüfung mit epen/check.js.
 */
(function (root) {
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11, H: 11 };
  function m(p) {
    if (typeof p === 'number') return Math.round(p);
    const r = /^([A-Ha-h])([#b]*)(-?\d)$/.exec(String(p).trim());
    if (!r) throw new Error('Unbekannte Tonhöhe: ' + p);
    let v = PC[r[1].toUpperCase()] + (r[2].split('#').length - 1) - (r[2].split('b').length - 1);
    return v + (Number(r[3]) + 1) * 12;
  }
  const Q = {
    maj: [0, 4, 7], min: [0, 3, 7], m: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8], sus2: [0, 2, 7], sus4: [0, 5, 7],
    7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], mmaj7: [0, 3, 7, 11], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9],
    6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 9: [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], add9: [0, 4, 7, 14],
    '7b9': [0, 4, 7, 10, 13], '7#9': [0, 4, 7, 10, 15], '7#11': [0, 4, 7, 10, 18], 11: [0, 4, 7, 10, 14, 17], 13: [0, 4, 7, 10, 14, 21],
    mystic: [0, 6, 10, 16, 21, 26], // Skrjabins Prometheus-Akkord
  };
  const SC = {
    major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], harmonic: [0, 2, 3, 5, 7, 8, 11], melodic: [0, 2, 3, 5, 7, 9, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10],
    whole: [0, 2, 4, 6, 8, 10], octatonic: [0, 1, 3, 4, 6, 7, 9, 10], pentatonic: [0, 2, 4, 7, 9], blues: [0, 3, 5, 6, 7, 10],
    chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], hungarian: [0, 2, 3, 6, 7, 8, 11],
  };

  function makeApi() {
    const S = { tempo: [{ beat: 0, bpm: 90 }], notes: [], lights: [], pedals: [], sections: [] };
    const clampV = v => Math.max(1, Math.min(127, Math.round(v == null ? 80 : v)));
    const a = {
      m, Q, SC,
      /** Grundtempo (Viertel pro Minute) ab Schlag 0 */
      bpm(b) { S.tempo[0].bpm = b; return a; },
      /** Tempowechsel ab Schlag `beat` */
      tempo(beat, b) { S.tempo.push({ beat, bpm: b }); return a; },
      /** allmählicher Tempowechsel (rit./accel.) von `from` bis `to` Schlag */
      rit(from, to, b1, b2, steps = 12) {
        for (let i = 0; i <= steps; i++) S.tempo.push({ beat: from + (to - from) * i / steps, bpm: b1 + (b2 - b1) * i / steps });
        return a;
      },
      /** eine Note: Beginn, Tonhöhe, Dauer (Schläge), Lautstärke 1–127, Hand 'r'/'l' */
      n(beat, p, dur = 1, vel = 80, hand = 'r') {
        const pm = m(p); if (pm < 21 || pm > 108 || !(dur > 0)) return a; // außerhalb der 88 Tasten: weglassen
        S.notes.push({ b: beat, d: dur, p: pm, v: clampV(vel), h: hand === 'l' ? 'l' : 'r' }); return a;
      },
      /** Akkord (alle Töne gleichzeitig) */
      ch(beat, ps, dur = 1, vel = 80, hand = 'r') { ps.forEach(p => a.n(beat, p, dur, vel, hand)); return a; },
      /** gebrochener Akkord / Lauf: Töne nacheinander im Abstand `step`, jeder klingt `dur` */
      arp(beat, ps, step = 0.25, dur = 0.25, vel = 80, hand = 'r') { ps.forEach((p, i) => a.n(beat + i * step, p, dur, vel, hand)); return a; },
      /** Haltepedal von `beat` bis `upBeat` */
      ped(beat, upBeat) { S.pedals.push([beat, upBeat]); return a; },
      /** nur Licht (kein Ton): mode 'on' oder 'flash' */
      light(beat, p, dur = 1, mode = 'on', _sweep = false) { const pm = m(p); if (pm >= 21 && pm <= 108) S.lights.push({ b: beat, d: dur, p: pm, mode, sweep: _sweep }); return a; },
      /** Licht-Lauf über die Tasten von `from` bis `to` innerhalb `total` Schlägen */
      sweep(beat, from, to, total = 2, mode = 'on', width = 0.5) {
        const f = m(from), t = m(to), k = Math.abs(t - f) || 1, dir = t > f ? 1 : -1;
        for (let i = 0; i <= k; i++) a.light(beat + total * i / k, f + dir * i, width, mode, true); // im Player als Glissando hörbar
        return a;
      },
      /** Abschnittsname für die Anzeige */
      section(beat, name) { S.sections.push({ b: beat, name }); return a; },
      /** Akkordtöne: chord('D4','m7') → [62,65,69,72]; inv = Umkehrung (0,1,2,…) */
      chord(root, q = 'maj', inv = 0) {
        const r = m(root), iv = Q[q]; if (!iv) throw new Error('Unbekannte Akkordart: ' + q);
        let ps = iv.map(x => r + x); for (let i = 0; i < inv; i++) ps.push(ps.shift() + 12); return ps;
      },
      /** Tonleiter: scale('A3','harmonic',15) → 15 Töne aufwärts (negativ: abwärts) */
      scale(root, mode = 'major', count = 8) {
        const r = m(root), iv = SC[mode]; if (!iv) throw new Error('Unbekannte Skala: ' + mode);
        const out = [], n = Math.abs(count);
        for (let i = 0; i < n; i++) { const k = count >= 0 ? i : -i; const o = Math.floor(k / iv.length), j = ((k % iv.length) + iv.length) % iv.length; out.push(r + iv[j] + 12 * o); }
        return out;
      },
      /** reproduzierbarer Zufall (0…1) */
      rng(seed = 1) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); },
    };
    return { a, S };
  }

  /** Stück übersetzen: Schläge → Sekunden */
  function compile(piece) {
    const { a, S } = makeApi();
    piece.build(a);
    const tm = S.tempo.slice().sort((x, y) => x.beat - y.beat);
    const segs = []; let sec = 0;
    tm.forEach((t, i) => { if (i > 0) { const p = tm[i - 1]; sec += (t.beat - p.beat) * 60 / p.bpm; } segs.push({ beat: t.beat, bpm: t.bpm, sec }); });
    const T = b => { let s = segs[0]; for (const g of segs) { if (g.beat <= b) s = g; else break; } return s.sec + (b - s.beat) * 60 / s.bpm; };
    const notes = S.notes.map(x => ({ t: T(x.b), e: T(x.b + x.d), p: x.p, v: x.v, h: x.h })).sort((x, y) => x.t - y.t || x.p - y.p);
    const lights = S.lights.map(x => ({ t: T(x.b), e: T(x.b + x.d), p: x.p, mode: x.mode, sweep: !!x.sweep })).sort((x, y) => x.t - y.t);
    const pedals = S.pedals.map(([d, u]) => [T(d), T(u)]).sort((x, y) => x[0] - y[0]);
    const sections = S.sections.map(x => ({ t: T(x.b), name: x.name })).sort((x, y) => x.t - y.t);
    const end = Math.max(0, ...notes.map(x => x.e), ...lights.map(x => x.e), ...pedals.map(x => x[1]));
    return { notes, lights, pedals, sections, duration: end };
  }

  const EPEN = root.EPEN || { pieces: [] };
  EPEN.add = p => { EPEN.pieces.push(p); };
  EPEN.compile = compile;
  EPEN.m = m;
  root.EPEN = EPEN;
  if (typeof module !== 'undefined') module.exports = EPEN;
})(typeof window !== 'undefined' ? window : globalThis);
