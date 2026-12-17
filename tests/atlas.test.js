// Percorsi del volume negli strumenti Scale e Arpeggi (ADR 0019).
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/theory.js');
globalThis.Theory = T;
const G = require('../js/guitar.js');
const C = require('../js/chords.js');
const L = require('../js/link.js');
const Pool = require('../js/exercises/pool.js');
const Presets = require('../js/exercises/presets.js');
const A = require('../js/atlas-data.js');

const scales = new Map(T.catalog().map((s) => [L.slug(s.name), s]));
const chords = new Map(C.catalog().map((q) => [q.id, q]));
const semisOf = (kind, id) => (kind === 'scale' ? T.semitones(scales.get(id)) : C.semitones(chords.get(id)));
const entries = () => [
  ...Object.entries(A.scale).map(([id, e]) => ['scale', id, e]),
  ...Object.entries(A.arpeggi).map(([id, e]) => ['arpeggi', id, e]),
];
const mod = (a, n) => ((a % n) + n) % n;

test('ogni voce dell\'atlante è nel catalogo dello strumento', () => {
  assert.equal(Object.keys(A.scale).length, 29);
  assert.equal(Object.keys(A.arpeggi).length, 15);
  for (const [kind, id] of entries()) {
    assert.ok(kind === 'scale' ? scales.has(id) : chords.has(id), `${kind} ${id}`);
  }
});

test('trasporto nelle 12 tonalità: tasti 1–22, gradi giusti, ottava più bassa, forma invariata', () => {
  for (const [kind, id, e] of entries()) {
    const semis = semisOf(kind, id);
    for (let pc = 0; pc < 12; pc++) {
      const paths = G.atlasPaths(e, semis, pc);
      assert.equal(paths.length, e.paths.length, `${id} in ${pc}`);
      paths.forEach((p, i) => {
        const src = e.paths[i];
        assert.equal(p.id, `${src.string}-${src.n}`);
        const shift = p.positions[0].fret - src.notes[0][1];
        assert.equal(mod(shift, 12), pc, `${id} ${p.id}: spostamento`);
        p.positions.forEach((q, j) => {
          const [string, fret, semitones, kindOf] = src.notes[j];
          assert.equal(q.string, 6 - string);
          assert.equal(q.fret, fret + shift, `${id} ${p.id}: stessa forma`);
          assert.ok(q.fret >= 1 && q.fret <= 22, `${id} ${p.id} in ${pc}: tasto ${q.fret}`);
          assert.equal(mod(G.TUNING[q.string] + q.fret - pc, 12), mod(semitones, 12));
          assert.equal(semis[q.degree] % 12, mod(semitones, 12));
          assert.equal(q.kind, kindOf);
        });
        // Un'ottava sotto andrebbe sulle corde a vuoto (o non esisterebbe).
        assert.ok(p.minFret - 12 < 1, `${id} ${p.id} in ${pc}: non è l'ottava più bassa`);
      });
    }
  }
});

test('ambito «octave»: solo le note del percorso, in salita dalla fondamentale', () => {
  const s = scales.get('maggiore');
  const semis = T.semitones(s);
  const atlas = G.atlasPaths(A.scale.maggiore, semis, 7);
  const ctx = Pool.context(semis, 7, G.threeNpsPatterns(s, 7), { atlas });
  const pick = Pool.allowedPositions({ kind: 'octave', path: '5-3' }, ctx);
  assert.deepEqual(pick.map((q) => [q.string, q.fret]), atlas.find((p) => p.id === '5-3').positions.map((q) => [q.string, q.fret]));
  assert.equal(Pool.atlasPath({ kind: 'octave', path: '9-9' }, ctx).id, '6-1', 'percorso sconosciuto: il primo');
  const ex = Presets.build(ctx, {
    ...Presets.DEFAULTS, presetId: 'lin-up', direction: 'up', extension: 'full', rhythmId: 'eighths',
    scope: { kind: 'octave', path: '5-3' },
  });
  const notes = ex.events.filter((e) => !e.rest);
  assert.equal(notes.length, 8);
  assert.equal(notes[0].degree, 0);
  assert.equal(notes[7].degree, 0);
  const pool = Pool.pitchPool({ kind: 'octave', path: '6-1' }, Pool.context(semis, 0, [], { atlas: G.atlasPaths(A.scale.maggiore, semis, 0) }));
  assert.equal(pool.length, 8);
});

