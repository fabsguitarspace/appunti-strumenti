/**
 * Modello teorico: note, gradi, scale e relativa ortografia (spelling enarmonico).
 * Porting di interval-master/src/theory.rs.
 *
 * Script classico (niente ES module) così la pagina funziona anche aperta
 * direttamente da file://. In Node viene esportato con module.exports.
 */
(function (root) {
  'use strict';

  /** Nomi delle lettere a partire da C. */
  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  /** Classe di altezza delle note naturali. */
  const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
  /** Semitoni dei gradi della scala maggiore: riferimento per le alterazioni dei gradi. */
  const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];

  const mod = (a, n) => ((a % n) + n) % n;

  // ---------------------------------------------------------------- Note

  /** Una nota con nome: lettera (0 = C … 6 = B) + alterazione (-2..2). */
  function note(letter, accidental) {
    return { letter, accidental };
  }

  function pitchClass(n) {
    return mod(LETTER_PC[n.letter] + n.accidental, 12);
  }

  function noteEquals(a, b) {
    return a.letter === b.letter && a.accidental === b.accidental;
  }

  /** Alterazione in ASCII (b, bb, #, x) o tipografica (♭, ♭♭, ♯, ♯♯). */
  function accidentalString(acc, pretty) {
    if (acc === 0) return '';
    if (pretty) {
      // Doppie alterazioni come ♭♭ / ♯♯: i glifi 𝄫 𝄪 mancano in molti font.
      return (acc < 0 ? '♭' : '♯').repeat(Math.abs(acc));
    }
    if (acc === 2) return 'x';
    return (acc < 0 ? 'b' : '#').repeat(Math.abs(acc));
  }

  function noteToString(n, pretty = false) {
    return LETTERS[n.letter] + accidentalString(n.accidental, pretty);
  }

  // ---------------------------------------------------------------- Gradi

  /** Grado di scala, es. b3, #4, bb7. number 1..7. */
  function degree(number, alteration) {
    return { number, alteration };
  }

  function degreeSemitones(d) {
    return MAJOR_STEPS[d.number - 1] + d.alteration;
  }

  /** Interpreta stringhe come "1", "b3", "#4", "bb7". */
  function parseDegree(s) {
    const m = /^([b#]*)(\d)$/.exec(s);
    if (!m) throw new Error('grado non valido: ' + s);
    let alteration = 0;
    for (const c of m[1]) alteration += c === 'b' ? -1 : 1;
    return degree(Number(m[2]), alteration);
  }

  function degreeToString(d, pretty = false) {
    const a = d.alteration;
    let prefix = '';
    if (a !== 0) prefix = (a < 0 ? (pretty ? '♭' : 'b') : (pretty ? '♯' : '#')).repeat(Math.abs(a));
    return prefix + d.number;
  }

  // ---------------------------------------------------------------- Famiglie

  const FAMILIES = [
    { id: 'major', label: 'Modi della scala maggiore', parent: 'scala maggiore' },
    { id: 'melodic', label: 'Modi della minore melodica', parent: 'minore melodica' },
    { id: 'harmonicMinor', label: 'Modi della minore armonica', parent: 'minore armonica' },
    { id: 'harmonicMajor', label: 'Modi della maggiore armonica', parent: 'maggiore armonica' },
    { id: 'symmetric', label: 'Scale simmetriche', parent: 'scale simmetriche' },
    { id: 'pentatonic', label: 'Pentatoniche', parent: 'pentatoniche' },
    { id: 'bluesBebop', label: 'Blues e bebop', parent: 'blues e bebop' },
  ];

  function family(id) {
    return FAMILIES.find((f) => f.id === id);
  }

  // ---------------------------------------------------------------- Scale

  /** Semitoni dalla tonica per ogni grado. */
  function semitones(scale) {
    return scale.degrees.map(degreeSemitones);
  }

  /** Distanze tra gradi consecutivi, ottava compresa. */
  function steps(scale) {
    const s = semitones(scale).concat(12);
    const out = [];
    for (let i = 1; i < s.length; i++) out.push(s[i] - s[i - 1]);
    return out;
  }

  /** Formula a gradi, es. "1 2 b3 4 5 6 b7". */
  function formula(scale, pretty = false) {
    return scale.degrees.map((d) => degreeToString(d, pretty)).join(' ');
  }

  /** Struttura a toni/semitoni, es. "T S T T T S T". */
  function stepPattern(scale) {
    return steps(scale)
      .map((s) => (s === 1 ? 'S' : s === 2 ? 'T' : s === 3 ? '1½' : s + 's'))
      .join(' ');
  }

  /** Scrive le note della scala dalla tonica data, una lettera diversa per grado. */
  function spell(scale, rootNote) {
    const rootPc = pitchClass(rootNote);
    return scale.degrees.map((d) => {
      const letter = (rootNote.letter + d.number - 1) % 7;
      const target = mod(rootPc + degreeSemitones(d), 12);
      const natural = LETTER_PC[letter];
      const accidental = mod(target - natural + 6, 12) - 6;
      return note(letter, accidental);
    });
  }

  /** Costo di lettura: alterazioni totali, forte penalità per le doppie. */
  function spellingCost(notes) {
    return notes.reduce((sum, n) => {
      const a = Math.abs(n.accidental);
      return sum + (a >= 2 ? a * 10 : a);
    }, 0);
  }

  /** Nomi possibili della tonica per una classe di altezza. */
  function rootCandidates(pc) {
    pc = mod(pc, 12);
    const l = LETTER_PC.indexOf(pc);
    if (l >= 0) return [note(l, 0)];
    const sharp = LETTER_PC.indexOf(pc - 1);
    const flat = LETTER_PC.indexOf((pc + 1) % 12);
    return [note(sharp, 1), note(flat, -1)];
  }

  /** Nomi della tonica che producono la scrittura più leggibile (tutti, se in parità). */
  function bestRoots(scale, pc) {
    const candidates = rootCandidates(pc);
    const costs = candidates.map((r) => spellingCost(spell(scale, r)));
    const min = Math.min(...costs);
    return candidates.filter((_, i) => costs[i] === min);
  }

  /** Costruisce i 7 modi di una scala madre eptatonica. */
  function modesOf(familyId, parent, names) {
    return names.map(([name, aka], i) => {
      const degrees = [];
      for (let j = 0; j < 7; j++) {
        const semis = mod(parent[(i + j) % 7] - parent[i], 12);
        degrees.push(degree(j + 1, semis - MAJOR_STEPS[j]));
      }
      return { name, aka, family: familyId, mode: i + 1, degrees };
    });
  }

  function symmetric(name, aka, f) {
    return collection('symmetric', name, aka, f);
  }

  /** Scala definita dalla formula, senza modi (simmetriche, pentatoniche, blues, bebop). */
  function collection(family, name, aka, f) {
    return { name, aka, family, mode: null, degrees: f.split(/\s+/).map(parseDegree) };
  }

  /**
   * Catalogo completo delle scale disponibili (46). Le collezioni del capitolo Scale di Appunti di
   * Pratica portano il nome del volume (ADR 0020); gli altri modi seguono le tabelle di Appunti di
   * Teoria (capitolo «Armonia funzionale»), al femminile. I nomi precedenti restano in `aka`.
   * Pentatoniche, blues e bebop (ADR 0014) stanno in coda:
   * le estrazioni salvate usano l'indice nel catalogo, quindi le scale nuove si aggiungono in fondo.
   */
  function catalog() {
    return [
      ...modesOf('major', [0, 2, 4, 5, 7, 9, 11], [
        ['Maggiore', 'Ionica, Maggiore naturale'],
        ['Dorica', ''],
        ['Frigia', ''],
        ['Lidia', ''],
        ['Dominante', 'Misolidia'],
        ['Minore naturale', 'Eolia'],
        ['Locria', ''],
      ]),
      ...modesOf('melodic', [0, 2, 3, 5, 7, 9, 11], [
        ['Minore melodica', 'Minore jazz, Ionica b3'],
        ['Dorica b2', 'Frigia #6'],
        ['Lidia aumentata', 'Lidia #5'],
        ['Lidia dominante', 'Lidia b7, Misolidia #11, Acustica'],
        ['Misolidia b6', 'Misolidia b13, Eolia dominante'],
        ['Locria con seconda naturale', 'Locria ♮2, Eolia b5, Semidiminuita'],
        ['Alterata', 'Superlocria'],
      ]),
      ...modesOf('harmonicMinor', [0, 2, 3, 5, 7, 8, 11], [
        ['Minore armonica', 'Eolia #7'],
        ['Locria ♮6', ''],
        ['Ionica #5', 'Ionica aumentata'],
        ['Dorica #4', 'Rumena'],
        ['Frigia dominante', 'Spagnola, Misolidia b9 b13'],
        ['Lidia #2', ''],
        ['Diminuita b2 b4', 'Superlocria bb7, Ultralocria'],
      ]),
      ...modesOf('harmonicMajor', [0, 2, 4, 5, 7, 8, 11], [
        ['Maggiore armonica', 'Ionica b6'],
        ['Dorica b5', 'Locria ♮2 ♮6'],
        ['Frigia b4', 'Alterata #5'],
        ['Lidia b3', 'Minore melodica #4'],
        ['Misolidia b2', ''],
        ['Lidia aumentata #2', ''],
        ['Locria bb7', ''],
      ]),
      symmetric('Toni interi', 'Esatonale', '1 2 3 #4 #5 b7'),
      symmetric('Diminuita semitono-tono', 'Ottatonica S-T, Dominante diminuita', '1 b2 #2 3 #4 5 6 b7'),
      symmetric('Diminuita tono-semitono', 'Ottatonica T-S', '1 2 b3 4 b5 b6 bb7 7'),
      symmetric('Aumentata', 'Esatonica 1½-S', '1 #2 3 5 #5 7'),
      symmetric('Aumentata inversa', 'Esatonica S-1½', '1 b2 3 4 #5 6'),
      collection('pentatonic', 'Pentatonica minore', '', '1 b3 4 5 b7'),
      collection('pentatonic', 'Pentatonica maggiore', '', '1 2 3 5 6'),
      collection('pentatonic', 'Pentatonica minore 6', '', '1 b3 4 5 6'),
      collection('pentatonic', 'Pentatonica minore 7b5', '', '1 b3 4 b5 b7'),
      collection('pentatonic', 'Pentatonica maggiore b6', '', '1 2 3 5 b6'),
      collection('pentatonic', 'Pentatonica maggiore b2', '', '1 b2 3 5 6'),
      collection('pentatonic', 'Pentatonica esatonale', 'Pentatonica a toni interi', '1 3 #4 #5 b7'),
      collection('bluesBebop', 'Scala blues', '', '1 b3 4 b5 5 b7'),
      collection('bluesBebop', 'Bebop di dominante', '', '1 2 3 4 5 6 b7 7'),
      collection('bluesBebop', 'Bebop maggiore', '', '1 2 3 4 5 #5 6 7'),
      collection('bluesBebop', 'Bebop minore (dorica con settima maggiore)', 'Bebop dorica', '1 2 b3 4 5 6 b7 7'),
      collection('bluesBebop', 'Bebop minore (dorica con terza maggiore)', '', '1 2 b3 3 4 5 6 b7'),
      // ADR 0019: in coda, dopo le bebop, per non spostare gli indici delle estrazioni salvate.
      collection('pentatonic', 'Pentatonica dominante', '', '1 2 3 5 b7'),
    ];
  }

  /**
   * Identificatori dei link derivati da nomi precedenti, vecchio → attuale, perché i link già
   * condivisi continuino a funzionare: allineamento con Teoria (14 novembre 2026) e nomi del
   * volume Pratica (ADR 0020, 17 dicembre 2026). Ogni voce punta direttamente al nome attuale.
   */
  const LEGACY_SLUGS = {
    // 14 novembre 2026
    'locria-s2': 'locria-con-seconda-naturale',
    'locria-s6': 'locria-n6',
    'superlocria-bb7': 'diminuita-b2-b4',
    // ADR 0020
    ionica: 'maggiore',
    misolidia: 'dominante',
    eolia: 'minore-naturale',
    'lidia-s5': 'lidia-aumentata',
    'lidia-b7': 'lidia-dominante',
    'misolidia-b13': 'misolidia-b6',
    'eolia-b5': 'locria-con-seconda-naturale',
    superlocria: 'alterata',
    esatonale: 'toni-interi',
    'bebop-minore': 'bebop-minore-dorica-con-settima-maggiore',
    'bebop-minore-3': 'bebop-minore-dorica-con-terza-maggiore',
  };

  /** Sostituisce b/# nei nomi testuali (es. "Dorica b2") con ♭/♯. */
  function prettify(text) {
    return text.replace(/(^|[\s(])(bb|b|#)(?=\d)/g, (_, pre, acc) =>
      pre + (acc === 'bb' ? '♭♭' : acc === 'b' ? '♭' : '♯'));
  }

  const Theory = {
    LETTERS, LETTER_PC, FAMILIES, LEGACY_SLUGS,
    note, pitchClass, noteEquals, noteToString,
    degree, degreeSemitones, parseDegree, degreeToString,
    family, semitones, steps, formula, stepPattern,
    spell, spellingCost, rootCandidates, bestRoots, catalog, prettify,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Theory;
  else root.Theory = Theory;
})(typeof globalThis !== 'undefined' ? globalThis : this);
