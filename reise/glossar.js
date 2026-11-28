/* Klangreise – „Zeig’s mir nochmal“: jeder Fachbegriff spielt, leuchtet und erklärt in einem Satz. */
(function (root) {
  const G = {
    'Pentatonik': { t: 'Eine Tonleiter aus fünf Tönen ohne Halbtonschritte – zum Beispiel die fünf schwarzen Tasten. Klingt immer gut.', n: ['F#4', 'G#4', 'A#4', 'C#5', 'D#5', 'F#5'] },
    'Akkord': { t: 'Mindestens drei Töne gleichzeitig. Die Grundform: Daumen – eine Taste überspringen – noch eine überspringen.', c: ['=C'] },
    'Grundton': { t: 'Der Ton, nach dem ein Akkord heißt – in der Grundstellung der unterste.', n: ['C4', 'C3'] },
    'Terz': { t: 'Der mittlere Ton des Dreiklangs. Große Terz = Dur, kleine Terz = Moll.', c: ['=C', '=Cm'] },
    'Tonika': { t: 'T – das Zuhause eines Liedes. Auf der Scheibe unter dem Start-Pfeil (Grad 0).', c: ['D', 'T'] },
    'Dominante': { t: 'D – die Spannung, die nach Hause will. Auf der Scheibe rechts neben Start (+1).', c: ['T', 'D', 'T'] },
    'Subdominante': { t: 'S – der Ausflug. Auf der Scheibe links neben Start (−1).', c: ['T', 'S', 'T'] },
    'Kadenz': { t: 'Die Reise T – S – D – T: Zuhause, Ausflug, Spannung, heim.', c: ['T', 'S', 'D', 'T'] },
    'Begleitmuster': { t: 'Die Art, wie man Akkorde spielt: Block, Wechselbass, gebrochen, Walzer …', song: { style: 'marsch', bars: ['T', 'S', 'D', 'T'] } },
    'Takt': { t: 'Der Puls eines Liedes in Gruppen: 1-2-3 (Walzer) oder 1-2-3-4.', song: { style: 'walzer', bars: ['T', 'D'] } },
    'Parallele': { t: 'Die Moll-Schwester eines Dur-Akkords: teilt zwei Töne mit ihm (C ↔ Am, F ↔ Dm, G ↔ Em).', c: ['=C', '=Am', '=F', '=Dm', '=G', '=Em'] },
    'Septime': { t: 'Ein vierter Ton oben auf dem Akkord. Ein Septakkord ist ein Strebe-Akkord: er will 1 Grad nach links.', c: ['=G', '=G7', '=C'] },
    'Gesetz des nächsten Weges': { t: 'Gemeinsame Töne bleiben liegen, die anderen gehen den kürzesten Weg – nicht springen, gleiten.', c: ['T', 'Tp', 'Sp', 'D7', 'T'], glide: true },
    'Umkehrung': { t: 'Derselbe Akkord, aber ein anderer Ton liegt unten – z. B. C als E-G-C.', n: ['C4', 'E4', 'G4', 'E4', 'G4', 'C5', 'G4', 'C5', 'E5'] },
    'Vorzeichen': { t: 'Welche Töne in einer Tonart verändert werden – auf der Scheibe links neben T. G-Dur: F♯.', n: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'] },
    'Tonleiter': { t: 'Die Treppe aus 7 Tönen, auf der die Akkorde einer Tonart stehen.', n: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'] },
    'Doppeldominante': { t: 'DD – die Dominante der Dominante (+2). In C: D-Dur.', c: ['T', 'DD', 'D', 'T'] },
    'Zwischendominante': { t: '(D7)X – ein Septakkord, der zu einem anderen Akkord als nach Hause führt. In C: A7 → Dm.', c: ['T', '(D7)Sp', 'Sp'] },
    'Mediante': { t: 'Ein Akkord im Terzabstand (±3, ±4 auf der Scheibe) – Filmmusik-Farbe.', c: ['T', 'Mᵒ', 'T', 'Mₒ', 'T'] },
    'Modulation': { t: 'Umzug in eine neue Tonart – meist über deren Dominante.', c: ['=C', '=D7', '=G'] },
    'Legato': { t: 'Gebunden spielen: die alte Taste erst loslassen, wenn die neue klingt – keine Lücke.', n: ['C4', 'D4', 'E4', 'F4', 'G4'] },
    'Staccato': { t: 'Kurz und abgestoßen (Punkt über der Note) – wie auf eine heiße Herdplatte tippen.', n: ['C4', 'E4', 'G4', 'C5'] },
    'Haltepedal': { t: 'Das rechte Pedal: Solange es unten ist, klingen alle Töne weiter. Wechseln: erst neuer Akkord, dann Pedal hoch–runter.', c: ['=C', '=F', '=G', '=C'] },
    'Tremolo': { t: 'Sehr schneller Wechsel zwischen zwei Tönen – locker aus der Drehung des Unterarms.', n: ['C4', 'E4', 'C4', 'E4', 'C4', 'E4', 'C4', 'E4'] },
    'Triller': { t: 'Schneller Wechsel mit dem oberen Nachbarton (tr) – wie ein Vogel.', n: ['E4', 'F4', 'E4', 'F4', 'E4', 'F4', 'E4', 'F4'] },
    'Arpeggio': { t: 'Akkordtöne nacheinander über mehrere Oktaven – wie eine Harfe.', n: ['C3', 'G3', 'C4', 'E4', 'G4', 'C5'] },
    'Dynamik': { t: 'Laut und leise: forte (f) = laut, piano (p) = leise, crescendo = allmählich lauter.', n: ['G4', 'G4'] },
    'Enharmonik': { t: 'Gleiche Taste, anderer Name: F♯ = G♭, C♯ = D♭.', n: ['F#4', 'Gb4'] },
  };
  async function show(term, anchor) {
    const g = G[term]; if (!g) return;
    let pop = document.querySelector('.gpop'); if (!pop) { pop = document.createElement('div'); pop.className = 'gpop'; document.body.appendChild(pop); }
    pop.innerHTML = `<b>${term}</b><p>${g.t}</p><button>▶ Zeig’s mir nochmal</button><i>×</i>`;
    const r = anchor.getBoundingClientRect(); pop.style.left = Math.min(innerWidth - 340, Math.max(10, r.left)) + 'px'; pop.style.top = (r.bottom + 8 + scrollY) + 'px'; pop.style.display = 'block';
    pop.querySelector('i').onclick = () => pop.style.display = 'none';
    const play = () => { const k = E.k || 0;
      if (g.c) { const notes = []; let prev = null; g.c.forEach((x, i) => { const c = TH.parseChord(x, k); const v = prev ? TH.nearest(prev, c) : TH.rootPos(c); prev = v; v.forEach(p => notes.push({ p, t: i * 1.1, e: i * 1.1 + 1.05, v: 72 })); }); PIANO.play({ notes }, { lights: true }); }
      else if (g.n) PIANO.play({ notes: g.n.map((n, i) => ({ p: EPEN.m(n), t: i * 0.4, e: i * 0.4 + 0.38, v: 76 })) }, { lights: true });
      else if (g.song) { const s = Object.assign({ k }, g.song, { bars: g.song.bars.map(x => { const c = TH.parseChord(x, k); return [{ r: c.r, q: c.q }]; }) }); PIANO.play(STILE.arrange(s, { light: 'alle' }), { lights: true }); } };
    pop.querySelector('button').onclick = play; play();
  }
  document.addEventListener('click', e => { const t = e.target.closest('.term'); if (t) { e.preventDefault(); show(t.dataset.term, t); } else if (!e.target.closest('.gpop')) { const p = document.querySelector('.gpop'); if (p) p.style.display = 'none'; } });
  root.GLOSSAR = G;
})(window);