test('arpeggi di nona: il percorso sale fino alla nona', () => {
  const q = chords.get('9');
  const atlas = G.atlasPaths(A.arpeggi['9'], C.semitones(q), 0);
  assert.equal(atlas.length, 8);
  for (const p of atlas) assert.deepEqual(p.positions.map((x) => x.degree), [0, 1, 2, 3, 4]);
});

test('link: scope=octave&path=6-2, partenza fino all\'8° grado', () => {
  const enc = L.encodeExercise({ ...Presets.DEFAULTS, scope: { kind: 'octave', path: '6-2' }, bpm: 80 });
  assert.equal(enc.scope, 'octave');
  assert.equal(enc.path, '6-2');
  const dec = L.decodeExercise({ scope: 'octave', path: '5-3', start: '8' });
  assert.deepEqual(dec.scope, { kind: 'octave', path: '5-3' });
  assert.equal(dec.startDegree, 7);
  assert.equal(L.decodeExercise({ scope: 'octave', path: '7-1' }).scope.path, undefined);
});

test('livello B: pentatonica dominante in coda, diminuita tono-semitono con ♭♭7', () => {
  const cat = T.catalog();
  const last = cat[cat.length - 1];
  assert.equal(last.name, 'Pentatonica dominante');
  assert.deepEqual(T.semitones(last), [0, 2, 4, 7, 10]);
  const dim = cat.find((s) => s.name === 'Diminuita tono-semitono');
  assert.equal(T.formula(dim), '1 2 b3 4 b5 b6 bb7 7');
  assert.deepEqual(T.semitones(dim), [0, 2, 3, 5, 6, 8, 9, 11]);
  assert.equal(T.spell(dim, T.note(0, 0)).map((n) => T.noteToString(n)).join(' '), 'C D Eb F Gb Ab Bbb B');
});

// ADR 0021, fase 1: legenda del volume in ogni ambito e accordo di riferimento.
test('legenda per grado: uguale ai percorsi del volume in 12 tonalità; null senza scheda', () => {
  for (const [id, e] of Object.entries(A.scale)) {
    const sc = scales.get(id);
    const semis = T.semitones(sc);
    // La formula esportata ha gli stessi gradi, nello stesso ordine, della scala dello strumento.
    assert.equal(e.formula.length, semis.length, id);
    const kinds = G.degreeKinds(e, semis);
    assert.equal(kinds[0], 'root', id);
    for (let pc = 0; pc < 12; pc++) {
      for (const p of G.atlasPaths(e, semis, pc)) {
        for (const q of p.positions) assert.equal(kinds[q.degree], q.kind, `${id} ${pc} ${p.id}`);
      }
    }
    // Pieni: i gradi portanti della scheda (più la fondamentale); tratteggiati: le note aggiunte.
    const core = new Set(e.core.map((d) => mod(T.degreeSemitones(T.parseDegree(d)), 12)));
    const passing = new Set(e.passing.map((d) => mod(T.degreeSemitones(T.parseDegree(d)), 12)));
    semis.forEach((s, i) => {
      if (i === 0) return;
      assert.equal(kinds[i], passing.has(mod(s, 12)) ? 'passing' : core.has(mod(s, 12)) ? 'core' : 'other', `${id} grado ${i}`);
    });
  }
  const withoutCard = T.catalog().filter((s) => !A.scale[L.slug(s.name)]);
  assert.equal(withoutCard.length, 17);
  for (const s of withoutCard) assert.equal(G.degreeKinds(A.scale[L.slug(s.name)], T.semitones(s)), null, s.name);
});

test('accordo di riferimento nella tonalità scelta', () => {
  const chordIn = (id, root) => {
    const names = T.spell(scales.get(id), root).map((n) => T.noteToString(n, true));
    return G.referenceChord(A.scale[id], names);
  };
  assert.equal(chordIn('maggiore', T.note(0, 0)), 'Cmaj7');
  assert.equal(chordIn('alterata', T.note(4, 0)), 'G7alt');
  assert.equal(chordIn('pentatonica-maggiore-b2', T.note(0, 0)), 'A7(♯9)');
  assert.equal(chordIn('pentatonica-maggiore-b2', T.note(6, -1)), 'G7(♯9)');
  assert.equal(chordIn('bebop-minore-dorica-con-terza-maggiore', T.note(0, 0)), 'F7');
  assert.equal(chordIn('frigia', T.note(2, 0)), 'Esus4(♭9)');
  for (const [id, e] of Object.entries(A.scale)) assert.ok(chordIn(id, T.note(0, 0)), id);
  assert.equal(G.referenceChord(undefined, ['C']), null);
});
