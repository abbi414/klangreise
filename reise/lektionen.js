/* Klangreise – Lernweg (Spiralcurriculum) Stufe 0–9. Jede Lektion: erst erleben, dann benennen.
 * Schritt-Typen: sag, zeig, greif, folge, taste, melodie, hoer, wahl, scheibe, frei, bau, labor, spiel, mitspiel, merk (siehe engine.js).
 * Akkorde: Funktionen in der Lektions-Tonart ('T','S','D','Tp','D7' …) oder absolut mit '=' ('=C', '=Am', '=G7'). */
(function (root) {
  const W = (pc) => { const o = []; for (let m = 36; m <= 96; m++) if (m % 12 === pc) o.push(m); return o; };
  const blacks2 = [], blacks3 = []; for (let m = 36; m <= 96; m++) { const p = m % 12; if (p === 1 || p === 3) blacks2.push(m); if (p === 6 || p === 8 || p === 10) blacks3.push(m); }

  const S = [
  { nr: 0, titel: 'Orientierung', bild: '🗺️', ziel: 'Die Tastatur als Landkarte: schwarze Inseln, Tonnamen, Schritte.', lektionen: [
    { id: 's0l1', titel: 'Die schwarzen Inseln', ziel: '2er- und 3er-Gruppen finden', schritte: [
      { t: 'sag', text: 'Willkommen auf der Klangreise! 🎹\nBevor wir Musik machen, schauen wir uns die Landkarte an: die Tastatur. Die **schwarzen Tasten** liegen in kleinen Inseln – mal **zwei**, mal **drei** zusammen.' },
      { t: 'zeig', text: 'Schau aufs Klavier: jetzt leuchten alle **2er-Gruppen**.', licht: blacks2, dauer: 3500 },
      { t: 'taste', text: 'Drück eine Taste aus einer 2er-Gruppe – irgendeine! Und dann noch zwei andere.', task: 'Tasten aus 2er-Gruppen', pcs: [1, 3], n: 3, distinct: true },
      { t: 'zeig', text: 'Und jetzt die **3er-Gruppen**.', licht: blacks3, dauer: 3500 },
      { t: 'taste', text: 'Drück drei Tasten aus 3er-Gruppen.', task: 'Tasten aus 3er-Gruppen', pcs: [6, 8, 10], n: 3, distinct: true },
      { t: 'merk', text: 'Die schwarzen Tasten kommen in **2er- und 3er-Gruppen**. Sie sind deine Landmarken – daran findest du jeden Ton.', karten: [
        { id: 'k:inseln', art: 'wissen', frage: 'Wie viele schwarze Tasten hat die kleinere Insel?', optionen: ['2', '3', '5'], richtig: 0, erklaer: 'Zwei – danach kommt die Dreier-Insel.' }] }] },
    { id: 's0l2', titel: 'Wo wohnt C?', ziel: 'Tonnamen C–B finden', schritte: [
      { t: 'sag', text: 'Das **C** wohnt immer direkt **links neben der 2er-Gruppe**. Es gibt viele Cs – eins pro Insel-Paar.' },
      { t: 'zeig', text: 'Alle Cs leuchten.', licht: W(0), dauer: 3000 },
      { t: 'taste', text: 'Drück drei **verschiedene** Cs (in verschiedenen Höhen).', task: 'Cs finden', pcs: [0], n: 3, distinctOct: true },
      { t: 'zeig', text: 'Von C aus geht es auf den weißen Tasten weiter: **C D E F G A B** – und wieder C. Auf der Scheibe steht **B**, auf Deutsch heißt dieser Ton **H**.', notes: [['C4', 0, .5], ['D4', .5, .5], ['E4', 1, .5], ['F4', 1.5, .5], ['G4', 2, .5], ['A4', 2.5, .5], ['B4', 3, .5], ['C5', 3.5, 1]] },
      { t: 'taste', text: 'Finde ein **G**. Tipp: G liegt in der 3er-Insel zwischen der ersten und zweiten schwarzen Taste.', task: 'G finden', pcs: [7], n: 2, distinct: true },
      { t: 'taste', text: 'Finde ein **F** – direkt links neben der 3er-Gruppe.', task: 'F finden', pcs: [5], n: 2, distinct: true },
      { t: 'merk', text: '**C** wohnt links neben den zwei schwarzen Tasten, **F** links neben den drei. Die Scheibe schreibt **B** für das deutsche **H**.', karten: [
        { id: 'k:findG', art: 'taste', frage: 'Spiel ein G.', pcs: [7] }, { id: 'k:findF', art: 'taste', frage: 'Spiel ein F.', pcs: [5] },
        { id: 'k:BH', art: 'wissen', frage: 'Die Scheibe schreibt „B“. Wie heißt der Ton auf Deutsch?', optionen: ['H', 'B', 'D'], richtig: 0, erklaer: 'B (international) = H (deutsch); B♭ = deutsches B.' }] }] },
    { id: 's0l3', titel: 'Schritte: Halbton & Ganzton', ziel: 'Nachbartasten verstehen', schritte: [
      { t: 'sag', text: 'Ein **Halbton** ist der kleinste Schritt: zur direkten Nachbartaste – egal ob weiß oder schwarz. Ein **Ganzton** sind zwei Halbtöne: eine Taste dazwischen.' },
      { t: 'zeig', text: 'C → C♯ ist ein Halbton. C → D ist ein Ganzton.', notes: [['C4', 0, .8], ['C#4', 1, .8], ['C4', 2.2, .8], ['D4', 3.2, .8]] },
      { t: 'taste', text: 'Spiel von **E** aus einen **Halbton höher**. (Achtung, Trick: zwischen E und F liegt keine schwarze Taste!)', task: 'E + Halbton = ?', pcs: [5], n: 1 },
      { t: 'taste', text: 'Und von **F** aus einen **Ganzton** höher.', task: 'F + Ganzton = ?', pcs: [7], n: 1 },
      { t: 'zeig', text: 'Gleich kommt ein **Hörrätsel**: Ich spiele **zwei Töne nacheinander**. Du musst nichts spielen – hör nur zu und klick, ob es ein **Halbton** (Nachbartaste, ganz kleiner Schritt) oder ein **Ganzton** (eine Taste dazwischen, etwas größerer Schritt) war. Zuerst zwei Beispiele: Halbton E → F … Ganzton F → G.', notes: [['E4', 0, .8], ['F4', .9, 1], ['F4', 2.4, .8], ['G4', 3.3, 1]] },
      { t: 'hoer', art: 'schritt', runden: 4, text: '🎧 Hörrätsel: Halbton oder Ganzton? Hör zu und klick die Antwort. Unsicher? **💡 Tipp** zeigt dir die beiden Tasten.' },
      { t: 'merk', text: '**Halbton** = Nachbartaste. **Ganzton** = eine Taste dazwischen. Zwischen E–F und B–C liegt nur ein Halbton.', karten: [
        { id: 'k:schritt', art: 'hoeren', quiz: 'schritt', runden: 2 }] }] },
    { id: 's0l4', titel: 'Klangspiel auf schwarzen Tasten', ziel: 'Eigenes Klangspiel – kann nicht falsch klingen', schritte: [
      { t: 'sag', text: 'Jetzt wird’s musikalisch: Auf den **schwarzen Tasten** klingt **alles** schön zusammen. Das nennt man [[Pentatonik]]. Ich spiele eine ruhige Begleitung – du spielst dazu, was du willst.' },
      { t: 'frei', text: 'Spiel auf den leuchtenden schwarzen Tasten. Langsam, schnell, hoch, tief – alles erlaubt. Wenn es dir gefällt: **Als Lied speichern**.', chords: ['=G♭', '=E♭m', '=G♭', '=D♭'], style: 'film', scale: 'schwarz', speichern: true, titel: 'Mein erstes Klangspiel' },
      { t: 'merk', text: 'Auf den schwarzen Tasten kann man nichts falsch machen – das ist die **Pentatonik**. Perfekt zum Ausprobieren und Abschalten.', karten: [
        { id: 'k:pent', art: 'wissen', frage: 'Auf welchen Tasten klingt (fast) alles schön zusammen?', optionen: ['nur auf den schwarzen', 'nur auf den weißen', 'auf C und F'], richtig: 0, erklaer: 'Die fünf schwarzen Tasten bilden eine Pentatonik.' }] }] },
  ] },

  { nr: 1, titel: 'Fröhlich oder traurig?', bild: '☀️', ziel: 'Dur und Moll hören, die Griffform „Daumen – überspring – überspring“.', lektionen: [
    { id: 's1l1', titel: 'Fröhlich oder traurig?', ziel: 'Dur und Moll unterscheiden', schritte: [
      { t: 'sag', text: 'Hör genau hin: Ich spiele zwei Klänge. Einer klingt **hell und fröhlich**, der andere **dunkler, ein bisschen traurig**.' },
      { t: 'zeig', text: 'Erst der fröhliche … dann der traurige.', chords: ['=C', '=Cm', '=C', '=Cm'], opt: { beats: 2.5, bpm: 70, arp: true } },
      { t: 'hoer', art: 'durmoll', runden: 6 },
      { t: 'tour', text: 'Jetzt lernst du dein wichtigstes Werkzeug kennen – rechts siehst du es: die **Scheibe**.', teile: [
        { text: 'Das ist die **Harmonielehre-Scheibe**: eine Landkarte für Akkorde. Sie zeigt, welche Akkorde zusammenpassen und wie weit sie vom **Zuhause** eines Liedes entfernt sind. Wir lernen sie Stück für Stück kennen – heute nur zwei Dinge.' },
        { focus: 'aussen', zeige: ['T', 'S', 'D'], chords: ['=C', '=F', '=G'], text: 'Im **äußeren Ring** stehen groß und **schwarz** die **Dur**-Akkorde – die fröhlichen. Hörst du? C, F, G.' },
        { focus: 'zw', zeige: ['Tp', 'Sp', 'Dp'], chords: ['=Am', '=Dm', '=Em'], text: 'Dazwischen stehen kleiner und **grau** die **Moll**-Akkorde – die traurigen: Am, Dm, Em. Klick ruhig selbst auf ein Feld: du hörst den Akkord, und er leuchtet auf dem Klavier.' }] },
      { t: 'merk', text: 'Fröhlich = **Dur**, traurig = **Moll**. Auf der Scheibe: **schwarz** geschriebene Akkorde sind Dur, **grau** geschriebene Moll.', karten: [{ id: 'k:durmoll', art: 'hoeren', quiz: 'durmoll', runden: 3 }] }] },
    { id: 's1l2', titel: 'Die Griffform', ziel: 'Einen Akkord greifen: Daumen – überspring – überspring', lernt: ['T'], schritte: [
      { t: 'sag', text: 'Ein [[Akkord]] sind drei Töne gleichzeitig. Das Rezept: **Daumen** auf eine weiße Taste, **eine überspringen**, nächster Finger, **noch eine überspringen**, nächster Finger.' },
      { t: 'zeig', text: 'So sieht das ab C aus: C – (D) – E – (F) – G. Erst nacheinander, dann zusammen.', notes: [['C4', 0, 2.5], ['E4', .6, 1.9], ['G4', 1.2, 1.3], ['C4', 3, 1.5], ['E4', 3, 1.5], ['G4', 3, 1.5]] },
      { t: 'greif', text: 'Jetzt du: Greif den C-Akkord. Die Tasten leuchten – erst immer, dann immer weniger.', chord: '=C', n: 3 },
      { t: 'zeig', text: 'Das Schöne: **dieselbe Form** geht von jeder weißen Taste. Hier ab G.', chords: ['=G'], opt: { beats: 3 } },
      { t: 'greif', text: 'Greif den G-Akkord.', chord: '=G', n: 2 },
      { t: 'merk', text: 'Ein Akkord = **Daumen – überspringen – überspringen**. Eine Griffform, nicht drei einzelne Töne.', karten: [{ id: 'k:gC', art: 'greifen', frage: 'Spiel den C-Akkord.', chord: '=C' }] }] },
    { id: 's1l3', titel: 'Der traurige Bruder: Am', ziel: 'A-Moll greifen', schritte: [
      { t: 'sag', text: 'Wenn du die Griffform auf das **A** setzt, passiert etwas Spannendes: nur weiße Tasten – und trotzdem klingt es **traurig**.' },
      { t: 'zeig', text: 'C … und Am. Hörst du den Unterschied?', chords: ['=C', '=Am', '=C', '=Am'], opt: { beats: 2 } },
      { t: 'greif', text: 'Greif **Am** (A – C – E).', chord: '=Am', n: 3 },
      { t: 'hoer', art: 'durmoll', runden: 4 },
      { t: 'merk', text: '**Am** ist ein Moll-Akkord aus lauter weißen Tasten: A – C – E.', karten: [{ id: 'k:gAm', art: 'greifen', frage: 'Spiel den A-Moll-Akkord (Am).', chord: '=Am' }] }] },
    { id: 's1l4', titel: 'Der Grundton und die Terz', ziel: 'Was macht Dur oder Moll?', schritte: [
      { t: 'sag', text: 'Der **unterste** Ton der Griffform gibt dem Akkord seinen Namen: der [[Grundton]]. Bei Am ist das A.' },
      { t: 'taste', text: 'Spiel nur den **Grundton von Am**.', task: 'Grundton von Am', pcs: [9], n: 1 },
      { t: 'zeig', text: 'Und jetzt der Trick: Bei **C** wandert nur der **mittlere Ton** (die [[Terz]]) einen Halbton runter – E wird E♭ – und aus Dur wird Moll: **Cm**.', chords: ['=C', '=Cm', '=C', '=Cm'], opt: { beats: 2, voice: 'root', glide: true } },
      { t: 'greif', text: 'Greif **Cm** – der mittlere Finger rutscht auf die schwarze Taste.', chord: '=Cm', n: 2 },
      { t: 'merk', text: 'Der **Grundton** gibt den Namen. Die **mittlere Taste** (die Terz) entscheidet: Dur oder Moll.', karten: [
        { id: 'k:terz', art: 'wissen', frage: 'Welcher Ton entscheidet, ob ein Akkord Dur oder Moll ist?', optionen: ['der mittlere (die Terz)', 'der unterste (Grundton)', 'der oberste (Quinte)'], richtig: 0, erklaer: 'Große Terz = Dur, kleine Terz = Moll.' }] }] },
    { id: 's1l5', titel: 'Deine erste Akkordfolge', ziel: 'C und Am im Wechsel – dein erstes Stück', lernt: ['Tp'], schritte: [
      { t: 'sag', text: 'Zwei Akkorde reichen schon für Musik! Wir wechseln zwischen **C** und **Am**. Achtung: C und Am haben **zwei Töne gemeinsam** (C und E) – nur ein Finger muss wandern.' },
      { t: 'folge', text: 'Wir spielen zusammen: Ich spiele den Bass, du die Akkorde. Ich warte immer auf dich.', chords: ['=C', '=Am', '=C', '=Am'], mode: 'wir', runden: 1, voice: 'near' },
      { t: 'folge', text: 'Jetzt du allein – das Licht wird weniger.', chords: ['=C', '=Am', '=C', '=Am'], mode: 'du', runden: 2, voice: 'near' },
      { t: 'bau', text: 'Bau dein erstes Stück: 4 Kästchen mit C und Am, in der Reihenfolge, die dir gefällt.', palette: ['T', 'Tp'], takte: 4, vorschlag: ['T', 'T', 'Tp', 'Tp'], stile: ['ballade', 'gebrochen'], titel: 'Hell & Dunkel' },
      { t: 'merk', text: 'Zwei Akkorde, die sich **Töne teilen**, klingen schön hintereinander – und man muss kaum springen.', karten: [{ id: 'k:fCAm', art: 'greifen', frage: 'Spiel C → Am → C.', folge: ['=C', '=Am', '=C'] }] }] },
    { id: 's1b', boss: true, titel: 'Boss: Hell & Dunkel', ziel: 'Das ganze Stück im Takt', schritte: [
      { t: 'mitspiel', text: '👑 Boss-Stück der Stufe 1: C und Am als Ballade. Erst hören, dann im Takt mitspielen.', song: { style: 'ballade', bpm: 66, bars: ['=C', '=C', '=Am', '=Am', '=C', '=Am', '=C', '=C'] } }] },
  ] },

  { nr: 2, titel: 'Zuhause – Ausflug – Spannung', bild: '🏠', ziel: 'C, F, G: Tonika, Subdominante, Dominante – die Zahlen am Rand der Scheibe.', lektionen: [
    { id: 's2l1', titel: 'Zuhause', ziel: 'Den Ruhepol hören', schritte: [
      { t: 'sag', text: 'Jedes Lied hat ein **Zuhause**: einen Akkord, bei dem die Musik zur Ruhe kommt. In unserem Lied ist das **C**.' },
      { t: 'zeig', text: 'Hör: Die Musik geht weg … und kommt heim.', chords: ['=C', '=F', '=G', '=C'], opt: { beats: 2, bass: true } },
      { t: 'zeig', text: 'Und jetzt hört sie mittendrin auf. Unbefriedigend, oder?', chords: ['=C', '=F', '=C', '=G'], opt: { beats: 2, bass: true } },
      { t: 'hoer', art: 'heim', runden: 5 },
      { t: 'merk', text: 'Das Zuhause eines Liedes heißt [[Tonika]] (**T**). Auf der Scheibe steht es oben unter dem roten **Start**-Pfeil: Grad **0**.', karten: [{ id: 'k:heim', art: 'hoeren', quiz: 'heim', runden: 3 }] }] },
    { id: 's2l2', titel: 'Spannung, die heim will', ziel: 'Die Dominante G', lernt: ['D'], schritte: [
      { t: 'sag', text: 'Manche Akkorde erzeugen **Spannung** – sie wollen unbedingt nach Hause. Der stärkste ist der **G**-Akkord.' },
      { t: 'zeig', text: 'Hör: G … und heim nach C. Spürst du, wie G „zieht“?', chords: ['=G', '=C', '=G', '=C'], opt: { beats: 2, bass: true, glide: true } },
      { t: 'greif', text: 'Greif den **G**-Akkord.', chord: '=G', n: 3 },
      { t: 'folge', text: 'Zusammen: C – G – C – G – … Ich spiele den Bass.', chords: ['=C', '=G', '=C', '=G', '=C'], mode: 'wir', runden: 1 },
      { t: 'merk', text: 'Der Akkord, der heim will, heißt [[Dominante]] (**D**). Auf der Scheibe ist er der **Nachbar rechts** von Start: Grad **+1**.', karten: [
        { id: 'k:gD', art: 'greifen', frage: 'Spiel die Dominante in C.', chord: 'D' },
        { id: 'k:wD', art: 'wissen', frage: 'Wo steht die Dominante auf der Scheibe?', optionen: ['rechts neben Start (+1)', 'links neben Start (−1)', 'genau unter Start (0)'], richtig: 0, erklaer: 'D = +1, der rechte Nachbar.' }] }] },
    { id: 's2l3', titel: 'Der Ausflug', ziel: 'Die Subdominante F', lernt: ['S'], schritte: [
      { t: 'sag', text: 'Es gibt auch einen gemütlichen Nachbarn: den **Ausflug**. Er führt weg von zu Hause, aber ohne Druck. In C ist das **F**.' },
      { t: 'zeig', text: 'C – F – C: wie ein Spaziergang und zurück.', chords: ['=C', '=F', '=C', '=F', '=C'], opt: { beats: 2, bass: true, glide: true } },
      { t: 'greif', text: 'Greif den **F**-Akkord (F – A – C).', chord: '=F', n: 3 },
      { t: 'hoer', art: 'nachbar', runden: 5 },
      { t: 'merk', text: 'Der Ausflug heißt [[Subdominante]] (**S**) – der **Nachbar links** von Start: Grad **−1**.', karten: [
        { id: 'k:gS', art: 'greifen', frage: 'Spiel die Subdominante in C.', chord: 'S' }, { id: 'k:nachbar', art: 'hoeren', quiz: 'nachbar', runden: 3 }] }] },
    { id: 's2l4', titel: 'Wie weit weg von zu Hause?', ziel: 'Die Zahlen am Rand der Scheibe', schritte: [
      { t: 'scheibe', k: 0, focus: 'zahlen', text: 'Schau auf die Scheibe rechts: Der rote **START**-Pfeil zeigt auf **C** – unser Zuhause. Jetzt sind die **Zahlen in den Kreisen am Rand** hervorgehoben: **0** unter Start, **−1** links daneben, **+1** rechts daneben.', zeige: ['T', 'S', 'D'], chords: ['T', 'S', 'D'] },
      { t: 'zeig', text: 'Ich spiele dir die drei nacheinander vor – auf der Scheibe leuchtet jeweils das Feld, auf dem Klavier der Akkord: **C** (0, zu Hause) → **F** (−1, ein Schritt nach links) → **G** (+1, ein Schritt nach rechts) → zurück nach **C**.', chords: ['T', 'S', 'T', 'D', 'T'], opt: { beats: 2.5, bpm: 72, bass: true } },
      { t: 'scheibe', k: 0, text: 'Such auf der Scheibe das Feld bei **+1** und spiel den Akkord, der dort steht.', spiel: 'D', zeige: ['D'] },
      { t: 'wahl', text: 'Kleine Frage:', frage: 'Was sagt dir die Zahl −1 auf der Scheibe?', optionen: ['einen Schritt weg von zu Hause, Richtung Ausflug', 'die Lautstärke', 'die Anzahl der Töne'], richtig: 0, erklaer: 'Die Zahlen (Quintenzirkelgrade) zeigen, wie weit du von zu Hause weg bist.' },
      { t: 'merk', text: 'Die Zahlen am Rand der Scheibe sind die **Quintenzirkelgrade**: wie viele Schritte du von zu Hause entfernt bist.', karten: [
        { id: 'k:grad', art: 'wissen', frage: 'Welcher Grad steht bei der Subdominante?', optionen: ['−1', '+1', '0'], richtig: 0, erklaer: 'S = −1, D = +1, T = 0.' }] }] },
    { id: 's2l5', titel: 'Die Kadenz', ziel: 'T – S – D – T', schritte: [
      { t: 'sag', text: 'Jetzt verbinden wir alles: Zuhause → Ausflug → Spannung → Zuhause. Diese Reise heißt [[Kadenz]] – das Grundgerüst unzähliger Lieder.' },
      { t: 'zeig', text: 'C – F – G – C.', chords: ['T', 'S', 'D', 'T'], opt: { beats: 2, bass: true, glide: true } },
      { t: 'folge', text: 'Zusammen (ich spiele den Bass):', chords: ['T', 'S', 'D', 'T'], mode: 'wir', runden: 1 },
      { t: 'folge', text: 'Und allein – zweimal:', chords: ['T', 'S', 'D', 'T'], mode: 'du', runden: 2 },
      { t: 'merk', text: '**T – S – D – T** ist die Kadenz: Zuhause, Ausflug, Spannung, heim.', karten: [{ id: 'k:kad', art: 'greifen', frage: 'Spiel die Kadenz T – S – D – T in C.', folge: ['T', 'S', 'D', 'T'] }] }] },
    { id: 's2l6', titel: 'Mein erstes Lied', ziel: '4 Takte T–S–D–T mit Begleitmuster', schritte: [
      { t: 'bau', text: 'Bau dein erstes richtiges Lied! Leg T, S und D in die 4 Kästchen (Vorschlag: T – S – D – T), wähl einen Stil und hör es dir an.', palette: ['T', 'S', 'D', 'Tp'], takte: 4, vorschlag: ['T', 'S', 'D', 'T'], stile: ['ballade', 'walzer', 'block'], titel: 'Mein erstes Lied', gefuehrt: false },
      { t: 'merk', text: 'Mit nur drei Akkorden – **T, S, D** – kannst du schon Lieder bauen. Dein Lied steht jetzt im **Liederbuch**.', karten: [] }] },
    { id: 's2b', boss: true, titel: 'Boss: Heimweg', ziel: 'Kadenz als Walzer', schritte: [
      { t: 'mitspiel', text: '👑 Boss-Stück der Stufe 2: Die Kadenz als Walzer, zweimal.', song: { style: 'walzer', bpm: 108, bars: ['T', 'T', 'S', 'S', 'D', 'D', 'T', 'T'] } }] },
  ] },

  { nr: 3, titel: 'Begleiten & Melodie', bild: '🎵', ziel: 'Begleitmuster, Takt, sichere Töne für die Melodie.', lektionen: [
    { id: 's3l1', titel: 'Begleitmuster', ziel: 'Block, Wechselbass, gebrochen', schritte: [
      { t: 'sag', text: 'Derselbe Akkord kann ganz verschieden klingen – je nachdem, **wie** man ihn spielt. Das nennt man [[Begleitmuster]].' },
      { t: 'zeig', text: '1) **Blockakkord**: alle Töne zusammen.', song: { style: 'block', bpm: 80, bars: ['T', 'S', 'D', 'T'] } },
      { t: 'zeig', text: '2) **Wechselbass** (Marsch): links Grundton – rechts Akkord – links Quinte – rechts Akkord.', song: { style: 'marsch', bpm: 100, bars: ['T', 'S', 'D', 'T'] }, licht: 'alle' },
      { t: 'zeig', text: '3) **Gebrochener Akkord**: die Töne nacheinander.', song: { style: 'gebrochen', bpm: 76, bars: ['T', 'S', 'D', 'T'] } },
      { t: 'folge', text: 'Du spielst Blockakkorde, ich den Bass.', chords: ['T', 'S', 'D', 'T'], mode: 'wir', runden: 1 },
      { t: 'merk', text: 'Gleiche Akkorde, andere **Begleitmuster**: Block, Wechselbass, gebrochen – jedes gibt dem Lied einen anderen Charakter.', karten: [] }] },
    { id: 's3l2', titel: 'Takt & Rhythmus', ziel: 'Dreier und Vierer hören', schritte: [
      { t: 'sag', text: 'Musik hat einen Puls. Manche Lieder schwingen in **Dreiern** (eins-zwei-drei, wie ein Walzer), andere in **Vierern**. Das ist der [[Takt]].' },
      { t: 'zeig', text: 'Achte aufs Licht ganz oben: es pulsiert im Takt – erst Vierer, dann Dreier.', notes: [['C2', 0, .4], ['G3', .5, .4], ['G3', 1, .4], ['G3', 1.5, .4], ['C2', 2, .4], ['G3', 2.5, .4], ['G3', 3, .4], ['G3', 3.5, .4], ['C2', 4.6, .4], ['G3', 5.1, .4], ['G3', 5.6, .4], ['C2', 6.1, .4], ['G3', 6.6, .4], ['G3', 7.1, .4]] },
      { t: 'hoer', art: 'takt', runden: 4 },
      { t: 'merk', text: '**Walzer** zählt 1-2-3, **Marsch und Pop** zählen 1-2-3-4. Die „1“ ist immer etwas stärker.', karten: [{ id: 'k:takt', art: 'hoeren', quiz: 'takt', runden: 2 }] }] },
    { id: 's3l3', titel: 'Sichere Töne', ziel: 'Melodie aus Akkordtönen', schritte: [
      { t: 'sag', text: 'Für eine Melodie gibt es einen Trick: **Die Töne des Akkords passen immer**. Ich spiele T – S – D – T in Schleife, und die **sicheren Töne** leuchten – sie wechseln mit dem Akkord.' },
      { t: 'frei', text: 'Spiel rechts eine Melodie auf den leuchtenden Tasten. Links musst du nichts tun.', chords: ['T', 'S', 'D', 'T'], style: 'ballade', scale: 'akkord', speichern: true, titel: 'Melodie auf sicheren Tönen' },
      { t: 'merk', text: 'Die **Akkordtöne** sind die „sicheren Töne“ für jede Melodie – sie passen immer.', karten: [
        { id: 'k:sicher', art: 'wissen', frage: 'Welche Töne passen zu einem Akkord immer in die Melodie?', optionen: ['seine eigenen Akkordtöne', 'nur schwarze Tasten', 'nur der Ton C'], richtig: 0 }] }] },
    { id: 's3l4', titel: 'Ein Lied, drei Stile', ziel: 'Dasselbe Lied als Ballade, Walzer, Marsch', schritte: [
      { t: 'bau', text: 'Nimm dein letztes Lied (oder bau eins) und probier es in **drei Stilen**: Ballade, Walzer, Marsch. Speichere die Version, die dir am besten gefällt.', palette: ['T', 'S', 'D', 'Tp'], takte: 4, vorschlag: ['T', 'S', 'D', 'T'], stile: ['ballade', 'walzer', 'marsch', 'pop'], vomLetzten: true },
      { t: 'merk', text: 'Ein Lied – viele Gesichter: **Stil** und **Begleitmuster** machen aus denselben Akkorden etwas Neues.', karten: [] }] },
    { id: 's3b', boss: true, titel: 'Boss: Marsch der Akkorde', ziel: 'Wechselbass-Marsch mitspielen', schritte: [
      { t: 'mitspiel', text: '👑 Boss-Stück der Stufe 3: ein Marsch.', song: { style: 'marsch', bpm: 96, bars: ['T', 'S', 'D', 'T', 'S', 'T', 'D', 'T'] } }] },
  ] },

  { nr: 4, titel: 'Moll-Geschwister & erste Reise', bild: '👭', ziel: 'Tp, Sp, Dp – Akkordfolge nach dem Rezept der Scheibe, Gesetz des nächsten Weges.', lektionen: [
    { id: 's4l1', titel: 'Die Moll-Geschwister', ziel: 'Am, Dm, Em', lernt: ['Tp', 'Sp', 'Dp'], schritte: [
      { t: 'sag', text: 'Jeder der drei Hauptakkorde hat eine **Moll-Schwester**, die gleich nebenan wohnt und **zwei Töne mit ihm teilt**: C ↔ Am, F ↔ Dm, G ↔ Em.' },
      { t: 'zeig', text: 'C → Am, F → Dm, G → Em. Achte aufs Licht: zwei Töne bleiben liegen, einer wandert (blinkt).', chords: ['=C', '=Am', '=F', '=Dm', '=G', '=Em'], opt: { beats: 2, glide: true, voice: 'near' } },
      { t: 'greif', text: 'Greif **Dm** (D – F – A).', chord: '=Dm', n: 2 },
      { t: 'greif', text: 'Greif **Em** (E – G – B).', chord: '=Em', n: 2 },
      { t: 'scheibe', k: 0, focus: 'zw', zeige: ['Tp', 'Sp', 'Dp'], chords: ['T', 'Tp', 'S', 'Sp', 'D', 'Dp'], text: 'Diese drei Moll-Schwestern bekommen **Kurznamen** – sie hängen einfach ein **p** an (p = **Parallele**, „Schwester“):\n• **Tp** = Tonika-Parallele = **Am** (Schwester von T = C)\n• **Sp** = Subdominant-Parallele = **Dm** (Schwester von S = F)\n• **Dp** = Dominant-Parallele = **Em** (Schwester von D = G)\nAuf der Scheibe stehen sie grau direkt neben ihrem Dur-Akkord. **▶ Anhören** spielt immer erst den Dur-Akkord, dann seine Schwester.' },
      { t: 'hoer', art: 'funktion', runden: 4, pool: ['S', 'D', 'Tp', 'Sp', 'Dp'], text: '🎧 Hörrätsel: Ich spiele erst das Zuhause (C), dann einen zweiten Akkord. Welcher war es? Die Knöpfe zeigen Kurzname, Akkord und vollen Namen.' },
      { t: 'merk', text: 'Die Moll-Geschwister heißen [[Parallele|Parallelen]]: **Tp** (Am), **Sp** (Dm), **Dp** (Em). Auf der Scheibe stehen sie grau zwischen den Dur-Akkorden.', karten: [
        { id: 'k:gSp', art: 'greifen', frage: 'Spiel die Subdominant-Parallele (Sp) in C.', chord: 'Sp' }, { id: 'k:gDp', art: 'greifen', frage: 'Spiel die Dominant-Parallele (Dp) in C.', chord: 'Dp' },
        { id: 'k:funk', art: 'hoeren', quiz: 'funktion', runden: 2, pool: ['S', 'D', 'Tp', 'Sp'] }] }] },
    { id: 's4l2', titel: 'Deine erste Reise nach der Scheibe', ziel: 'Das 4-Schritte-Rezept der Scheibe', lernt: ['D7'], schritte: [
      { t: 'scheibe', k: 0, focus: 'start', text: '**Schritt 1:** Der rote Start-Pfeil zeigt auf einen **schwarzen** (Dur-)Akkord – das ist das Zuhause. Wir nehmen **C**.', zeige: ['T'] },
      { t: 'sag', text: '**Schritt 2:** Unter dem Akkord stehen seine Töne: Grundton – Terz – Quinte. **Schritt 3:** Von zu Hause geht’s in die weite Welt. Besonders gut passen Akkorde, die **einen Ton gemeinsam** haben. C → Am (C, E gemeinsam) → Dm (A gemeinsam) → G7 (D gemeinsam).' },
      { t: 'zeig', text: '**Schritt 4:** zurück Richtung Heimat – G7 will einen Grad nach links, nach C. Hör die Schleife:', chords: ['T', 'Tp', 'Sp', 'D7', 'T', 'Tp', 'Sp', 'D7', 'T'], opt: { beats: 1.6, bass: true, glide: true } },
      { t: 'greif', text: 'Neu ist **G7**: G – B – D und dazu F (die [[Septime]]).', chord: 'D7', n: 2 },
      { t: 'folge', text: 'Jetzt deine Reise: C → Am → Dm → G7.', chords: ['T', 'Tp', 'Sp', 'D7'], mode: 'wir', runden: 2 },
      { t: 'zeig', text: 'Dasselbe Rezept funktioniert in **jeder** Tonart – die Scheibe dreht sich einfach mit. Schau rechts: Jetzt steht **F** unter Start, und die Markierung wandert denselben Weg: **F → Dm → Gm → C7** und heim.', k: 11, chords: ['T', 'Tp', 'Sp', 'D7', 'T'], opt: { beats: 1.6, bass: true, glide: true } },
      { t: 'merk', text: 'Das Rezept: **1** Start auf Dur, **2** Töne ablesen, **3** in die Welt über Akkorde mit gemeinsamem Ton, **4** zurück nach Hause.', karten: [
        { id: 'k:reise', art: 'greifen', frage: 'Spiel die Reise C → Am → Dm → G7.', folge: ['T', 'Tp', 'Sp', 'D7'] }] }] },
    { id: 's4l3', titel: 'Nicht springen, gleiten', ziel: 'Das Gesetz des nächsten Weges', schritte: [
      { t: 'sag', text: 'Wenn du alle Akkorde so greifst wie auf der Scheibe abgebildet (Grundstellung), musst du auf der Tastatur herumspringen. Profis machen es anders: **Gemeinsame Töne bleiben liegen!**' },
      { t: 'zeig', text: 'Erst gesprungen (Grundstellung) …', chords: ['T', 'Tp', 'Sp', 'D7', 'T'], opt: { beats: 1.6, voice: 'root' } },
      { t: 'zeig', text: '… und jetzt geglitten. Was liegen bleibt, leuchtet ruhig – was wandert, **blinkt**.', chords: ['T', 'Tp', 'Sp', 'D7', 'T'], opt: { beats: 1.6, voice: 'near', glide: true } },
      { t: 'folge', text: 'Spiel geglitten – achte auf die blinkenden Tasten.', chords: ['T', 'Tp', 'Sp', 'D7', 'T'], mode: 'du', runden: 2, voice: 'near' },
      { t: 'merk', text: '[[Gesetz des nächsten Weges]]: Gemeinsame Töne bleiben an derselben Stelle liegen. Dafür greift man Akkorde in [[Umkehrung|Umkehrungen]].', karten: [
        { id: 'k:gleit', art: 'wissen', frage: 'Was macht man beim „Gesetz des nächsten Weges“?', optionen: ['gemeinsame Töne liegen lassen', 'immer in Grundstellung spielen', 'möglichst weit springen'], richtig: 0 }] }] },
    { id: 's4l4', titel: 'Die Pop-Folge', ziel: 'I – V – vi – IV', schritte: [
      { t: 'sag', text: 'Eine der berühmtesten Akkordfolgen der Popmusik: **C – G – Am – F** (T – D – Tp – S). Hunderte Hits klingen so.' },
      { t: 'zeig', text: 'Hör mal – als Pop-Begleitung:', song: { style: 'pop', bars: ['T', 'D', 'Tp', 'S'] } },
      { t: 'folge', text: 'Spiel sie geglitten:', chords: ['T', 'D', 'Tp', 'S'], mode: 'du', runden: 2 },
      { t: 'merk', text: 'Die Pop-Folge **T – D – Tp – S** (I – V – vi – IV) passt zu unzähligen Melodien.', karten: [{ id: 'k:pop', art: 'greifen', frage: 'Spiel die Pop-Folge C – G – Am – F.', folge: ['T', 'D', 'Tp', 'S'] }] }] },
    { id: 's4l5', titel: 'Zwei – Fünf – Eins', ziel: 'Sp – D7 – T (ii – V – I)', schritte: [
      { t: 'sag', text: 'Im Jazz ist das die wichtigste Wendung: **Dm – G7 – C**. Auf der Scheibe: von −2 über +1 nach Hause – der kürzeste Weg mit dem stärksten Zug.' },
      { t: 'zeig', text: 'Dm – G7 – C', chords: ['Sp', 'D7', 'T'], opt: { beats: 2, bass: true, glide: true } },
      { t: 'folge', text: 'Jetzt du:', chords: ['Sp', 'D7', 'T'], mode: 'du', runden: 3 },
      { t: 'merk', text: '**II – V – I** (Sp – D7 – T) ist die stärkste Heimkehr: Ausflug, Spannung, Zuhause.', karten: [{ id: 'k:251', art: 'greifen', frage: 'Spiel II – V – I in C.', folge: ['Sp', 'D7', 'T'] }] }] },
    { id: 's4l6', titel: 'Warum klingt das gut?', ziel: 'Die Regeln der Scheibe', schritte: [
      { t: 'sag', text: 'Drei Regeln erklären, warum eine Folge gut klingt:\n**①** gemeinsamer Ton oder Grundton im Sekundschritt, **②** Akkordtöne bilden Melodien (vor allem oben und im Bass), **③** der letzte Akkord führt zum ersten.' },
      { t: 'zeig', text: 'Hör auf die **Oberstimme**: sie singt eine kleine Melodie, obwohl wir nur Akkorde spielen.', chords: ['T', 'Tp', 'Sp', 'D7', 'T'], opt: { beats: 1.6, glide: true } },
      { t: 'spiel', spiel: 'wasfehlt', text: 'Spiel: **Was fehlt?** In der Folge ist eine Lücke.' },
      { t: 'merk', text: '**①** Töne teilen, **②** Melodie in den Außenstimmen, **③** das Ende führt zum Anfang – der Coach im Baukasten zeigt dir das ab jetzt.', karten: [] }] },
    { id: 's4l7', titel: 'Dein 8-Takter', ziel: 'Ein Lied mit Moll-Geschwistern in Schleife', schritte: [
      { t: 'bau', text: 'Bau einen **8-Takter** mit den Moll-Geschwistern. Die **geführte Reise** zeigt dir, welche Felder passen – und der Coach erklärt, warum.', palette: ['T', 'S', 'D', 'Tp', 'Sp', 'Dp', 'D7'], takte: 8, stile: ['pop', 'ballade', 'gebrochen', 'walzer'], gefuehrt: true, titel: 'Mein 8-Takter' },
      { t: 'merk', text: 'Mit sechs Akkorden und der Scheibe kannst du jetzt eigene Lieder bauen, die schön in **Schleife** laufen.', karten: [] }] },
    { id: 's4b', boss: true, titel: 'Boss: Pop-Schleife', ziel: 'Die Pop-Folge im Takt', schritte: [
      { t: 'mitspiel', text: '👑 Boss-Stück der Stufe 4: Pop-Schleife.', song: { style: 'pop', bpm: 88, bars: ['T', 'D', 'Tp', 'S', 'T', 'D', 'Tp', 'S'] } }] },
  ] },

  { nr: 5, titel: 'Die Scheibe drehen', bild: '🔄', ziel: 'Andere Tonarten: G, F, D, B♭ – Vorzeichen als „welche schwarzen Tasten dazukommen“.', lektionen: [
    { id: 's5l1', titel: 'Dreh die Scheibe: G-Dur', ziel: 'T, S, D in G', k: 1, schritte: [
      { t: 'scheibe', k: 1, text: 'Dein Lied soll höher klingen? **Dreh einfach die Scheibe**: Start-Pfeil auf **G**. Die Zahlen bleiben gleich – nur die Akkorde darunter wechseln.', zeige: ['T', 'S', 'D'] },
      { t: 'zeig', text: 'In G heißt die Kadenz: G – C – D – G.', chords: ['T', 'S', 'D', 'T'], opt: { beats: 2, bass: true, glide: true } },
      { t: 'scheibe', k: 1, text: 'Lies auf der Scheibe ab: Was steht bei **+1**? Spiel diesen Akkord.', spiel: 'D', zeige: ['D'] },
      { t: 'folge', text: 'Die Kadenz in G:', chords: ['T', 'S', 'D', 'T'], mode: 'du', runden: 2 },
      { t: 'merk', text: '**Tonart wechseln = Scheibe drehen.** T, S und D stehen immer an denselben Plätzen (0, −1, +1).', karten: [
        { id: 'k:gDG', art: 'greifen', frage: 'Spiel die Dominante in G-Dur.', chord: 'D', k: 1 }, { id: 'k:dreh', art: 'wissen', frage: 'Was bleibt beim Drehen der Scheibe gleich?', optionen: ['die Plätze von T, S, D (0, −1, +1)', 'die Akkordnamen', 'nichts'], richtig: 0 }] }] },
    { id: 's5l2', titel: 'Vorzeichen', ziel: 'Welche schwarzen Tasten dazukommen', k: 1, schritte: [
      { t: 'sag', text: 'Links neben **T** zeigt die Scheibe die [[Vorzeichen]]: welche Töne verändert werden. In G-Dur ist das ein **F♯** – statt F spielst du die schwarze Taste rechts daneben.' },
      { t: 'melodie', text: 'Die G-Dur-Tonleiter: achte auf das **F♯** (blinkt beim Spielen).', notes: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'], modes: ['licht'] },
      { t: 'wahl', text: 'Und in D-Dur?', frage: 'D-Dur hat zwei Kreuze. Welche?', optionen: ['F♯ und C♯', 'B♭ und E♭', 'nur F♯'], richtig: 0, erklaer: 'Jede Drehung nach rechts bringt ein ♯ mehr: G = F♯, D = F♯ C♯ …' },
      { t: 'merk', text: '**Vorzeichen** = welche schwarzen Tasten dazukommen. Rechtsdrehen bringt **♯**, Linksdrehen **♭**.', karten: [
        { id: 'k:vzG', art: 'wissen', frage: 'Welches Vorzeichen hat G-Dur?', optionen: ['F♯', 'B♭', 'keins'], richtig: 0 }] }] },
    { id: 's5l3', titel: 'In F-Dur', ziel: 'F – B♭ – C', k: 11, schritte: [
      { t: 'scheibe', k: 11, text: 'Dreh den Start-Pfeil auf **F** (eins nach links von C). Links neben T steht jetzt **ein ♭**: B♭ (deutsch: B).', zeige: ['T', 'S', 'D'] },
      { t: 'greif', text: 'Die Subdominante in F ist **B♭** – B♭ – D – F. Achtung, der Daumen liegt auf der schwarzen Taste!', chord: 'S', n: 3 },
      { t: 'folge', text: 'Die Reise aus Stufe 4, jetzt in F: F – Dm – Gm – C7.', chords: ['T', 'Tp', 'Sp', 'D7'], mode: 'du', runden: 2 },
      { t: 'merk', text: 'In **F-Dur**: T = F, S = B♭, D = C. Das Vorzeichen ist **B♭** (deutsch B).', karten: [{ id: 'k:gSF', art: 'greifen', frage: 'Spiel die Subdominante in F-Dur.', chord: 'S', k: 11 }] }] },
    { id: 's5l4', titel: 'D-Dur und B♭-Dur', ziel: 'Noch zwei Drehungen', schritte: [
      { t: 'folge', k: 2, text: '**D-Dur**: Start auf D. T – S – D – T = D – G – A – D.', chords: ['T', 'S', 'D', 'T'], mode: 'wir', runden: 1 },
      { t: 'folge', k: 10, text: '**B♭-Dur**: Start auf B♭. B♭ – E♭ – F – B♭.', chords: ['T', 'S', 'D', 'T'], mode: 'wir', runden: 1 },
      { t: 'merk', text: 'Jede Tonart ist dieselbe Reise – nur an einem anderen Ort der Tastatur.', karten: [{ id: 'k:kadD', art: 'greifen', frage: 'Spiel T – S – D – T in D-Dur.', folge: ['T', 'S', 'D', 'T'], k: 2 }] }] },
    { id: 's5l5', titel: 'Dein Lied in einer anderen Tonart', ziel: 'Transponieren = Scheibe drehen', schritte: [
      { t: 'bau', text: 'Nimm dein letztes Lied und **dreh die Scheibe** (⟲ ⟳) – in G, F, D … Hör, wie es sich verändert, und speichere die Version, die dir gefällt.', vomLetzten: true, stile: ['ballade', 'pop', 'walzer', 'marsch', 'gebrochen'] },
      { t: 'merk', text: '**Transponieren** heißt: das ganze Lied in eine andere Tonart verschieben – mit der Scheibe nur ein Dreh.', karten: [] }] },
    { id: 's5b', boss: true, titel: 'Boss: Rundreise in D', ziel: 'Pop in D-Dur', k: 2, schritte: [
      { t: 'mitspiel', text: '👑 Boss-Stück der Stufe 5: Pop-Folge in D-Dur.', song: { style: 'pop', bpm: 88, bars: ['T', 'D', 'Tp', 'S', 'T', 'S', 'D', 'T'] } }] },
  ] },

  { nr: 6, titel: 'Der Weg zwischen den Akkorden', bild: '🪜', ziel: 'Tonleiter als Treppe, Stufen I–VII, Skalen von der Scheibe ablesen.', lektionen: [
    { id: 's6l1', titel: 'Die Treppe', ziel: 'Die C-Dur-Tonleiter', schritte: [
      { t: 'sag', text: 'Zwischen den Akkordtönen liegen die **Treppenstufen**: die [[Tonleiter]]. In C-Dur sind das alle weißen Tasten von C bis C.' },
      { t: 'melodie', text: 'Spiel die Treppe hinauf – der nächste Ton leuchtet.', notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'] },
      { t: 'merk', text: 'Die **Dur-Tonleiter** hat 7 Stufen. Ganzton-Schritte, außer bei E–F und B–C (Halbton).', karten: [{ id: 'k:ton', art: 'wissen', frage: 'Wo liegen in C-Dur die Halbtonschritte?', optionen: ['E–F und B–C', 'C–D und G–A', 'überall'], richtig: 0 }] }] },
    { id: 's6l2', titel: 'Akkorde stehen auf der Treppe', ziel: 'Stufen I–VI', schritte: [
      { t: 'zeig', text: 'Auf jeder Stufe der Treppe steht ein Akkord – aus Tönen der Tonleiter: I C, II Dm, III Em, IV F, V G, VI Am.', chords: ['=C', '=Dm', '=Em', '=F', '=G', '=Am'], opt: { beats: 1.5, voice: 'root' } },
      { t: 'wahl', text: 'Die römischen Zahlen in den bunten Dreiecken der Scheibe sind diese **Stufen**.', frage: 'Warum heißt Am die VI. Stufe?', optionen: ['A ist der 6. Ton der C-Dur-Tonleiter', 'weil Am 6 Töne hat', 'Zufall'], richtig: 0, erklaer: 'C D E F G A → A ist der sechste Ton.' },
      { t: 'sag', text: 'Die **VII. Stufe** (B – D – F) ist ein verminderter Akkord – die Scheibe zeigt sie nicht, sie klingt wie ein G7 ohne Grundton.', play: ['=Bdim', '=C'], opt: { beats: 2 } },
      { t: 'merk', text: '**Stufen** I–VI: I = T, II = Sp, III = Dp, IV = S, V = D, VI = Tp.', karten: [{ id: 'k:stufe', art: 'wissen', frage: 'Welche Stufe ist die Dominante?', optionen: ['V', 'IV', 'I'], richtig: 0 }] }] },
    { id: 's6l3', titel: 'Skalen ablesen', ziel: 'Pentatonik Schritt für Schritt', schritte: [
      { t: 'sag', text: 'Skalen liest man **Schritt für Schritt** ab. Die **Dur-Pentatonik** nimmt aus der Treppe fünf Stufen: 1 – 2 – 3 – 5 – 6.' },
      { t: 'melodie', text: 'C-Dur-Pentatonik: C D E G A C.', notes: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5'] },
      { t: 'melodie', text: 'Und die **Moll-Pentatonik** von A: A C D E G A.', notes: ['A3', 'C4', 'D4', 'E4', 'G4', 'A4'] },
      { t: 'merk', text: '**Pentatonik** = 5 Töne, ohne Halbtonschritte – darum klingt sie immer gut.', karten: [] }] },
    { id: 's6l4', titel: 'Melodie mit Durchgangstönen', ziel: 'Melodie mit der ganzen Treppe', schritte: [
      { t: 'frei', text: 'Jetzt leuchtet die ganze **Treppe** (C-Dur). Spiel eine Melodie – Akkordtöne sind Ruhepunkte, die anderen Töne sind Wege dazwischen (Durchgangstöne).', chords: ['T', 'Tp', 'S', 'D'], style: 'pop', scale: 'dur', speichern: true, titel: 'Melodie auf der Treppe' },
      { t: 'merk', text: '**Durchgangstöne** verbinden die Akkordtöne – Schritt für Schritt auf der Treppe.', karten: [] }] },
    { id: 's6b', boss: true, titel: 'Boss: Treppenlied', ziel: 'Gebrochene Akkorde mitspielen', schritte: [
      { t: 'mitspiel', text: '👑 Boss-Stück der Stufe 6.', song: { style: 'gebrochen', bpm: 76, bars: ['T', 'Dp', 'S', 'D', 'Tp', 'Sp', 'D7', 'T'] } }] },
  ] },

  { nr: 7, titel: 'Würze', bild: '✨', ziel: 'Septakkorde, Aufpeppen, sus-Akkorde, Akkord-Labor.', lektionen: [
    { id: 's7l1', titel: 'Der Strebe-Akkord', ziel: 'Septakkord will 1 Grad nach links', schritte: [
      { t: 'sag', text: 'Ein [[Septime|Septakkord]] ist ein **Strebe-Akkord**: er will sich auflösen – **einen Quintenzirkelgrad nach links** auf der Scheibe.' },
      { t: 'zeig', text: 'G und G7 – hörst du die zusätzliche Würze?', chords: ['=G', '=G7', '=G', '=G7', '=C'], opt: { beats: 2, voice: 'near', glide: true } },
      { t: 'hoer', art: 'septime', runden: 4 },
      { t: 'spiel', spiel: 'wohin', text: 'Spiel: **Wohin will er?**' },
      { t: 'merk', text: 'Septakkorde **streben einen Grad nach links**: G7 → C, C7 → F, D7 → G.', karten: [{ id: 'k:sept', art: 'hoeren', quiz: 'septime', runden: 2 }] }] },
    { id: 's7l2', titel: 'Aufpeppen', ziel: 'F → Dm7 → Gm7 → C7 → Fmaj7', k: 11, lernt: ['spice'], schritte: [
      { t: 'sag', text: 'Mit der Advanced-Seite kann man jede Folge **aufpeppen**: Aus F → Dm → Gm → C7 wird F → **Dm7** → **Gm7** → C7 – und dann **Fmaj7** → Dm7 → Gm7 → C7. Klingt jazzig!' },
      { t: 'zeig', text: 'Erst normal …', chords: ['T', 'Tp', 'Sp', 'D7'], opt: { beats: 1.8, bass: true, glide: true } },
      { t: 'zeig', text: '… dann mit m7 …', chords: ['=F', '=Dm7', '=Gm7', '=C7'], opt: { beats: 1.8, bass: true, glide: true } },
      { t: 'zeig', text: '… und ganz jazzig, Grundton in der linken Hand:', chords: ['=Fmaj7', '=Dm7', '=Gm7', '=C7'], opt: { beats: 1.8, bass: true, glide: true } },
      { t: 'folge', text: 'Spiel die jazzige Version (rechts):', chords: ['=Fmaj7', '=Dm7', '=Gm7', '=C7'], mode: 'wir', runden: 2 },
      { t: 'merk', text: '**Aufpeppen**: Moll → m7, Tonika → maj7, Dominante → 7. Im Baukasten gibt es dafür jetzt den ✨-Knopf.', karten: [{ id: 'k:jazz', art: 'greifen', frage: 'Spiel Fmaj7 → Dm7 → Gm7 → C7.', folge: ['=Fmaj7', '=Dm7', '=Gm7', '=C7'] }] }] },
    { id: 's7l3', titel: 'sus-Akkorde', ziel: 'Vorhalt und Auflösung', schritte: [
      { t: 'sag', text: 'Bei einem **sus4**-Akkord ersetzt die Quarte die Terz – der Akkord „schwebt“ und will sich auflösen.' },
      { t: 'zeig', text: 'Csus4 → C.', chords: ['=Csus4', '=C', '=Gsus4', '=G'], opt: { beats: 2, voice: 'near', glide: true } },
      { t: 'greif', text: 'Greif **Csus4** (C – F – G).', chord: '=Csus4', n: 2 },
      { t: 'merk', text: '**sus4**: Quarte statt Terz – schwebend, will zur Terz zurück.', karten: [] }] },
    { id: 's7l4', titel: 'Das Akkord-Labor', ziel: 'Akkorde aus Intervall-Kästchen bauen', schritte: [
      { t: 'labor', text: 'Im **Akkord-Labor** baust du Akkorde wie auf der Advanced-Seite aus Kästchen: Grundton wählen, dann Terz, Quinte und Erweiterungen dazuschalten.', aufgaben: ['Dm7', 'Cmaj7', 'G7', 'Am7'] },
      { t: 'merk', text: 'Jeder Akkord ist ein Baukasten aus **Intervallen**: 1 – 3 – 5, dazu m7, M7, M6, M9 oder sus4.', karten: [{ id: 'k:maj7', art: 'wissen', frage: 'Was unterscheidet Cmaj7 von C7?', optionen: ['große statt kleine Septime (B statt B♭)', 'Moll-Terz', 'kein Unterschied'], richtig: 0 }] }] },
    { id: 's7l5', titel: 'Dein Lied gepimpt', ziel: 'Aufpeppen im Baukasten', schritte: [
      { t: 'bau', text: 'Nimm dein letztes Lied und **pepp es auf** (✨ m7 / maj7 / 7). Vorher – nachher anhören!', vomLetzten: true, spice: { m7: true }, stile: ['jazz', 'ballade', 'pop', 'film'] },
      { t: 'merk', text: 'Mit ein paar Septimen klingt dasselbe Lied plötzlich nach Jazz-Café.', karten: [] }] },
    { id: 's7b', boss: true, titel: 'Boss: Jazz-Café', ziel: 'Jazzige Folge in F', k: 11, schritte: [
      { t: 'mitspiel', text: '👑 Boss-Stück der Stufe 7.', song: { style: 'jazz', bpm: 92, bars: ['=Fmaj7', '=Dm7', '=Gm7', '=C7', '=Fmaj7', '=Dm7', '=Gm7', '=C7'] } }] },
  ] },

  { nr: 8, titel: 'Ausflüge in die Ferne', bild: '🧭', ziel: 'Doppeldominante, Zwischendominanten, Moll-Tonarten, Balance.', lektionen: [
    { id: 's8l1', titel: 'Die Doppeldominante', ziel: 'D → G → C', lernt: ['DD', 'DD7'], schritte: [
      { t: 'sag', text: 'Die Dominante hat selbst eine Dominante: die [[Doppeldominante]] (**DD**, Grad +2). In C ist das **D-Dur** – mit F♯!' },
      { t: 'zeig', text: 'C – D – G – C: der Weg zurück über zwei Stufen nach links.', chords: ['T', 'DD', 'D', 'T'], opt: { beats: 2, bass: true, glide: true } },
      { t: 'folge', text: 'Spiel: C – D – G7 – C.', chords: ['T', 'DD', 'D7', 'T'], mode: 'du', runden: 2 },
      { t: 'merk', text: '**DD** (+2) führt zu **D** (+1), D führt nach Hause – wie eine Treppe nach links.', karten: [{ id: 'k:gDD', art: 'greifen', frage: 'Spiel die Doppeldominante in C.', chord: 'DD' }] }] },
    { id: 's8l2', titel: 'Zwischendominanten', ziel: 'A7 → Dm, E7 → Am', lernt: ['ZD', '(D7)Sp', '(D7)Tp', '(D7)S'], schritte: [
      { t: 'sag', text: 'Jeder Akkord kann seine eigene kleine Dominante bekommen – eine [[Zwischendominante]]. Auf der Scheibe stehen sie im **inneren Ring** mit Klammer: (D7)Sp = A7 → Dm.' },
      { t: 'zeig', text: 'C – **A7** – Dm – G7 – C. Hörst du, wie A7 nach Dm zieht?', chords: ['T', '(D7)Sp', 'Sp', 'D7', 'T'], opt: { beats: 1.8, bass: true, glide: true } },
      { t: 'zeig', text: 'Und **E7** → Am (die Zwischendominante zur Tonika-Parallele):', chords: ['T', '(D7)Tp', 'Tp', 'S', 'D7', 'T'], opt: { beats: 1.6, bass: true, glide: true } },
      { t: 'folge', text: 'Spiel: C – A7 – Dm – G7.', chords: ['T', '(D7)Sp', 'Sp', 'D7'], mode: 'du', runden: 2 },
      { t: 'spiel', spiel: 'wohin', text: 'Spiel: **Wohin will er?** – jetzt mit Zwischendominanten.' },
      { t: 'merk', text: '**Zwischendominanten** (D7)X führen zu einem anderen Akkord als nach Hause – ein kurzer Ausflug mit viel Zug.', karten: [{ id: 'k:zd', art: 'greifen', frage: 'Spiel C → A7 → Dm.', folge: ['T', '(D7)Sp', 'Sp'] }] }] },
    { id: 's8l3', titel: 'Moll als Zuhause', ziel: 'Moll-Tonarten: t, s, d', k: 3, minor: true, lernt: ['moll', 't', 's', 'd', 'tP', 'sP', 'dP'], schritte: [
      { t: 'scheibe', k: 3, minor: true, text: 'Für eine **Moll-Tonart** steht das Zuhause im **mittleren Kreis**: die Scheibe ist jetzt so gedreht, dass **Am** unter Start im mittleren Ring liegt (der Pfeil zeigt auf A).', focus: 'mitte', zeige: ['t', 's', 'd'] },
      { t: 'zeig', k: 3, minor: true, text: 'In a-Moll: Am (t) – Dm (s) – E (D, mit G♯!) – Am.', chords: ['t', 's', 'D', 't'], opt: { beats: 2, bass: true, glide: true } },
      { t: 'folge', k: 3, minor: true, text: 'Spiel die Moll-Kadenz:', chords: ['t', 's', 'D7', 't'], mode: 'du', runden: 2 },
      { t: 'merk', text: 'In Moll heißen die Funktionen klein: **t, s, d**. Die Dominante wird meist Dur (**D** mit Leitton), damit sie nach Hause zieht.', karten: [{ id: 'k:moll', art: 'greifen', frage: 'Spiel t – s – D7 – t in a-Moll.', folge: ['t', 's', 'D7', 't'], k: 3, minor: true }] }] },
    { id: 's8l4', titel: 'Die Moll-Reise', ziel: 'Fm → E♭ → D♭ → E♭ (Rock)', k: 11, minor: true, schritte: [
      { t: 'scheibe', k: 11, minor: true, zeige: ['t', 'sP', 'tP'], chords: ['t', 'sP', 'tP', 'sP', 't'], text: 'Eine typische **Rock-Folge** in f-Moll: **Fm → E♭ → D♭ → E♭**. Fm und E♭ haben keinen gemeinsamen Ton – aber ihre Grundtöne sind **sekundverwandt** (ein Ganzton). Das ist die zweitstärkste Verwandtschaft. Auf der Scheibe siehst du die drei markiert.' },
      { t: 'zeig', k: 11, minor: true, text: 'Hör die Moll-Reise:', song: { style: 'pop', bpm: 92, bars: ['t', 'dP', 'sP', 'dP'] } },
      { t: 'folge', k: 11, minor: true, text: 'Spiel sie mit (parallel verschoben – im Rock gewollt):', chords: ['t', 'dP', 'sP', 'dP'], mode: 'wir', runden: 2, voice: 'root' },
      { t: 'merk', text: '**Sekundverwandtschaft**: Grundtöne einen Ganz- oder Halbton auseinander verbinden Akkorde auch ohne gemeinsamen Ton – typischer Rock-Sound.', karten: [{ id: 'k:sek', art: 'wissen', frage: 'Was verbindet Fm und E♭?', optionen: ['die Grundtöne sind sekundverwandt', 'zwei gemeinsame Töne', 'gar nichts'], richtig: 0 }] }] },
    { id: 's8l5', titel: 'Balance', ziel: 'Zwei Hälften, Rhythmus gleich oder gespiegelt', schritte: [
      { t: 'zeig', k: 1, minor: true, text: 'Ein ausgewogenes Hörbeispiel in g-Moll: **Gm – E♭ – B♭ – D7** – achte auf der Scheibe, wie es hin und zurück wandert.', chords: ['t', 'sP', 'tP', 'D7', 't'], opt: { beats: 2, bass: true, glide: true } },
      { t: 'sag', text: 'Regel ④: **Balance**. Teil dein Lied in **zwei gleich lange Hälften** mit verwandtem Rhythmus – gleich oder spiegelbildlich – und ähnlichen Grundton-Schritten. Regel ⑤: nicht zu lang, damit das Zuhause im Ohr bleibt.' },
      { t: 'bau', k: 0, text: 'Bau ein **ausbalanciertes** 8-Takt-Lied. Teil Takte mit ½ und nutze die Knöpfe „gleich“ / „gespiegelt“. Der Coach sagt dir, ob es ausgewogen ist.', takte: 8, stile: ['ballade', 'pop', 'film'], gefuehrt: false, titel: 'Mein ausbalanciertes Lied' },
      { t: 'merk', text: '**Balance**: zwei Hälften, die sich antworten – im Rhythmus gleich oder gespiegelt.', karten: [] }] },
    { id: 's8b', boss: true, titel: 'Boss: Überraschung', ziel: 'Mit Zwischendominanten', schritte: [
      { t: 'mitspiel', text: '👑 Boss-Stück der Stufe 8: mit überraschenden Wendungen.', song: { style: 'ballade', bpm: 72, bars: ['T', '(D7)Tp', 'Tp', '(D7)Sp', 'Sp', 'DD7', 'D7', 'T'] } }] },
  ] },

  { nr: 9, titel: 'Advanced & Fernes', bild: '🌌', ziel: 'Medianten, harmonisch/melodisch Moll, Blues, Modulation, Enharmonik, Advanced-Seite.', lektionen: [
    { id: 's9l1', titel: 'Medianten', ziel: 'Filmmusik-Farben', lernt: ['Med', 'mᵒ', 'mₒ', 'Mᵒ', 'Mₒ'], schritte: [
      { t: 'sag', text: '[[Mediante|Medianten]] liegen eine Terz entfernt – auf der Scheibe bei ±3 und ±4. Sie klingen wie **Filmmusik**: überraschend, weit, magisch.' },
      { t: 'zeig', text: 'C → E (große Obermediante) … C → A♭ (große Untermediante) … C → E♭ … C → A.', chords: ['T', 'Mᵒ', 'T', 'Mₒ', 'T', 'mᵒ', 'T', 'mₒ', 'T'], opt: { beats: 1.8, bass: true, glide: true } },
      { t: 'zeig', text: 'Als Filmmusik:', song: { style: 'film', bpm: 60, bars: ['T', 'Mₒ', 'mᵒ', 'D'] } },
      { t: 'merk', text: '**Medianten** (±3, ±4): Akkorde im Terzabstand – der Klang von Abenteuer und Weite.', karten: [] }] },
    { id: 's9l2', titel: 'Harmonisch & melodisch Moll', ziel: 'Moll-Tonleitern ablesen', schritte: [
      { t: 'melodie', text: '**Natürliches Moll** (a): A B C D E F G A.', notes: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'], modes: ['licht'] },
      { t: 'melodie', text: '**Harmonisches Moll**: die 7. Stufe hoch (G♯) – der Leitton, der nach Hause zieht.', notes: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G#4', 'A4'], modes: ['licht'] },
      { t: 'melodie', text: '**Melodisches Moll** (aufwärts): 6. und 7. Stufe hoch (F♯, G♯).', notes: ['A3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G#4', 'A4'], modes: ['licht'] },
      { t: 'merk', text: 'Drei Moll-Tonleitern: **natürlich**, **harmonisch** (7 hoch), **melodisch** (6 und 7 hoch).', karten: [{ id: 'k:harm', art: 'wissen', frage: 'Was ist im harmonischen Moll anders als im natürlichen?', optionen: ['die 7. Stufe ist erhöht', 'die 3. Stufe ist erhöht', 'nichts'], richtig: 0 }] }] },
    { id: 's9l3', titel: 'Blues', ziel: '12 Takte Blues mit Blues-Tonleiter', schritte: [
      { t: 'sag', text: 'Der **Blues** hat 12 Takte: C7 – C7 – C7 – C7 – F7 – F7 – C7 – C7 – G7 – F7 – C7 – G7. Und eine eigene Tonleiter mit der „blue note“.' },
      { t: 'melodie', text: 'C-Blues-Tonleiter: C E♭ F F♯ G B♭ C.', notes: ['C4', 'Eb4', 'F4', 'F#4', 'G4', 'Bb4', 'C5'], modes: ['licht'] },
      { t: 'frei', text: 'Jam über dem Boogie-Blues – die Blues-Töne leuchten.', chords: ['=C7', '=C7', '=C7', '=C7', '=F7', '=F7', '=C7', '=C7', '=G7', '=F7', '=C7', '=G7'], style: 'boogie', scale: 'blues', speichern: true, titel: 'Mein Blues' },
      { t: 'merk', text: '**Blues**: 12 Takte aus I7, IV7, V7 – und die Blues-Tonleiter mit der „blue note“ F♯/G♭.', karten: [] }] },
    { id: 's9l4', titel: 'Modulation', ziel: 'Über einen Septakkord in eine neue Tonart', schritte: [
      { t: 'sag', text: 'Mit einer Zwischendominante kann man nicht nur kurz ausweichen, sondern **ganz umziehen**: C – Am – **D7** – G … und schon ist G das neue Zuhause. Das heißt [[Modulation]].' },
      { t: 'zeig', text: 'C – Am – D7 – G – Em – A7 – D: zweimal umgezogen!', chords: ['=C', '=Am', '=D7', '=G', '=Em', '=A7', '=D'], opt: { beats: 1.8, bass: true, glide: true } },
      { t: 'folge', text: 'Spiel den Umzug von C nach G:', chords: ['=C', '=Am', '=D7', '=G'], mode: 'du', runden: 2 },
      { t: 'merk', text: '**Modulation**: Über den Septakkord der neuen Tonart (ihre D7) zieht das Zuhause um – die Scheibe dreht sich mit.', karten: [] }] },
    { id: 's9l5', titel: 'Enharmonik', ziel: 'Gleiche Tasten, anderer Name', schritte: [
      { t: 'sag', text: 'Manchmal schreibt die Scheibe **D♭** statt **C♯** – das ist dieselbe Taste! Gleiche Tasten, anderer Name: [[Enharmonik]]. D♭–F–A♭ klingt genau wie C♯–E♯–G♯.' },
      { t: 'zeig', text: 'D♭ = C♯:', chords: ['=Db'], opt: { beats: 3 } },
      { t: 'wahl', text: '', frage: 'Welcher Ton ist dieselbe Taste wie G♭?', optionen: ['F♯', 'G', 'A♭'], richtig: 0 },
      { t: 'merk', text: '**Enharmonik**: Ein Ton kann zwei Namen haben (F♯ = G♭). Die Scheibe nimmt den Namen, der zur Tonart passt.', karten: [{ id: 'k:enh', art: 'wissen', frage: 'D♭ ist dieselbe Taste wie …', optionen: ['C♯', 'D', 'E♭'], richtig: 0 }] }] },
    { id: 's9l6', titel: 'Die Advanced-Seite lesen', ziel: 'Ablese-Übung', schritte: [
      { t: 'labor', text: 'Auf der **Advanced-Seite** stehen keine Griffbilder, sondern Tonnamen in Kästchen. **Dur** liest man **von links nach rechts**, **Moll von oben nach unten**. Bau die Akkorde, die du dort findest:', aufgaben: ['Cmaj7', 'Dm7', 'G9', 'Fmaj7', 'Esus4'] },
      { t: 'merk', text: 'Advanced-Seite: Dur ← → , Moll ↑ ↓, Erweiterungen in den kleinen Kästchen mit Pfeil.', karten: [] }] },
    { id: 's9l7', titel: 'Freie Komposition', ziel: 'Mit Tonartwechsel', schritte: [
      { t: 'bau', text: 'Jetzt ist alles erlaubt: **alle Felder**, 16 Takte, beliebiger Stil. Probier einen Tonartwechsel (dreh die Scheibe mittendrin und hol dir Akkorde der neuen Tonart – oder spiel sie am Klavier ein).', takte: 16, stile: ['ballade', 'pop', 'film', 'jazz', 'walzer', 'boogie'], titel: 'Meine große Komposition' },
      { t: 'merk', text: 'Du kannst jetzt mit der Scheibe **frei komponieren** – von zu Hause in die weite Welt und zurück. 🎉', karten: [] }] },
    { id: 's9b', boss: true, titel: 'Boss: Die große Reise', ziel: 'Alles zusammen', schritte: [
      { t: 'mitspiel', text: '👑 Das große Finale.', song: { style: 'film', bpm: 66, bars: ['T', 'Tp', 'Sp', 'D7', '(D7)Tp', 'Tp', 'Mₒ', 'D7'] }, loops: 2 }] },
  ] },
  ];
  // Lektions-Tonart von der Stufe/Lektion an die Schritte vererben
  S.forEach(st => st.lektionen.forEach(l => { l.k = l.k ?? 0; l.stufe = st.nr; }));
  root.LEKTIONEN = S;
  root.LEKTION = id => { for (const st of S) for (const l of st.lektionen) if (l.id === id) return l; return null; };
})(window);
