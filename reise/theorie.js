/* Klangreise – Musiktheorie wie auf der Magic-Chords-Scheibe (Beginner-Seite).
 * Tonarten als Position im Quintenzirkel: k = 0 C, 1 G, 2 D … 11 F (wie der Start-Pfeil der Scheibe).
 * Akkorde: {r: Grundton 0–11, q: Akkordart} – daraus Name, Töne, Funktion, Platz auf der Scheibe.
 */
(function (root) {
  const mod = (a, n) => ((a % n) + n) % n;
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], NAT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯/G♭', 'D♭', 'A♭', 'E♭', 'B♭', 'F'];
  const MIN3 = ['E', 'B', 'F♯', 'C♯', 'G♯', 'E♭/D♯', 'B♭', 'F', 'C', 'G', 'D', 'A']; // Moll zwischen k und k+1 (Außenring)
  const PAR = ['C', 'G', 'D', 'A', 'E', 'B', 'G♭/F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F'];  // Mittelring (Moll-Tonika unter Start)
  const PCN_S = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const PCN_F = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const PCN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const first = n => n.split('/')[0];

  function parse(n) {
    n = String(n).replace(/#/g, '♯').replace(/(^[A-G])b/, '$1♭');
    const l = LET.indexOf(n[0].toUpperCase()); let a = 0;
    for (const ch of n.slice(1)) { if (ch === '♯') a++; else if (ch === '♭') a--; else if (ch === '𝄪') a += 2; }
    return { l, a, pc: mod(NAT[n[0].toUpperCase()] + a, 12) };
  }
  const accStr = a => a === 0 ? '' : a === 1 ? '♯' : a === 2 ? '𝄪' : a === -1 ? '♭' : a === -2 ? '♭♭' : '';
  function spell(rootName, steps, semis) {
    const r = parse(rootName); const L = LET[(r.l + steps) % 7];
    let a = mod((r.pc + semis) - NAT[L], 12); if (a > 6) a -= 12; return L + accStr(a);
  }

  /** Akkordarten: Halbtöne, Buchstabenschritte (für die Schreibweise), Endung */
  const Q = {
    maj: { s: [0, 4, 7], st: [0, 2, 4], suf: '', de: 'Dur' },
    min: { s: [0, 3, 7], st: [0, 2, 4], suf: 'm', de: 'Moll' },
    dim: { s: [0, 3, 6], st: [0, 2, 4], suf: '°', de: 'vermindert' },
    aug: { s: [0, 4, 8], st: [0, 2, 4], suf: '+', de: 'übermäßig' },
    dom7: { s: [0, 4, 7, 10], st: [0, 2, 4, 6], suf: '7', de: 'Septakkord' },
    maj7: { s: [0, 4, 7, 11], st: [0, 2, 4, 6], suf: 'maj7', de: 'Major-Sept' },
    m7: { s: [0, 3, 7, 10], st: [0, 2, 4, 6], suf: 'm7', de: 'Moll-Sept' },
    6: { s: [0, 4, 7, 9], st: [0, 2, 4, 5], suf: '6', de: 'Sext-Akkord' },
    m6: { s: [0, 3, 7, 9], st: [0, 2, 4, 5], suf: 'm6', de: 'Moll-Sext' },
    sus4: { s: [0, 5, 7], st: [0, 3, 4], suf: 'sus4', de: 'Vorhalt (sus4)' },
    sus2: { s: [0, 2, 7], st: [0, 1, 4], suf: 'sus2', de: 'sus2' },
    add9: { s: [0, 4, 7, 14], st: [0, 2, 4, 1], suf: 'add9', de: 'mit None' },
    9: { s: [0, 4, 7, 10, 14], st: [0, 2, 4, 6, 1], suf: '9', de: 'Nonen-Akkord' },
    m9: { s: [0, 3, 7, 10, 14], st: [0, 2, 4, 6, 1], suf: 'm9', de: 'Moll-None' },
    5: { s: [0, 7], st: [0, 4], suf: '5', de: 'Power-Chord' },
  };

  /** Farben der Beginner-Seite (wie index.html, COLB) */
  const COL = { T: '#d6283b', S: '#f2c230', D: '#2e9e4a', Tp: '#ee7d2f', Sp: '#e8d9a8', Dp: '#f4d03f', DD: '#d877b8', DDp: '#d877b8',
    SS: '#8a4b2a', SSp: '#e08a3c', 'mᵒ': '#1f6fd1', 'mₒ': '#ee8a2f', 'Mᵒ': '#1f6fd1', 'Mₒ': '#ee8a2f', D7: '#2e9e4a', ZD: '#9aa7c7',
    t: '#d6283b', s: '#f2c230', d: '#2e9e4a', tP: '#ee7d2f', sP: '#e8d9a8', dP: '#f4d03f' };

  /** Funktionen in Dur. j = Platz im Quintenzirkel relativ zu Start, a = Winkel auf der Scheibe */
  const FN = [
    { ab: 'T', name: 'Tonika', bild: 'Zuhause', rn: 'I', j: 0, q: 'maj', a: 0, ring: 'aussen' },
    { ab: 'S', name: 'Subdominante', bild: 'Ausflug (Nachbar links)', rn: 'IV', j: -1, q: 'maj', a: -30, ring: 'aussen' },
    { ab: 'D', name: 'Dominante', bild: 'Spannung, will heim (Nachbar rechts)', rn: 'V', j: 1, q: 'maj', a: 30, ring: 'aussen' },
    { ab: 'Tp', name: 'Tonika-Parallele', bild: 'Moll-Schwester von Zuhause', rn: 'VI', j: -1, q: 'min', a: -15, ring: 'aussen', rel: 0 },
    { ab: 'Sp', name: 'Subdominant-Parallele', bild: 'Moll-Schwester des Ausflugs', rn: 'II', j: -2, q: 'min', a: -45, ring: 'aussen', rel: -1 },
    { ab: 'Dp', name: 'Dominant-Parallele', bild: 'Moll-Schwester der Spannung', rn: 'III', j: 0, q: 'min', a: 15, ring: 'aussen', rel: 1 },
    { ab: 'D7', name: 'Dominantseptakkord', bild: 'Spannung mit Würze – will 1 Grad nach links', rn: 'V7', j: 1, q: 'dom7', a: 30, ring: 'sept' },
    { ab: 'DD', name: 'Doppeldominante', bild: 'die Dominante der Dominante', j: 2, q: 'maj', a: 60, ring: 'aussen' },
    { ab: 'SS', name: 'Doppelsubdominante', bild: 'der Ausflug vom Ausflug', j: -2, q: 'maj', a: -60, ring: 'aussen' },
    { ab: 'DDp', name: 'Doppeldominant-Parallele', j: 1, q: 'min', a: 45, ring: 'aussen', rel: 2 },
    { ab: 'SSp', name: 'Doppelsubdominant-Parallele', j: -3, q: 'min', a: -75, ring: 'aussen', rel: -2 },
    { ab: 'DD7', name: 'Doppeldominant-Septakkord', j: 2, q: 'dom7', a: 60, ring: 'sept' },
    { ab: 'mᵒ', name: 'kleine Obermediante', bild: 'Filmmusik-Farbe', j: -3, q: 'maj', a: -90, ring: 'aussen' },
    { ab: 'mₒ', name: 'kleine Untermediante', bild: 'Filmmusik-Farbe', j: 3, q: 'maj', a: 90, ring: 'aussen' },
    { ab: 'Mₒ', name: 'große Untermediante', bild: 'Filmmusik-Farbe', j: -4, q: 'maj', a: -120, ring: 'aussen' },
    { ab: 'Mᵒ', name: 'große Obermediante', bild: 'Filmmusik-Farbe', j: 4, q: 'maj', a: 120, ring: 'aussen' },
    // Zwischendominanten (innerer Ring): (D7)X = Septakkord eine Quinte über X
    { ab: '(D7)S', name: 'Zwischendominante zur Subdominante', j: 0, q: 'dom7', a: 0, ring: 'sept', zd: 'S' },
    { ab: '(D7)Sp', name: 'Zwischendominante zur Subdominant-Parallele', j: 3, q: 'dom7', a: 90, ring: 'sept', zd: 'Sp' },
    { ab: '(D7)Tp', name: 'Zwischendominante zur Tonika-Parallele', j: 4, q: 'dom7', a: 120, ring: 'sept', zd: 'Tp' },
    { ab: '(D7)Dp', name: 'Zwischendominante zur Dominant-Parallele', j: 5, q: 'dom7', a: 150, ring: 'sept', zd: 'Dp' },
    { ab: '(D7)SS', name: 'Zwischendominante zur Doppelsubdominante', j: -1, q: 'dom7', a: -30, ring: 'sept', zd: 'SS' },
  ];
  /** Funktionen in Moll (Moll-Tonika im mittleren Kreis unter Start); k = Platz des Moll-Grundtons */
  const FN_MOLL = [
    { ab: 't', name: 'Moll-Tonika', bild: 'Zuhause in Moll', j: 0, q: 'min', a: 0, ring: 'mitte' },
    { ab: 's', name: 'Moll-Subdominante', j: -1, q: 'min', a: -30, ring: 'mitte' },
    { ab: 'd', name: 'Moll-Dominante', j: 1, q: 'min', a: 30, ring: 'mitte' },
    { ab: 'D', name: 'Dominante (Dur, harmonisch Moll)', j: 1, q: 'maj', a: 30, ring: 'aussen', mollD: true },
    { ab: 'D7', name: 'Dominantseptakkord', j: 1, q: 'dom7', a: 30, ring: 'sept', mollD: true },
    { ab: 'tP', name: 'Tonika-Parallele (Dur)', j: -3, q: 'maj', a: -90, ring: 'aussen' },
    { ab: 'sP', name: 'Subdominant-Parallele (Dur)', j: -4, q: 'maj', a: -120, ring: 'aussen' },
    { ab: 'dP', name: 'Dominant-Parallele (Dur)', j: -2, q: 'maj', a: -60, ring: 'aussen' },
  ];

  const posOf = pc => mod(pc * 7, 12);           // Platz eines Dur-Grundtons im Quintenzirkel
  const pcOfPos = k => mod(k * 7, 12);
  const USE_FLATS = new Set([7, 8, 9, 10, 11]);    // Tonarten mit ♭ (D♭ … F); 6 = F♯/G♭ → ♯

  /** Name eines Tones in Tonart k (♯ oder ♭ je nach Tonart) */
  function pcName(pc, k = 0, minor = false) {
    const kk = minor ? mod(k - 3, 12) : k; // Moll: Vorzeichen der Paralleltonart
    return (USE_FLATS.has(kk) ? PCN_F : kk >= 1 && kk <= 6 ? PCN_S : PCN)[mod(pc, 12)];
  }
  /** Akkord-Objekt aus Grundton + Art */
  function chord(r, q = 'maj', k = 0, minor = false, rootName) {
    r = mod(r, 12); const t = Q[q] || Q.maj;
    const rn = rootName || pcName(r, k, minor);
    const notes = t.s.map((s, i) => spell(rn, t.st[i], s));
    return { r, q, rn, name: rn + t.suf, notes, semis: t.s, pcs: [...new Set(t.s.map(s => mod(r + s, 12)))], de: t.de };
  }
  /** Funktion → Akkord in Tonart k */
  function fnChord(ab, k = 0, minor = false) {
    const L = minor ? FN_MOLL : FN; const f = L.find(x => x.ab === ab); if (!f) return null;
    let rPos = mod(k + f.j, 12), r;
    if (f.q === 'min' && !minor) { // Moll-Akkorde im Außenring: Parallele von Dur-Platz j+1 → Grundton = Dur-Grundton − 3 HT
      const relMaj = pcOfPos(mod(k + (f.rel ?? f.j + 1), 12)); r = mod(relMaj - 3, 12);
    } else r = pcOfPos(rPos);
    // Schreibweise wie auf der Scheibe
    let rn;
    if (!minor && f.q === 'maj') rn = first(MAJ[rPos]);
    else if (!minor && f.q === 'min') rn = first(MIN3[mod(k + (f.rel ?? f.j + 1) - 1, 12)]);
    else if (minor && f.q === 'min') rn = first(PAR[rPos]);
    else rn = pcName(r, k, minor);
    if (f.q === 'dom7' && !minor) rn = first(MAJ[rPos]);
    const c = chord(r, f.q, k, minor, rn);
    return Object.assign(c, { ab: f.ab, fname: f.name, bild: f.bild, stufe: f.rn, col: COL[f.ab] || (f.zd ? COL.ZD : '#9aa7c7'), a: f.a, ring: f.ring });
  }
  /** Welche Funktion hat ein Akkord in Tonart k? */
  function fnOf(r, q, k = 0, minor = false) {
    const L = minor ? FN_MOLL : FN;
    for (const f of L) { const c = fnChord(f.ab, k, minor); if (c && c.r === mod(r, 12) && c.q === q) return c; }
    if (q === 'dom7') for (const f of L) { if (f.q === 'dom7') continue; const c = fnChord(f.ab, k, minor); if (c && mod(c.r + 7, 12) === mod(r, 12)) return Object.assign(chord(r, q, k, minor), { ab: '(D7)' + f.ab, fname: 'Zwischendominante zu ' + c.name, col: COL.ZD, a: 30 * ((posOf(r) - k + 18) % 12 - 6), ring: 'sept' }); }
    return null;
  }

  /** Akkord aus Text: 'T', 'D7', 'Tp' (Funktion in Tonart k) oder 'Am', 'G7', 'F#m', 'Bbmaj7', 'Csus4' */
  const SUFQ = [['maj7', 'maj7'], ['m7', 'm7'], ['m9', 'm9'], ['m6', 'm6'], ['madd9', 'min'], ['add9', 'add9'], ['sus4', 'sus4'], ['sus2', 'sus2'], ['dim', 'dim'], ['°', 'dim'], ['aug', 'aug'], ['+', 'aug'], ['7', 'dom7'], ['9', '9'], ['6', '6'], ['5', '5'], ['m', 'min'], ['', 'maj']];
  function parseChord(s, k = 0, minor = false) {
    if (s && typeof s === 'object') return s.ab || s.name ? s : chord(s.r, s.q, k, minor);
    s = String(s).trim();
    if (s[0] === '=') s = s.slice(1); else { const fc = fnChord(s, k, minor); if (fc) return fc; }
    const m = /^([A-Ga-g])([#b♯♭]?)(.*)$/.exec(s); if (!m) throw new Error('Akkord unbekannt: ' + s);
    const rn = m[1].toUpperCase() + (m[2] === '#' ? '♯' : m[2] === 'b' ? '♭' : m[2]);
    const rest = m[3]; let q = 'maj';
    for (const [suf, qq] of SUFQ) if (rest === suf) { q = qq; break; }
    const c = chord(parse(rn).pc, q, k, minor, rn);
    const f = fnOf(c.r, c.q, k, minor); if (f) Object.assign(c, { ab: f.ab, fname: f.fname, col: f.col, a: f.a, ring: f.ring });
    return c;
  }
  /** Akkord „aufpeppen“: Dur → maj7 bzw. 7 (Dominante), Moll → m7 */
  function spice(c, how = 'auto', k = 0) {
    let q = c.q;
    if (how === 'auto') q = c.q === 'min' ? 'm7' : c.q === 'maj' ? (c.ab === 'D' || /^\(D7\)/.test(c.ab || '') ? 'dom7' : 'maj7') : c.q;
    else q = how;
    const n = chord(c.r, q, k, false, c.rn); return Object.assign({}, c, n, { ab: c.ab });
  }

  /* ---------- Lage auf der Tastatur ---------- */
  /** Grundstellung um C4 (wie lernen.html) */
  function rootPos(c, base = 60) { const b = base + c.r - (c.r > 7 ? 12 : 0); return c.semis.map(s => b + s); }
  /** Alle Lagen (Umkehrungen) im Bereich lo–hi */
  function voicings(c, lo = 52, hi = 79) {
    const out = [], base = rootPos(c, 48), n = base.length;
    for (let oct = -1; oct <= 3; oct++) for (let inv = 0; inv < n; inv++) {
      const v = base.slice(); for (let i = 0; i < inv; i++) v.push(v.shift() + 12);
      const w = v.map(x => x + 12 * oct); if (w[0] >= lo && w[w.length - 1] <= hi) out.push(w);
    }
    return out;
  }
  /** Gesetz des nächsten Weges: Lage, die von `prev` aus am wenigsten wandert (gemeinsame Töne bleiben liegen) */
  function nearest(prev, c, lo = 52, hi = 79) {
    const cand = voicings(c, lo, hi); if (!prev || !prev.length || !cand.length) return rootPos(c);
    const cost = v => { let s = 0; for (const x of v) s += Math.min(...prev.map(p => Math.abs(p - x)));
      for (const p of prev) s += Math.min(...v.map(x => Math.abs(p - x)));
      const mid = (v[0] + v[v.length - 1]) / 2; return s + Math.abs(mid - 66) * 0.15; };
    return cand.sort((a, b) => cost(a) - cost(b))[0];
  }
  /** Folge von Akkorden in Lagen: 'root' (wie auf der Scheibe) oder 'near' (gleiten) */
  function voiceSeq(chs, mode = 'near') {
    const out = []; let prev = null;
    chs.forEach((c, i) => { const v = mode === 'root' || i === 0 ? rootPos(c) : nearest(prev, c); out.push(v); prev = v; });
    // Schleife mitdenken: erster Akkord passend zum letzten (nur wenn der Kreis schließt)
    return out;
  }
  const bassOf = (c, lo = 40) => { let b = 36 + c.r; if (b < lo) b += 12; return b; };
  /** gemeinsame Töne zweier Akkorde (Tonklassen) */
  const common = (a, b) => a.pcs.filter(p => b.pcs.includes(p));
  /** Grundtöne sekundverwandt (1 oder 2 Halbtöne Abstand) */
  const secondRel = (a, b) => { const d = Math.min(mod(a.r - b.r, 12), mod(b.r - a.r, 12)); return d === 1 || d === 2; };
  /** Quintenzirkelgrad (Entfernung von zu Hause) eines Akkords in Tonart k: Winkel/30 */
  function grad(c, k = 0, minor = false) {
    if (c.a != null && c.ab) return c.a / 30;
    let j; if (c.q === 'min' || c.q === 'm7') j = mod(posOf(mod(c.r + 3, 12)) - k + 6, 12) - 6 - 0.5; else j = mod(posOf(c.r) - k + 6, 12) - 6;
    return j;
  }

  /* ---------- Tonleitern ---------- */
  const SC = {
    dur: { de: 'Dur', s: [0, 2, 4, 5, 7, 9, 11] }, moll: { de: 'natürliches Moll', s: [0, 2, 3, 5, 7, 8, 10] },
    harm: { de: 'harmonisches Moll', s: [0, 2, 3, 5, 7, 8, 11] }, mel: { de: 'melodisches Moll', s: [0, 2, 3, 5, 7, 9, 11] },
    pent: { de: 'Dur-Pentatonik', s: [0, 2, 4, 7, 9] }, mpent: { de: 'Moll-Pentatonik', s: [0, 3, 5, 7, 10] },
    blues: { de: 'Blues', s: [0, 3, 5, 6, 7, 10] }, schwarz: { de: 'schwarze Tasten (Pentatonik auf F♯)', s: [0, 2, 4, 7, 9], root: 6 },
  };
  function scaleNotes(rootPc, sc, lo = 48, hi = 84) { const S = SC[sc] || SC.dur; const r = S.root ?? rootPc; const out = [];
    for (let m = lo; m <= hi; m++) if (S.s.includes(mod(m - r, 12))) out.push(m); return out; }
  function scaleRun(rootPc, sc, start = 60, count) { const S = SC[sc] || SC.dur; let r = start + mod(rootPc - start, 12); if (r > start + 6) r -= 12;
    const n = count || S.s.length + 1, out = []; for (let i = 0; i < n; i++) out.push(r + S.s[i % S.s.length] + 12 * Math.floor(i / S.s.length)); return out; }

  /** Vorzeichen der Dur-Tonart k */
  const SHARPS = ['F♯', 'C♯', 'G♯', 'D♯', 'A♯', 'E♯'], FLATS = ['B♭', 'E♭', 'A♭', 'D♭', 'G♭', 'C♭'];
  function keySig(k) { k = mod(k, 12); if (k === 0) return { n: 0, list: [] }; if (k <= 6) return { n: k, sign: '♯', list: SHARPS.slice(0, k) }; return { n: 12 - k, sign: '♭', list: FLATS.slice(0, 12 - k) }; }
  const keyName = (k, minor) => minor ? first(PAR[mod(k, 12)]) + '-Moll' : first(MAJ[mod(k, 12)]) + '-Dur';
  const keyOfName = n => { n = n.replace(/-?(Dur|Moll)$/i, ''); const pc = parse(n).pc; return posOf(pc); };

  /* ---------- Akkorderkennung (aus lernen.html) ---------- */
  const TPL = [[[0, 4, 7], 'maj'], [[0, 3, 7], 'min'], [[0, 3, 6], 'dim'], [[0, 4, 8], 'aug'], [[0, 5, 7], 'sus4'], [[0, 2, 7], 'sus2'],
    [[0, 4, 7, 10], 'dom7'], [[0, 4, 7, 11], 'maj7'], [[0, 3, 7, 10], 'm7'], [[0, 4, 7, 9], '6'], [[0, 3, 7, 9], 'm6'], [[0, 2, 4, 7], 'add9'],
    [[0, 2, 4, 7, 10], '9'], [[0, 2, 3, 7, 10], 'm9'], [[0, 4, 10], 'dom7'], [[0, 3, 10], 'm7'], [[0, 4, 11], 'maj7'], [[0, 7], '5']];
  function detect(midis, k = 0) {
    if (!midis.length) return null;
    const s = [...midis].sort((a, b) => a - b), bass = mod(s[0], 12), pcs = [...new Set(s.map(m => mod(m, 12)))];
    if (pcs.length < 2) return null;
    const cands = [];
    for (const r of pcs) { const set = pcs.map(p => mod(p - r, 12)).sort((a, b) => a - b);
      for (const [tp, q] of TPL) if (tp.length === set.length && tp.every((v, i) => v === set[i])) cands.push({ r, q }); }
    if (!cands.length) return null;
    cands.sort((a, b) => (a.r === bass ? 0 : 1) - (b.r === bass ? 0 : 1));
    const c = cands[0]; const ch = chord(c.r, c.q, k); ch.inv = mod(bass - c.r, 12) !== 0; return ch;
  }
  /** Passt das Gehaltene zum Ziel-Akkord? */
  function matches(held, c) {
    const pcs = new Set([...held].map(m => mod(m, 12)));
    const missing = c.pcs.filter(p => !pcs.has(p)), extra = [...pcs].filter(p => !c.pcs.includes(p));
    return { ok: !missing.length && !extra.length, missing, extra };
  }

  const midiName = (m, k = 0) => pcName(m, k) + (Math.floor(m / 12) - 1);
  const isBlack = m => [1, 3, 6, 8, 10].includes(mod(m, 12));
  /** Name in deutscher Schreibweise (H statt B) */
  const deName = n => n.replace(/^B♭/, 'B').replace(/^B(?!♭)/, 'H');

  root.TH = { mod, MAJ, MIN3, PAR, PCN, Q, COL, FN, FN_MOLL, SC, parse, spell, chord, fnChord, fnOf, parseChord, spice, rootPos, voicings, nearest,
    voiceSeq, bassOf, common, secondRel, grad, scaleNotes, scaleRun, keySig, keyName, keyOfName, posOf, pcOfPos, pcName, detect, matches, midiName, isBlack, deName, first };
  if (typeof module !== 'undefined') module.exports = root.TH;
})(typeof window !== 'undefined' ? window : globalThis);
