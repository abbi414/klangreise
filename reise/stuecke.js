/* Klangreise – einfache Stücke zum Nachspielen (eigene Kompositionen) und der Übe-Modus:
 * Anhören · Warte-Modus (die App wartet auf dich, rechts / links / beide) · Im Takt (mit Einzählen).
 * Notenschrift (pro Hand, Takte mit |):  Ton[:Finger][.][!]/Schläge
 *   C4:1/1   Ton C4, Finger 1, eine Viertel  ·  r/2 Pause  ·  C4+E4+G4/2 Akkord  ·  .  Staccato  ·  !  Akzent
 *   C5~E5/2  Tremolo/Triller (schneller Wechsel)  ·  D#5^E5/1  Vorschlag D#5 vor E5
 *   alb(C3,E3,G3)/4  Alberti-Bass (tief-hoch-Mitte-hoch, Achtel)  ·  arp(A2,E3,A3,C4)/4  Arpeggio auf/ab (Achtel)
 *   p mp mf f ff  Lautstärke ab hier */
(function (root) {
  const M = n => EPEN.m(n);
  const DYN = { pp: 34, p: 46, mp: 58, mf: 70, f: 86, ff: 100 };

  /* ================= Stücke ================= */
  const PIECES = [
    { id: 'morgenlicht', titel: 'Morgenlicht', stufe: 1, technik: 'Fünftonlage', takt: 4, bpm: 84, ped: null,
      desc: 'Rechts bleibt die Hand in der Fünftonlage (C bis G) – jeder Finger hat seine Taste. Links nur lange Töne.',
      rh: 'mf C4:1/1 D4:2/1 E4:3/1 F4:4/1 | G4:5/2 E4:3/2 | F4:4/1 E4:3/1 D4:2/1 E4:3/1 | C4:1/4 | E4:3/1 F4:4/1 G4:5/1 E4:3/1 | F4:4/1 D4:2/1 G4:5/2 | E4:3/1 D4:2/1 C4:1/1 D4:2/1 | C4:1/4',
      lh: 'mp C3:5/4 | C3:5/4 | G3:1/4 | C3:5/4 | C3:5/4 | G3:1/4 | G3:1/4 | C3:5/4' },
    { id: 'schaukel', titel: 'Schaukelboot', stufe: 2, technik: 'Dreiertakt', takt: 3, bpm: 104, ped: null,
      desc: 'Ein Walzer zum Schaukeln: eins – zwei – drei. Links Bass auf der „Eins“, dann zweimal leicht.',
      rh: 'mf E4:3/2 F4:4/1 | G4:5/3 | F4:4/2 E4:3/1 | D4:2/3 | E4:3/2 D4:2/1 | C4:1/2 D4:2/1 | E4:3/2 D4:2/1 | C4:1/3',
      lh: 'mp C3:5/1 G3:1/1 G3:1/1 | C3:5/1 G3:1/1 G3:1/1 | C3:5/1 G3:1/1 G3:1/1 | D3:4/1 G3:1/1 G3:1/1 | C3:5/1 G3:1/1 G3:1/1 | C3:5/1 G3:1/1 G3:1/1 | D3:4/1 G3:1/1 G3:1/1 | C3:5/3' },
    { id: 'inseln', titel: 'Schwarze Inseln', stufe: 0, technik: 'Pedal halten', takt: 4, bpm: 76, ped: 'takt',
      desc: 'Nur schwarze Tasten – und das Pedal bleibt jeden Takt unten. Es kann nicht falsch klingen.',
      rh: 'mp F#4/1 G#4/1 A#4/2 | C#5/1 A#4/1 G#4/2 | F#4/1 G#4/1 A#4/1 C#5/1 | D#5/4 | C#5/1 A#4/1 G#4/1 F#4/1 | G#4/1 A#4/1 G#4/2 | D#4/1 F#4/1 G#4/1 A#4/1 | F#4/4',
      lh: 'p F#2+C#3/4 | F#2+C#3/4 | D#2+A#2/4 | D#2+A#2/4 | F#2+C#3/4 | C#2+G#2/4 | D#2+A#2/4 | F#2+C#3/4' },
    { id: 'marsch', titel: 'Kleiner Marsch', stufe: 2, technik: 'Staccato', takt: 4, bpm: 104, ped: null,
      desc: 'Kurz und spritzig! Die Punkte bedeuten Staccato. Links ein Marsch-Bass (Wechselbass).',
      rh: 'f C4:1./1 E4:3./1 G4:5./1 E4:3./1 | F4:4./1 D4:2./1 G4:5/2 | E4:3./1 C4:1./1 D4:2./1 F4:4./1 | E4:3/2 r/2 | G4:5./1 F4:4./1 E4:3./1 D4:2./1 | E4:3./1 F4:4./1 G4:5/2 | F4:4./1 E4:3./1 D4:2./1 E4:3./1 | C4:1/2 r/2',
      lh: 'mf C3:5./1 r/1 G3:1./1 r/1 | G2:5./1 r/1 D3:2./1 r/1 | C3:5./1 r/1 G3:1./1 r/1 | C3:5./1 r/1 G3:1./1 r/1 | G2:5./1 r/1 D3:2./1 r/1 | C3:5./1 r/1 G3:1./1 r/1 | G2:5./1 r/1 D3:2./1 r/1 | C3:5/2 r/2' },
    { id: 'abendlied', titel: 'Abendlied', stufe: 4, technik: 'Legato & Pedalwechsel', takt: 4, bpm: 66, ped: 'takt',
      desc: 'Eine ruhige Melodie, gebunden gespielt. Links gebrochene Akkorde C – Am – F – G. Pedal in jedem Takt wechseln.',
      rh: 'mp E5:5/2 D5:4/1 C5:3/1 | C5:3/2 B4:2/1 A4:1/1 | A4:1/1 C5:2/1 D5:3/1 C5:2/1 | B4:1/2 D5:3/2 | E5:4/2 D5:3/1 C5:2/1 | E5:4/1 D5:3/1 C5:2/1 A4:1/1 | D5:4/2 B4:2/2 | C5:3/4',
      lh: 'p C3:5/1 G3:2/1 C4:1/1 G3:2/1 | A2:5/1 E3:2/1 A3:1/1 E3:2/1 | F2:5/1 C3:2/1 F3:1/1 C3:2/1 | G2:5/1 D3:2/1 G3:1/1 D3:2/1 | C3:5/1 G3:2/1 C4:1/1 G3:2/1 | A2:5/1 E3:2/1 A3:1/1 E3:2/1 | G2:5/1 D3:2/1 G3:1/1 D3:2/1 | C3+G3+C4/4' },
    { id: 'echo', titel: 'Echo im Tal', stufe: 1, technik: 'Laut & leise', takt: 4, bpm: 88, ped: null,
      desc: 'Jede Zeile erklingt erst laut (f) – und kommt dann leise (p) als Echo zurück.',
      rh: 'f C4:1/1 E4:3/1 G4:5/2 | p C4:1/1 E4:3/1 G4:5/2 | f F4:4/1 E4:3/1 D4:2/2 | p F4:4/1 E4:3/1 D4:2/2 | f E4:3/1 F4:4/1 G4:5/1 E4:3/1 | p E4:3/1 F4:4/1 G4:5/1 E4:3/1 | mf D4:2/1 F4:4/1 E4:3/1 D4:2/1 | p C4:1/4',
      lh: 'mf C3+G3/4 | p C3+G3/4 | mf G2+D3/4 | p G2+D3/4 | mf C3+G3/4 | p C3+G3/4 | mf G2+D3/4 | p C3+G3/4' },
    { id: 'gloeckchen', titel: 'Glöckchen', stufe: 4, technik: 'Tremolo', takt: 4, bpm: 72, ped: 'takt',
      desc: 'Lauter kleine Tremoli – wie Glöckchen im Wind. Locker aus dem Handgelenk drehen.',
      rh: 'mp C5~E5/2 D5~F5/2 | E5~G5/4 | F5~A5/2 E5~G5/2 | D5~F5/2 C5+E5/2 | mf C5~E5/2 D5~F5/2 | E5~G5/2 E5~A5/2 | p F5~A5/2 D5~G5/2 | C5+E5+G5/4',
      lh: 'p C3+G3/4 | C3+G3/4 | F2+C3/4 | G2+D3/2 C3+G3/2 | C3+G3/4 | C3+A3/4 | F2+C3/2 G2+D3/2 | C3+G3/4' },
    { id: 'alberti', titel: 'Alberti-Spaziergang', stufe: 4, technik: 'Alberti-Bass', takt: 4, bpm: 88, ped: null,
      desc: 'Links läuft der klassische Alberti-Bass (tief – hoch – Mitte – hoch), rechts eine heitere Melodie.',
      rh: 'mf E5:3/2 G5:5/2 | F5:4/1 E5:3/1 D5:2/2 | E5:3/1 F5:4/1 G5:5/1 E5:3/1 | D5:2/4 | E5:3/2 G5:5/2 | F5:3/1 A5:5/1 F5:3/1 C5:1/1 | D5:2/1 F5:4/1 E5:3/1 D5:2/1 | C5:1/4',
      lh: 'mp alb(C3,E3,G3)/4 | alb(B2,F3,G3)/4 | alb(C3,E3,G3)/4 | alb(B2,D3,G3)/4 | alb(C3,E3,G3)/4 | alb(A2,C3,F3)/4 | alb(B2,F3,G3)/4 | C3+E3+G3/4' },
    { id: 'mondnacht', titel: 'Mondnacht', stufe: 5, technik: 'Arpeggio & Pedal', takt: 4, bpm: 64, ped: 'takt',
      desc: 'a-Moll: Links fließt ein Arpeggio wie Wasser, rechts singt eine traurig-schöne Melodie. Pedal jeden Takt wechseln.',
      rh: 'mp E5/2 C5/1 B4/1 | A4/2 C5/2 | G4/1 C5/1 E5/2 | D5/3 B4/1 | C5/1 B4/1 A4/1 C5/1 | mf F5/2 D5/2 | B4/2 G#4/2 | p A4/4',
      lh: 'p arp(A2,E3,A3,C4)/4 | arp(F2,C3,F3,A3)/4 | arp(C3,G3,C4,E4)/4 | arp(G2,D3,G3,B3)/4 | arp(A2,E3,A3,C4)/4 | arp(D3,A3,D4,F4)/4 | arp(E2,B2,E3,G#3)/4 | A2+E3+A3/4' },
    { id: 'treppe', titel: 'Treppenläufer', stufe: 4, technik: 'Daumenuntersatz', takt: 4, bpm: 80, ped: null,
      desc: 'Die C-Dur-Tonleiter rauf und runter – mit Daumenuntersatz. Erst in Vierteln, dann doppelt so schnell.',
      rh: 'mf C4:1/1 D4:2/1 E4:3/1 F4:1/1 | G4:2/1 A4:3/1 B4:4/1 C5:5/1 | C5:5/1 B4:4/1 A4:3/1 G4:2/1 | F4:1/1 E4:3/1 D4:2/1 C4:1/1 | C4:1/0.5 D4:2/0.5 E4:3/0.5 F4:1/0.5 G4:2/0.5 A4:3/0.5 B4:4/0.5 C5:5/0.5 | C5:5/0.5 B4:4/0.5 A4:3/0.5 G4:2/0.5 F4:1/0.5 E4:3/0.5 D4:2/0.5 C4:1/0.5 | E4:3/1 D4:2/1 G4:5/2 | C4:1/4',
      lh: 'mp C3+G3/4 | G2+D3/4 | C3+G3/4 | G2+D3/2 C3+G3/2 | C3+G3/4 | G2+D3/2 C3+G3/2 | C3+G3/2 G2+D3/2 | C3+G3/4' },
    { id: 'blues', titel: 'Erster Blues', stufe: 9, technik: 'Blues & Walking Bass', takt: 4, bpm: 92, ped: null,
      desc: '12 Takte Blues in C: links ein laufender Bass, rechts ein kurzes Blues-Motiv mit der „blauen“ Note E♭.',
      rh: 'mf C5/1 D#5/0.5 E5/0.5 G5/1 r/1 | C5/1 D#5/0.5 E5/0.5 G5/1 r/1 | C5/1 D#5/0.5 E5/0.5 G5/1 A5/1 | A#5/1 G5/1 E5/2 | f F5/1 G#5/0.5 A5/0.5 C6/1 r/1 | mf C5/1 D#5/0.5 E5/0.5 G5/2 | C5/1 D#5/0.5 E5/0.5 G5/1 r/1 | r/4 | D5/1 F5/1 G5/2 | C5/1 D#5/1 C5/2 | G4/1 A#4/0.5 C5/2.5 | D5/2 B4/2',
      lh: 'mp C3/1 E3/1 G3/1 A3/1 | C3/1 E3/1 G3/1 A3/1 | C3/1 E3/1 G3/1 A3/1 | C3/1 E3/1 G3/1 A#3/1 | F2/1 A2/1 C3/1 D3/1 | F2/1 A2/1 C3/1 D#3/1 | C3/1 E3/1 G3/1 A3/1 | C3/1 E3/1 G3/1 A3/1 | G2/1 B2/1 D3/1 E3/1 | F2/1 A2/1 C3/1 D3/1 | C3/1 E3/1 G3/1 A3/1 | G2/1 B2/1 D3/1 F3/1' },
    { id: 'glocken', titel: 'Oktavenglocken', stufe: 5, technik: 'Oktaven', takt: 4, bpm: 72, ped: 'takt',
      desc: 'Die rechte Hand läutet in Oktaven: Daumen und kleiner Finger als Klammer.',
      rh: 'f C4+C5:1-5/2 E4+E5:1-5/2 | G4+G5:1-5/2 E4+E5:1-5/2 | F4+F5:1-5/2 D4+D5:1-5/2 | C4+C5:1-5/4 | mf A4+A5:1-5/2 G4+G5:1-5/2 | F4+F5:1-5/2 E4+E5:1-5/2 | D4+D5:1-5/2 G4+G5:1-5/2 | f C4+C5:1-5/4',
      lh: 'mf C3+G3/4 | C3+G3/4 | G2+D3/4 | C3+G3/4 | F2+C3/4 | C3+G3/4 | G2+D3/4 | C3+G3/4' },
    { id: 'zaun', titel: 'Über den Zaun', stufe: 3, technik: 'Übergreifen', takt: 4, bpm: 76, ped: 'takt',
      desc: 'Rechts liegen ruhige Akkorde, links hüpft die Hand über den „Zaun“ zu den hohen Glockentönen.',
      rh: 'mp C4+E4+G4/2 C4+E4+G4/2 | C4+F4+A4/2 C4+F4+A4/2 | B3+D4+G4/2 B3+D4+G4/2 | C4+E4+G4/4 | C4+E4+G4/2 C4+E4+G4/2 | C4+F4+A4/2 C4+F4+A4/2 | B3+D4+G4/2 B3+D4+G4/2 | C4+E4+G4/4',
      lh: 'mf C3/1 C6/1 r/1 G5/1 | F2/1 A5/1 r/1 F5/1 | G2/1 B5/1 r/1 D6/1 | C3/1 E6/1 C6/2 | C3/1 G5/1 r/1 C6/1 | F2/1 F5/1 r/1 A5/1 | G2/1 D6/1 r/1 B5/1 | C3/1 C6/3' },
    { id: 'tanz', titel: 'Vorschlags-Tanz', stufe: 5, technik: 'Vorschlag', takt: 4, bpm: 100, ped: null,
      desc: 'Eine verschmitzte Melodie voller kleiner Vorschläge – wie Stolperer beim Tanzen.',
      rh: 'mf D#5^E5/1 C5/1 G4/2 | F#4^G4/1 A4/1 G4/2 | D#5^E5/1 C5/1 A4/1 C5/1 | B4/2 G4/2 | C#5^D5/1 B4/1 G4/1 B4/1 | D#5^E5/1 C5/1 G4/2 | A4/1 F4/1 D#4^E4/1 D4/1 | C4/4',
      lh: 'mp C3/2 G3/2 | C3/2 G3/2 | A2/2 E3/2 | G2/2 D3/2 | G2/2 D3/2 | C3/2 G3/2 | F2/2 G2/2 | C3+G3/4' },
  ];

  /* ================= Notenschrift lesen ================= */
  function parseHand(str, hand, takt) {
    const notes = [], toks = []; let v = DYN.mf, b = 0, bar = 0;
    str.split('|').forEach((barStr, bi) => { const b0 = bi * takt; b = b0;
      barStr.trim().split(/\s+/).filter(Boolean).forEach(tok => {
        if (DYN[tok]) { v = DYN[tok]; return; }
        const m = /^(.+?)\/([\d.]+)$/.exec(tok); if (!m) throw new Error('Unlesbar: ' + tok);
        let head = m[1]; const dur = +m[2]; let fing = null, stacc = false, acc = false;
        if (head.endsWith('!')) { acc = true; head = head.slice(0, -1); }
        const fm = /^(.*?):([\d-]+)(\.?)$/.exec(head); if (fm) { head = fm[1]; fing = fm[2].split('-').map(Number); stacc = !!fm[3]; }
        else if (/^[^(]*\.$/.test(head)) { stacc = true; head = head.slice(0, -1); }
        const vel = Math.min(120, v + (acc ? 18 : 0)), len = stacc ? Math.max(0.2, dur * 0.4) : dur * 0.96;
        const T = { b, d: dur, hand, bar: bi, ps: [], fing, kind: 'n', txt: '' };
        let mm;
        if (head === 'r') { T.kind = 'r'; T.txt = '–'; }
        else if ((mm = /^(alb|arp)\((.+)\)$/.exec(head))) { const ps = mm[2].split(',').map(x => M(x.trim())); const pat = mm[1] === 'alb' ? [0, 2, 1, 2] : [0, 1, 2, 3, 2, 1, 2, 1];
          T.kind = 'fig'; T.txt = mm[1] === 'alb' ? 'Alberti ' + TH.pcName(ps[0]) : 'Arpeggio ' + TH.pcName(ps[0]); T.sub = [];
          for (let i = 0; i * 0.5 < dur - 1e-6; i++) { const p = ps[pat[i % pat.length] % ps.length]; notes.push({ b: b + i * 0.5, d: 0.48, p, v: vel - (i % 2 ? 6 : 0), h: hand, tok: toks.length }); T.sub.push({ b: b + i * 0.5, p }); }
          T.ps = [...new Set(ps)]; }
        else if (head.includes('~')) { const [a, c] = head.split('~').map(M); T.kind = 'trem'; T.ps = [a, c]; T.txt = TH.pcName(a) + '~' + TH.pcName(c);
          const step = 0.25; for (let i = 0; i * step < dur - 1e-6; i++) notes.push({ b: b + i * step, d: step * 0.95, p: i % 2 ? c : a, v: vel - 6, h: hand, tok: toks.length }); }
        else if (head.includes('^')) { const [g, p] = head.split('^').map(M); T.kind = 'grace'; T.ps = [g, p]; T.grace = g; T.txt = 'ᵛ' + TH.pcName(p);
          notes.push({ b: Math.max(0, b - 0.12), d: 0.1, p: g, v: vel - 14, h: hand, tok: toks.length, grace: true }, { b, d: len, p, v: vel + 4, h: hand, tok: toks.length }); }
        else { const ps = head.split('+').map(M); T.ps = ps; T.txt = ps.map(p => TH.pcName(p)).join('·'); ps.forEach((p, i) => notes.push({ b, d: len, p, v: vel, h: hand, tok: toks.length, f: fing ? fing[i] ?? fing[0] : null })); }
        if (stacc) T.txt += '·'; if (acc) T.txt = '>' + T.txt;
        toks.push(T); b += dur; });
      if (Math.abs(b - b0 - takt) > 1e-6) throw new Error(`Takt ${bi + 1} (${hand}) hat ${b - b0} statt ${takt} Schläge`);
      bar = bi + 1; });
    return { notes, toks, bars: bar };
  }
  function parse(pc) {
    if (pc._p) return pc._p;
    const R = parseHand(pc.rh, 'r', pc.takt), L = parseHand(pc.lh, 'l', pc.takt);
    const bars = Math.max(R.bars, L.bars), peds = [];
    if (pc.ped === 'takt') for (let i = 0; i < bars; i++) peds.push([i * pc.takt + 0.1, (i + 1) * pc.takt + (i === bars - 1 ? 0.6 : 0.08)]);
    const toks = R.toks.concat(L.toks.map(t => Object.assign(t, { tok0: R.toks.length })));
    L.notes.forEach(n => n.tok += R.toks.length);
    return (pc._p = { notes: R.notes.concat(L.notes).sort((a, b) => a.b - b.b), toks, bars, peds, beats: bars * pc.takt });
  }

  /* ================= Üben ================= */
  const ST = { list: PIECES, parse };
  ST.get = id => PIECES.find(p => p.id === id);
  const prog = () => (GED.D.pieces = GED.D.pieces || {});
  ST.progress = id => prog()[id] || {};

  /** Abspiel-Folge in Sekunden. hands: welche Hände klingen, light: welche leuchten */
  function seqOf(pc, P, o) { const spb = 60 / (pc.bpm * o.tempo), off = o.offset || 0;
    const notes = P.notes.filter(n => o.sound.includes(n.h)).map(n => ({ t: off + n.b * spb, e: off + (n.b + n.d) * spb, p: n.p, v: n.v, h: n.h === 'l' ? 'l' : 'app', nolight: !o.light.includes(n.h) }));
    const lights = P.notes.filter(n => o.light.includes(n.h) && !o.sound.includes(n.h)).map(n => ({ t: Math.max(0, off + n.b * spb - (o.lead || 0)), e: off + (n.b + n.d) * spb - 0.03, p: n.p, mode: n.grace ? 'blink' : 'on' }));
    const pedals = o.pedal ? P.peds.map(([d, u]) => [off + d * spb, off + u * spb]) : [];
    return { notes, lights, pedals, spb }; }

  const HN = { r: 'rechte Hand', l: 'linke Hand', b: 'beide Hände' };
  ST.practice = (pc, o = {}) => E.guard(new Promise((res) => {
    const P = parse(pc); let tempo = o.tempo || (pc.bpm > 95 ? 0.75 : 0.85), run = 0, cancel = null, busy = false;
    const area = E.area(`<div class="pc"><div class="pchead"><b>${pc.titel}</b><span class="pctag">${pc.technik}</span><span class="mute">${pc.takt}/4 · ${pc.bpm} bpm${pc.ped ? ' · 🦶 Pedal' : ''}</span></div>
      <div class="pcdesc">${pc.desc}</div>
      <div class="row pcmodes"><button data-m="hoer">👀 Anhören</button>
        <span class="seg">🐢 Warten: <button data-m="warten" data-h="r">rechts</button><button data-m="warten" data-h="l">links</button><button data-m="warten" data-h="b">beide</button></span>
        <span class="seg">⏱ Im Takt: <button data-m="takt" data-h="r">rechts</button><button data-m="takt" data-h="l">links</button><button data-m="takt" data-h="b">beide</button></span>
        <label class="mute">Tempo <select class="pctempo">${[0.5, 0.6, 0.7, 0.75, 0.85, 1].map(x => `<option value="${x}">${Math.round(x * 100)} %</option>`).join('')}</select></label>
        <button data-m="stop">⏹</button></div>
      <div class="pcstat"></div><div class="pcbig"></div>
      <div class="band"></div></div>`);
    const q = s => area.querySelector(s); q('.pctempo').value = String(tempo); q('.pctempo').onchange = e => tempo = +e.target.value;
    const stat = (t, cls) => { q('.pcstat').innerHTML = E.fmt(t || ''); q('.pcstat').className = 'pcstat ' + (cls || ''); };
    const big = t => { q('.pcbig').textContent = t || ''; q('.pcbig').style.display = t ? '' : 'none'; }; big('');
    // Notenband
    const band = q('.band'); band.innerHTML = Array.from({ length: P.bars }, (_, i) => `<div class="bbar"><small>${i + 1}</small><div class="br">${P.toks.filter(t => t.bar === i && t.hand === 'r').map(t => tokHtml(t)).join('')}</div><div class="bl">${P.toks.filter(t => t.bar === i && t.hand === 'l').map(t => tokHtml(t)).join('')}</div></div>`).join('');
    function tokHtml(t) { const i = P.toks.indexOf(t); return `<span class="tk${t.kind}" data-t="${i}" style="flex:${t.d}">${t.txt}${t.fing && t.kind !== 'r' ? `<sup>${t.fing.join('')}</sup>` : ''}</span>`; }
    const markTok = (ids, cls = 'now') => { band.querySelectorAll('.' + cls).forEach(e => e.classList.remove(cls)); ids.forEach(i => { const e = band.querySelector(`[data-t="${i}"]`); if (e) { e.classList.add(cls); if (cls === 'now') e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }); };
    const markPast = (b) => band.querySelectorAll('[data-t]').forEach(e => e.classList.toggle('past', P.toks[+e.dataset.t].b + P.toks[+e.dataset.t].d <= b + 1e-6));
    const stop = () => { run++; if (cancel) cancel(); cancel = null; PIANO.stopSeq(); PIANO.clearLights(); KB.setLabels({}); E.handlers.forEach(h => h._pc && E.handlers.delete(h)); big(''); busy = false; };
    const mark = (n) => { const S = ST.progress(pc.id), key = n; S[key] = true; prog()[pc.id] = S; GED.save(); };

    async function hoer() { const r = run; stat('👀 Hör zu – beide Hände leuchten mit.'); const sq = seqOf(pc, P, { tempo, sound: 'rl', light: 'rl', pedal: true });
      const list = P.toks.map((t, i) => ({ t: t.b * sq.spb, i })); await E.guard(PIANO.play({ notes: sq.notes, pedals: sq.pedals }, { lights: true, onTime: { list, cb: x => { markTok([x.i]); markPast(P.toks[x.i].b); } } }));
      if (r === run) { stat('✓ Das war ' + pc.titel + '. Jetzt du: wähl „Warten“ – die App wartet auf jeden Ton.', 'ok'); markTok([]); markPast(-1); } }

    /** Ereignisse der gewählten Hände: Figuren (Alberti/Arpeggio) Note für Note, Tremolo/Vorschlag als ein Ereignis */
    function events(hs) { const ev = [];
      P.toks.forEach((t, i) => { if (!hs.includes(t.hand) || t.kind === 'r') return;
        if (t.kind === 'fig') t.sub.forEach(x => ev.push({ b: x.b, ps: [x.p], tok: i, t }));
        else if (t.kind === 'grace') ev.push({ b: t.b, ps: [t.ps[1]], grace: t.ps[0], tok: i, t });
        else ev.push({ b: t.b, ps: t.ps, trem: t.kind === 'trem', tok: i, t, fing: t.fing }); });
      const G = []; ev.sort((x, y) => x.b - y.b).forEach(e => { const g = G.find(g => Math.abs(g.b - e.b) < 1e-3); if (g) g.ev.push(e); else G.push({ b: e.b, ev: [e] }); });
      G.forEach(g => { g.ps = [...new Set(g.ev.flatMap(e => e.ps))]; g.grace = (g.ev.find(e => e.grace) || {}).grace; g.trem = g.ev.some(e => e.trem); g.toks = [...new Set(g.ev.map(e => e.tok))]; });
      return G; }
    /** Warte-Modus: nächste Gruppe leuchtet, die App wartet; die andere Hand spielt die App */
    async function warten(h) { const r = run; const hs = h === 'b' ? 'rl' : h, other = h === 'b' ? '' : h === 'r' ? 'l' : 'r';
      const spb = 60 / (pc.bpm * tempo), groups = events(hs);
      let errors = 0; stat(`🐢 Warte-Modus (${HN[h]}): Die leuchtenden Tasten spielen – ich warte auf dich.${other ? ' Die ' + HN[other] + ' spiele ich.' : ''}`);
      const otherNotes = P.notes.filter(n => other.includes(n.h));
      const playOther = (b0, b1) => { otherNotes.filter(n => n.b >= b0 - 1e-6 && n.b < b1 - 1e-6).forEach(n => { setTimeout(() => { if (r === run) PIANO.tone(n.p, Math.max(120, n.d * spb * 1000), n.v); }, (n.b - b0) * spb * 1000); }); };
      if (groups.length && groups[0].b > 0) playOther(0, groups[0].b);
      for (let gi = 0; gi < groups.length; gi++) { if (r !== run) return; const g = groups[gi], nx = groups[gi + 1];
        const ped = P.peds.find(([d]) => Math.abs(d - 0.1 - g.b) < 1e-3);
        if (ped) stat(g.b === 0 ? '🦶 Pedal treten (und den Takt über unten lassen).' : '🦶 Neuer Takt: anschlagen, dann Pedal **wechseln** (hoch – runter).', 'info');
        else if (gi && errors === 0) stat(`🐢 Warte-Modus (${HN[h]}) · Ton ${gi + 1} von ${groups.length}`);
        markTok(g.toks); markPast(g.b);
        const lab = {}; g.ev.forEach(e => { if (e.fing) e.ps.forEach((p, i) => lab[p] = String(e.fing[i] ?? e.fing[0])); }); if (g.grace) lab[g.grace] = 'klein'; KB.setLabels(lab);
        const L = {}; g.ps.forEach(p => L[p] = 'on'); if (g.grace) L[g.grace] = 'blink'; PIANO.setLights(L);
        if (nx) PIANO.previewOn(nx.ps);
        const ok = await waitFor(g.ps, { grace: g.grace, onBad: () => errors++ }); if (nx) PIANO.previewOff(nx.ps);
        if (!ok || r !== run) return;
        playOther(g.b, nx ? nx.b : P.beats + 1); }
      PIANO.clearLights(); KB.setLabels({}); markTok([]); markPast(P.beats);
      stat(`🎉 Geschafft – ${HN[h]}! ${errors ? errors + ' kleine Fehler, kein Problem.' : 'Fehlerfrei!'} ${h !== 'b' ? 'Als Nächstes: die andere Hand oder beide.' : 'Probier jetzt „Im Takt“.'}`, 'ok');
      mark('w' + h); await PIANO.wave(700); }
    /** auf Töne warten (alle müssen seit Start gedrückt worden sein; Tremolo: beide; Vorschlag: der kleine zuerst) */
    function waitFor(ps, o) { return E.guard(new Promise(resolve => { const got = new Set(); let done = false;
      const fin = ok => { if (done) return; done = true; E.handlers.delete(h); cancel = null; setTimeout(() => KB.clearMarks(), 250); resolve(ok); };
      cancel = () => fin(false);
      const h = e => { if (!e.on) return; if (o.grace && e.p === o.grace) { KB.mark(e.p, 'ok'); return; }
        if (ps.includes(e.p)) { got.add(e.p); KB.mark(e.p, 'ok'); if (ps.every(p => got.has(p))) fin(true); }
        else { o.onBad && o.onBad(); KB.mark(e.p, 'bad'); setTimeout(() => KB.mark(e.p, null), 350); PIANO.flash(ps.filter(p => !got.has(p)), 2); } };
      h._pc = true; E.handlers.add(h); })); }

    /** Im Takt: Einzählen (groß + Klick + Puls), die App spielt die andere Hand, deine leuchtet kurz vorher */
    async function takt(h) { const r = run; const hs = h === 'b' ? 'rl' : h, other = h === 'b' ? '' : h === 'r' ? 'l' : 'r';
      const spb = 60 / (pc.bpm * tempo), ci = pc.takt * spb, lead = GED.D.settings.lead ?? 0.3;
      const sq = seqOf(pc, P, { tempo, sound: other, light: hs, pedal: !hs.includes('l'), offset: ci, lead });
      const first = P.toks.filter(t => hs.includes(t.hand) && t.kind !== 'r').sort((a, b) => a.b - b.b)[0];
      for (let i = 0; i < pc.takt; i++) sq.lights.push({ t: i * spb, e: i * spb + spb * 0.45, p: (first && first.ps[0]) || 60, mode: 'on' });
      const targets = events(hs).map(g => ({ t: ci + g.b * spb, ps: g.ps, hit: false }));
      let hits = 0; stat(`⏱ Im Takt (${HN[h]}): Ich zähle ${pc.takt} Schläge ein – dann geht’s los. Das Licht kommt kurz vor jedem Ton.`);
      const hnd = e => { if (!e.on) return; const t = PIANO.seqTime(); const x = targets.find(x => !x.hit && x.ps.includes(e.p) && t >= x.t - 0.3 && t <= x.t + 0.35);
        if (x) { x.hit = true; hits++; KB.mark(e.p, 'ok'); setTimeout(() => KB.mark(e.p, null), 200); } };
      hnd._pc = true; E.handlers.add(hnd);
      const list = []; for (let i = 0; i < pc.takt; i++) list.push({ t: i * spb, n: pc.takt - i });
      P.toks.forEach((t, i) => list.push({ t: ci + t.b * spb, i }));
      try { await E.guard(PIANO.play(sq, { lights: true, onTime: { list, cb: x => { if (x.n) { big(x.n); PIANO.click(x.n === pc.takt); } else { if (big && q('.pcbig').textContent) big(''); markTok([x.i]); markPast(P.toks[x.i].b); stat(`⏱ Im Takt (${HN[h]}) · ✓ ${hits} / ${targets.length}`); } } } })); }
      finally { E.handlers.delete(hnd); }
      if (r !== run) return; big(''); markTok([]); const pct = Math.round(hits / Math.max(1, targets.length) * 100);
      stat(`${pct >= 80 ? '🎉' : '✓'} ${hits} von ${targets.length} Tönen im Takt getroffen (${pct} %). ${pct >= 80 ? 'Super! Versuch ein schnelleres Tempo.' : 'Langsamer stellen oder erst im Warte-Modus üben.'}`, pct >= 80 ? 'ok' : 'info');
      if (pct >= 80) { mark('t' + h); await PIANO.wave(700); } }

    const start = async (m, h) => { stop(); const r = run; busy = true; area.querySelectorAll('.pcmodes button').forEach(b => b.classList.toggle('on', b.dataset.m === m && (b.dataset.h || '') === (h || '')));
      try { if (m === 'hoer') await hoer(); else if (m === 'warten') await warten(h); else if (m === 'takt') await takt(h); }
      catch (e) { if (!(e instanceof E.Abbruch)) { console.error(e); stat('Hoppla: ' + e.message, 'bad'); } }
      busy = false; };
    area.querySelectorAll('.pcmodes [data-m]').forEach(b => b.onclick = () => { if (b.dataset.m === 'stop') { stop(); stat('⏹ Angehalten.'); return; } start(b.dataset.m, b.dataset.h).catch(() => {}); });
    E.ctrls({ next: o.inline ? 'Weiter →' : '✓ Fertig' }); E.nextFn = () => { stop(); res(true); };
    if (o.modus) start(o.modus === 'warten' ? 'warten' : o.modus, o.haende || 'r').catch(() => {}); else stat('Wähl einen Modus: erst **Anhören**, dann **Warten** (Hand für Hand), zum Schluss **Im Takt**.');
  }));

  ST.check = () => PIECES.map(p => { try { parse(p); return null; } catch (e) { return p.id + ': ' + e.message; } }).filter(Boolean);
  root.ST = ST;
})(window);
