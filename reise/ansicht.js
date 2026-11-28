/* Klangreise – Bildschirm-Klaviatur (spiegelt das Piano) und interaktive Scheibe (Beginner-Seite). */
(function (root) {
  const { mod, isBlack } = TH;

  /* ================= Klaviatur ================= */
  const KB = { el: null, keys: {}, marks: new Map(), names: 'c', lo: 21, hi: 108 };
  const REM = { 21: '💡', 22: '↺', 23: '→', 24: '🐢' };
  KB.mount = (el) => {
    KB.el = el; el.innerHTML = ''; el.classList.add('kb');
    const whites = []; for (let p = KB.lo; p <= KB.hi; p++) if (!isBlack(p)) whites.push(p);
    const W = 100 / whites.length; let wi = 0;
    for (let p = KB.lo; p <= KB.hi; p++) {
      const d = document.createElement('div'); d.dataset.p = p;
      if (!isBlack(p)) { d.className = 'kw'; d.style.left = (wi * W) + '%'; d.style.width = W + '%'; wi++; }
      else { d.className = 'kbk'; d.style.left = (wi * W - W * 0.32) + '%'; d.style.width = (W * 0.64) + '%'; }
      const lab = document.createElement('span'); lab.className = 'kl'; d.appendChild(lab);
      if (REM[p]) { const r = document.createElement('i'); r.className = 'krem'; r.textContent = REM[p]; d.appendChild(r); }
      d.addEventListener('pointerdown', e => { e.preventDefault(); d.setPointerCapture(e.pointerId); PIANO.press(p); });
      const up = () => PIANO.held.has(p) && PIANO.release(p);
      d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
      el.appendChild(d); KB.keys[p] = d;
    }
    PIANO.listen('screen', KB.paint); KB.paint();
  };
  KB.mark = (p, how) => { if (how) KB.marks.set(p, how); else KB.marks.delete(p); KB.paint(); };
  KB.clearMarks = () => { KB.marks.clear(); KB.paint(); };
  KB.labels = {}; // p -> Text (z. B. Fingersatz / Tonname)
  KB.setLabels = (o) => { KB.labels = o || {}; KB.paint(); };
  let raf = 0;
  KB.paint = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0;
    for (const p in KB.keys) { const d = KB.keys[p], n = +p, L = PIANO.lit.get(n), S = PIANO.shown.get(n), snd = PIANO.sounding.get(n);
      d.classList.toggle('lit', L === 'on'); d.classList.toggle('blink', L === 'blink' || S === 'blink' || S === 'flash');
      d.classList.toggle('seq', S === 'seq' || S === 'pulse'); d.classList.toggle('wave', S === 'wave');
      d.classList.toggle('snd', !!snd); d.classList.toggle('sndl', snd === 'l');
      d.classList.toggle('down', PIANO.held.has(n)); const mk = KB.marks.get(n); d.classList.toggle('ok', mk === 'ok'); d.classList.toggle('bad', mk === 'bad'); d.classList.toggle('sel', mk === 'sel');
      const lab = KB.labels[n] ?? (KB.names === 'all' && !isBlack(n) ? TH.pcName(n) : KB.names !== 'none' && mod(n, 12) === 0 ? 'C' + (Math.floor(n / 12) - 1) : '');
      const sp = d.firstChild; if (sp.textContent !== lab) sp.textContent = lab; } }); };

  /* ================= Scheibe ================= */
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  const rad = a => a * Math.PI / 180, Pt = (r, a) => [r * Math.sin(rad(a)), -r * Math.cos(rad(a))];
  function sector(r0, r1, a0, a1) { const L = (a1 - a0) > 180 ? 1 : 0; const [p1, p2, p3, p4] = [Pt(r1, a0), Pt(r1, a1), Pt(r0, a1), Pt(r0, a0)];
    return `M${p1}A${r1},${r1} 0 ${L} 1 ${p2}L${p3}A${r0},${r0} 0 ${L} 0 ${p4}Z`; }
  const textOn = c => ['#ffffff', '#f2c230', '#f4d03f', '#e8d9a8', '#d877b8', '#9aa7c7', '#ee7d2f', '#e08a3c'].includes(c) ? '#1d2433' : '#fff';

  const SD = { k: 0, minor: false, learned: new Set(['T', 'S', 'D']), hl: [], pick: null, cells: [], all: false };
  SD.mount = (host) => {
    host.innerHTML = ''; const svg = el('svg', { viewBox: '-470 -470 940 940', class: 'disc' }, host); SD.svg = svg;
    const defs = el('defs', {}, svg);
    const g = el('radialGradient', { id: 'rgB', cx: '50%', cy: '35%', r: '70%' }, defs); el('stop', { offset: 0, 'stop-color': '#24467f' }, g); el('stop', { offset: 1, 'stop-color': '#0f1f3d' }, g);
    el('marker', { id: 'rarw', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0,0L10,5L0,10z', fill: '#ffd27a' }, defs.lastChild);
    el('circle', { r: 462, fill: 'url(#rgB)' }, svg);
    SD.rot = el('g', { class: 'rot' }, svg);   // drehbare Scheibe
    SD.cover = el('g', {}, svg);               // feste Beschriftung
    SD.over = el('g', {}, svg);                // Markierungen
    // Ringe
    el('circle', { r: 380, fill: '#dfe9f5' }, SD.rot); el('circle', { r: 292, fill: '#cfdbec' }, SD.rot); el('circle', { r: 205, fill: '#dfe9f5' }, SD.rot); el('circle', { r: 120, fill: '#c3d2e6' }, SD.rot);
    SD.cells = [];
    const cell = (r, a, c, ring) => { const gg = el('g', { class: 'dcell', transform: `rotate(${a}) translate(0,${-r})` }, SD.rot);
      const hw = ring === 'aussen' || ring === 'zw' ? 7.3 : 14.5, rr = ring === 'aussen' || ring === 'zw' ? [294, 378] : ring === 'mitte' ? [207, 290] : [122, 203];
      const bg = el('path', { d: sector(rr[0], rr[1], -hw, hw), transform: `translate(0,${r})`, fill: 'transparent' }, gg);
      const lab = el('text', { y: -6, 'text-anchor': 'middle', 'font-size': c.name.length > 4 ? 19 : 23, 'font-weight': 700, fill: c.q === 'maj' || c.q === 'dom7' ? '#111' : '#666' }, gg, c.name);
      el('text', { y: 16, 'text-anchor': 'middle', 'font-size': 11.5, fill: '#334', 'letter-spacing': .3 }, gg, c.notes.join(' '));
      gg.addEventListener('click', e => { e.stopPropagation(); SD.pick && SD.pick(c, ring); });
      SD.cells.push({ g: gg, bg, c, ring, a, r, lab }); };
    for (let i = 0; i < 12; i++) {
      const pc = TH.pcOfPos(i);
      cell(338, 30 * i, TH.chord(pc, 'maj', 0, false, TH.first(TH.MAJ[i])), 'aussen');
      cell(338, 30 * i + 15, TH.chord(TH.parse(TH.first(TH.MIN3[i])).pc, 'min', 0, false, TH.first(TH.MIN3[i])), 'zw');
      cell(248, 30 * i, TH.chord(pc, 'min', 0, false, TH.first(TH.PAR[i])), 'mitte');
      cell(162, 30 * i, TH.chord(pc, 'dom7', 0, false, TH.first(TH.MAJ[i])), 'sept');
    }
    for (const r of [292, 380, 205, 120]) el('circle', { r, fill: 'none', stroke: '#9fb3cc', 'stroke-width': 1 }, SD.rot);
    for (let i = 0; i < 12; i++) el('line', { x1: Pt(120, 30 * i + 15)[0], y1: Pt(120, 30 * i + 15)[1], x2: Pt(205, 30 * i + 15)[0], y2: Pt(205, 30 * i + 15)[1], stroke: '#b6c6dc' }, SD.rot);
    // Deckblatt-Beschriftung: Zahlen + Funktionen
    for (let j = -5; j <= 6; j++) { const [x, y] = Pt(430, 30 * j); el('circle', { cx: x, cy: y, r: 17, fill: '#0f1f3d', stroke: '#e7eefc', 'stroke-width': 1.6 }, SD.cover);
      el('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 16, fill: '#e7eefc', 'font-weight': 700 }, SD.cover, j === 6 ? '±6' : (j > 0 ? '+' : '') + j); }
    SD.fnG = el('g', {}, SD.cover);
    el('circle', { r: 10, fill: '#c9a94a', stroke: '#7a6420', 'stroke-width': 2 }, SD.cover);
    // roter Start-Pfeil oben (zeigt aufs Zuhause)
    el('path', { d: 'M0,-404L-15,-446L15,-446Z', fill: '#e0323f', stroke: '#fff', 'stroke-width': 2 }, SD.cover);
    el('text', { x: 0, y: -451, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#ffb3b8' }, SD.cover, 'START');
    SD.focusG = el('g', { 'pointer-events': 'none' }, svg);
    SD.distG = el('g', {}, SD.over);
    SD.update();
  };
  /** Funktions-Dreiecke außen (fest, wie das Deckblatt) */
  function drawFns() {
    const g = SD.fnG; g.innerHTML = '';
    const list = SD.minor ? TH.FN_MOLL : TH.FN.filter(f => f.ring !== 'sept');
    for (const f of list) {
      if (f.mollD) continue;
      const known = SD.all || SD.learned.has(f.ab), col = known ? (TH.COL[f.ab] || '#9aa7c7') : '#55607a';
      const r = f.ring === 'mitte' ? 395 : 395, t = el('g', { transform: `rotate(${f.a}) translate(0,${-r})`, class: 'dfn' }, g);
      const big = ['T', 'S', 'D', 't', 's', 'd'].includes(f.ab);
      el('path', { d: big ? 'M-19,-10L19,-10L0,13Z' : 'M-13,-8L13,-8L0,9Z', fill: col, stroke: 'rgba(0,0,0,.35)' }, t);
      el('text', { y: big ? 3 : 2, 'text-anchor': 'middle', 'font-size': big ? 13 : 9.5, 'font-weight': 800, fill: textOn(col) }, t, f.ab);
      t.addEventListener('click', e => { e.stopPropagation(); const c = TH.fnChord(f.ab, SD.k, SD.minor); SD.pick && c && SD.pick(c, f.ring); });
    }
  }
  SD.setKey = (k, minor = false) => { SD.k = mod(k, 12); SD.minor = !!minor; SD.update(); };
  SD.setLearned = (set, all) => { SD.learned = new Set(set); SD.all = !!all; SD.update(); };
  /** Markierungen: [{chord|ab, how:'cur'|'sug'|'target'|'dim'}] */
  SD.highlight = (list) => { SD.hl = (list || []).map(x => ({ ...x, c: x.c || TH.parseChord(x.ab, SD.k, SD.minor) })); SD.update(); };
  SD.update = () => {
    if (!SD.svg) return;
    // Drehung: gewünschte Tonart oben (Dur: Außenring, Moll: Mittelring – gleiche Drehung)
    SD.rotDeg = SD.rotDeg ?? 0; let want = -30 * SD.k; while (want - SD.rotDeg > 180) want -= 360; while (want - SD.rotDeg < -180) want += 360; SD.rotDeg = want;
    SD.rot.setAttribute('style', `transform:rotate(${want}deg)`);
    drawFns();
    for (const x of SD.cells) {
      const f = SD.minor ? TH.fnOf(x.c.r, x.c.q, SD.k, true) : TH.fnOf(x.c.r, x.c.q, SD.k);
      const ringOk = f && ((x.ring === 'aussen' && x.c.q === 'maj') || (x.ring === 'zw' && x.c.q === 'min' && !SD.minor) || (x.ring === 'mitte' && (SD.minor || f.ab === 't')) || x.ring === 'sept');
      const inKey = ringOk && f && (SD.all || SD.learned.has(f.ab) || SD.learned.has(f.ab.replace(/^\(D7\).*/, 'ZD')));
      const ringFor = q => q === 'dom7' ? 'sept' : q === 'min' || q === 'm7' ? (SD.minor ? 'mitte' : 'zw') : 'aussen';
      const h = SD.hl.find(y => y.c.r === x.c.r && (y.ring || ringFor(y.c.q)) === x.ring && (y.c.q === x.c.q || ringFor(y.c.q) === ringFor(x.c.q)));
      x.bg.setAttribute('fill', h ? (h.how === 'cur' ? '#ffd27a' : h.how === 'target' ? '#9fe3b4' : h.how === 'dim' ? 'rgba(0,0,0,.12)' : 'rgba(255,210,122,.45)') : inKey ? hexA(f.col, .35) : 'transparent');
      x.bg.setAttribute('stroke', h && h.how !== 'dim' ? '#b07a10' : 'none'); x.bg.setAttribute('stroke-width', h ? 3 : 0);
      x.g.style.opacity = SD.hl.length && !h ? .55 : 1;
    }
  };
  const hexA = (h, a) => { if (!h || h[0] !== '#') return 'transparent'; const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  /** Pfeil auf dem Deckblatt (Winkel relativ zu Start): z. B. Septakkord-Auflösung 1 Grad nach links */
  SD.arrow = (a0, a1, r = 300) => { if (a0 == null) { SD.distG.innerHTML = ''; return; } const L = Math.abs(a1 - a0) > 180 ? 1 : 0, sw = a1 > a0 ? 1 : 0;
    el('path', { d: `M${Pt(r, a0)}A${r},${r} 0 ${L} ${sw} ${Pt(r, a1)}`, fill: 'none', stroke: '#ffd27a', 'stroke-width': 7, 'marker-end': 'url(#rarw)', opacity: .9 }, SD.distG); };
  SD.clearArrows = () => { SD.distG.innerHTML = ''; };
  /** Entfernungs-Anzeige: Zeiger vom Start zum Grad */
  SD.distance = (g) => { SD.distG.innerHTML = ''; if (g == null) return; const a = g * 30;
    el('path', { d: sector(440, 458, Math.min(0, a) - 1, Math.max(0, a) + 1), fill: '#ffd27a', opacity: .85 }, SD.distG); };

  /** Bereich der Scheibe hervorheben (für die Tour): 'aussen' | 'zw' | 'mitte' | 'sept' | 'zahlen' | 'dreiecke' | 'start' | 'noten' | null */
  SD.focus = (what) => { if (!SD.svg) return; const g = SD.focusG; g.innerHTML = ''; if (!what) return;
    const ring = (r0, r1) => { el('path', { d: `M0,${-r1}A${r1},${r1} 0 1 1 0,${r1}A${r1},${r1} 0 1 1 0,${-r1}ZM0,${-r0}A${r0},${r0} 0 1 0 0,${r0}A${r0},${r0} 0 1 0 0,${-r0}Z`, 'fill-rule': 'evenodd', fill: 'rgba(255,198,92,.28)', stroke: '#ffc65c', 'stroke-width': 6 }, g); };
    const dim = (r0, r1) => { el('path', { d: `M0,${-462}A462,462 0 1 1 0,462A462,462 0 1 1 0,-462ZM0,${-r1}A${r1},${r1} 0 1 0 0,${r1}A${r1},${r1} 0 1 0 0,${-r1}ZM0,${-r0}A${r0},${r0} 0 1 1 0,${r0}A${r0},${r0} 0 1 1 0,${-r0}Z`, 'fill-rule': 'evenodd', fill: 'rgba(5,10,25,.45)' }, g); };
    if (what === 'aussen' || what === 'zw') { dim(292, 382); ring(292, 382); }
    else if (what === 'mitte') { dim(205, 292); ring(205, 292); }
    else if (what === 'sept') { dim(120, 205); ring(120, 205); }
    else if (what === 'zahlen') { dim(410, 450); ring(410, 450); }
    else if (what === 'dreiecke') { dim(380, 410); ring(380, 410); }
    else if (what === 'start') { el('circle', { cx: 0, cy: -420, r: 46, fill: 'none', stroke: '#ffc65c', 'stroke-width': 7 }, g); el('path', { d: sector(292, 380, -8, 8), fill: 'rgba(255,198,92,.35)', stroke: '#ffc65c', 'stroke-width': 5 }, g); }
    else if (what === 'noten') { el('path', { d: sector(292, 380, -8, 8), fill: 'rgba(255,198,92,.3)', stroke: '#ffc65c', 'stroke-width': 5 }, g); el('rect', { x: -48, y: -330, width: 96, height: 24, rx: 8, fill: 'none', stroke: '#e0323f', 'stroke-width': 4 }, g); }
  };
  /** SVG der Scheibe in einen anderen Behälter umhängen (z. B. große Ansicht) */
  SD.moveTo = (host) => { if (SD.svg && host && SD.svg.parentNode !== host) host.appendChild(SD.svg); };

  root.KB = KB; root.SD = SD;
})(window);
