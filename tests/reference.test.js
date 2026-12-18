// Riferimento sonoro dello strumento Scale (ADR 0021, fase 2).
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/theory.js');
globalThis.Theory = T;
const G = require('../js/guitar.js');
const L = require('../js/link.js');
const R = require('../js/exercises/reference.js');
const Scheduler = require('../js/audio/scheduler.js');
const Presets = require('../js/exercises/presets.js');
const A = require('../js/atlas-data.js');

const mod = (a, n) => ((a % n) + n) % n;

test('voicing stretto: fondamentale in basso, voci in salita, nessuna corda a vuoto', () => {
  // Cmaj7 sotto una scala che parte dal Do del 8° tasto (48): Do 36 non si può (sotto il Fa 41),
  // dunque la fondamentale più bassa da 41, cioè Do 48.
  assert.deepEqual(R.voicing([0, 4, 7, 11], 60), [48, 52, 55, 59]);
  assert.deepEqual(R.voicing([0, 4, 7, 11], 50), [48, 52, 55, 59]); // non entra sotto: la più bassa
  assert.deepEqual(R.voicing([9, 1, 4, 7], 70), [45, 49, 52, 55]); // A7 da La 45
  for (let pc = 0; pc < 12; pc++) {
    const v = R.voicing([pc, pc + 3, pc + 7, pc + 10], null);
    assert.ok(v[0] >= 41 && v[0] <= 52, String(v));
    assert.equal(mod(v[0], 12), pc);
    for (let i = 1; i < v.length; i++) assert.ok(v[i] > v[i - 1] && v[i] - v[i - 1] < 12);
  }
  for (let pc = 0; pc < 12; pc++) { const b = R.bassMidi(pc); assert.ok(b >= 33 && b <= 44 && mod(b, 12) === pc); }
});

test('eventi: una battuta ciascuno, tenuti, accordo su «study», bordone su «bass»', () => {
  const chord = { pcs: [0, 4, 7, 11] };
  const ev = R.events({ mode: 'chord', chord, rootPc: 0, below: 60 }, 10);
  assert.deepEqual(ev.map((e) => [e.beat, e.dur]), [[0, 4], [4, 4], [8, 2]]);
  assert.ok(ev.every((e) => e.part === 'study' && e.visual === false && e.notes.length === 4));
  assert.deepEqual(ev[0].notes.map((n) => n.string), [0, 1, 2, 3]);
  const bass = R.events({ mode: 'root', chord, rootPc: 9, below: 60 }, 8);
  assert.deepEqual(bass.map((e) => [e.part, e.notes.map((n) => n.midi)]), [['bass', [33]], ['bass', [33]]]);
  // Senza scheda (D3): «chord» suona il bordone.
  assert.equal(R.events({ mode: 'chord', chord: null, rootPc: 2, below: 60 }, 4)[0].notes[0].midi, 38);
  assert.deepEqual(R.events({ mode: 'none', chord, rootPc: 0 }, 8), []);
  assert.deepEqual(R.events(null, 8), []);
});

test('accordo di ogni scheda: le classi dei gradi portanti, dalla fondamentale dell\'accordo', () => {
  const scales = new Map(T.catalog().map((s) => [L.slug(s.name), s]));
  for (const [id, e] of Object.entries(A.scale)) {
    const semis = T.semitones(scales.get(id));
    const at = (d) => semis[e.formula.indexOf(d)];
    const pcs = e.core.map(at);
    const ev = R.events({ mode: 'chord', chord: { pcs: [at(e.chordRoot), ...pcs.filter((s) => s !== at(e.chordRoot))] }, rootPc: at(e.chordRoot), below: 64 }, 4);
    const got = new Set(ev[0].notes.map((n) => mod(n.midi, 12)));
    assert.deepEqual([...got].sort((a, b) => a - b), [...new Set(pcs.map((s) => mod(s, 12)))].sort((a, b) => a - b), id);
    assert.equal(mod(ev[0].notes[0].midi, 12), mod(at(e.chordRoot), 12), id);
  }
});

test('scheduler: il riferimento suona ma non entra nella coda visiva', () => {
  let t = 0;
  const notes = [];
  const s = Scheduler.create({
    now: () => t, setTimer: () => 0, clearTimer: () => {}, startDelay: 0, lookahead: 10,
    onNote: (e) => notes.push(e.part || 'line'),
  });
  const line = { beat: 0, dur: 1, string: 0, fret: 3, midi: 43 };
  const ref = R.events({ mode: 'chord', chord: { pcs: [0, 4, 7] }, rootPc: 0 }, 4);
  s.start([line, ...ref], { bpm: 60, countIn: false, metronome: false, lengthBeats: 4 });
  t = 0.5;
  assert.deepEqual(notes.sort(), ['line', 'study']);
  assert.equal(s.drainVisual(0.5).ev, line);
  s.stop();
});

test('link: ref omesso per l\'accordo, root e none andata e ritorno', () => {
  const base = { ...Presets.DEFAULTS, bpm: 80, scope: { ...Presets.DEFAULTS.scope } };
  assert.equal(L.encodeExercise({ ...base, ref: 'chord' }).ref, undefined);
  for (const ref of ['root', 'none']) {
    const back = L.decodeExercise(L.parse(L.build(L.encodeExercise({ ...base, ref }))).params);
    assert.equal(back.ref, ref);
  }
  assert.equal(L.decodeExercise({ ref: 'boh' }).ref, undefined);
});

test('accordo di riferimento: sigla dello strumento uguale alla fondamentale dei suoni', () => {
  const sc = T.catalog().find((s) => L.slug(s.name) === 'pentatonica-maggiore-b2');
  const names = T.spell(sc, T.note(0, 0)).map((n) => T.noteToString(n, true));
  assert.equal(G.referenceChord(A.scale['pentatonica-maggiore-b2'], names), 'A7(♯9)');
});

// ADR 0021, fase 3: filtro dei gradi e ciclo delle quarte.
const Pool = require('../js/exercises/pool.js');

test('filtro dei gradi: con «gradi portanti» la linea usa solo fondamentale e portanti', () => {
  const scales = new Map(T.catalog().map((s) => [L.slug(s.name), s]));
  for (const [id, e] of Object.entries(A.scale)) {
    const sc = scales.get(id);
    const semis = T.semitones(sc);
    const kinds = G.degreeKinds(e, semis);
    const core = kinds.map((k, i) => (k === 'root' || k === 'core' ? i : -1)).filter((i) => i >= 0);
    for (const pc of [0, 7]) {
      const ctx = Pool.context(semis, pc, G.threeNpsPatterns(sc, pc), { degrees: core });
      const ex = Presets.build(ctx, { presetId: 'lin-updown', scope: { kind: 'position', fret: 5 }, extension: 'full' });
      assert.ok(ex.events.length, id);
      const used = new Set(ex.pool.map((q) => q.degree));
      assert.deepEqual([...used].sort((a, b) => a - b), core, `${id} ${pc}`);
      // Con un grado di colore: i portanti più quel grado.
      const color = kinds.findIndex((k) => k === 'other' || k === 'passing');
      if (color > 0) {
        const c2 = Pool.context(semis, pc, [], { degrees: [...core, color] });
        const pool = Pool.pitchPool({ kind: 'neck', fretFrom: 1, fretTo: 12 }, c2);
        assert.deepEqual([...new Set(pool.map((q) => q.degree))].sort((a, b) => a - b), [...core, color].sort((a, b) => a - b), id);
      }
    }
  }
  // Senza filtro il pool non cambia.
  const maj = T.catalog()[0];
  const all = Pool.pitchPool({ kind: 'neck', fretFrom: 1, fretTo: 12 }, Pool.context(T.semitones(maj), 0, []));
  assert.equal(new Set(all.map((q) => q.degree)).size, 7);
});

test('ciclo delle quarte: dodici toniche diverse, una quarta l\'una dall\'altra, poi di nuovo la prima', () => {
  for (let pc = 0; pc < 12; pc++) {
    const f = R.fourths(pc);
    assert.equal(f.length, 12);
    assert.equal(new Set(f).size, 12);
    assert.equal(f[0], pc);
    for (let k = 1; k <= 12; k++) assert.equal(f[k % 12], mod(f[k - 1] + 5, 12));
  }
  assert.deepEqual(R.fourths(0).slice(0, 4), [0, 5, 10, 3]); // Do, Fa, Si♭, Mi♭
});

test('scheduler: giri diversi con next(iter), senza pause, e ritorno al primo dopo dodici', () => {
  let t = 0;
  const heard = [];
  const s = Scheduler.create({
    now: () => t, setTimer: () => 0, clearTimer: () => {}, startDelay: 0, lookahead: 200,
    onNote: (e, when) => heard.push([e.cycle, +when.toFixed(3)]),
  });
  const keys = R.fourths(0).map((pc, k) => ({
    events: [{ beat: 0, dur: 1, string: 0, fret: 1, midi: 41 + pc, cycle: k }, { beat: 1, dur: 1, string: 0, fret: 2, midi: 42 + pc, cycle: k }],
    lengthBeats: k % 2 ? 2 : 4, // durate diverse per giro
  }));
  s.start(keys[0].events, { bpm: 60, countIn: false, metronome: false, loop: true, lengthBeats: 4, next: (it) => keys[it % 12] });
  t = 1;
  s.stop();
  const starts = heard.filter((_, i) => i % 2 === 0);
  assert.deepEqual(starts.slice(0, 13).map((h) => h[0]), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0]);
  // Inizio di ogni giro = somma delle durate dei giri precedenti (4, 2, 4, 2 …).
  assert.deepEqual(starts.slice(0, 4).map((h) => h[1]), [0, 4, 6, 10]);
});

test('link: filtro dei gradi e ciclo delle quarte, andata e ritorno', () => {
  const base = { ...Presets.DEFAULTS, bpm: 80, scope: { ...Presets.DEFAULTS.scope } };
  const enc = L.encodeExercise({ ...base, notes: 'color', color: 3, cycle: true });
  assert.deepEqual([enc.notes, enc.color, enc.cycle], ['color', 4, 1]);
  const back = L.decodeExercise(L.parse(L.build(enc)).params);
  assert.deepEqual([back.notes, back.color, back.cycle], ['color', 3, true]);
  const plain = L.encodeExercise({ ...base, notes: 'all', cycle: false });
  assert.deepEqual([plain.notes, plain.color, plain.cycle], [undefined, undefined, undefined]);
  assert.equal(L.encodeExercise({ ...base, notes: 'core', color: 3 }).color, undefined);
});

// ADR 0021, D4: lo strumento Arpeggi riusa legenda e riferimento, con le note guida.
const C = require('../js/chords.js');

test('Arpeggi: legenda per grado uguale ai percorsi in 12 tonalità; triadi senza scheda', () => {
  for (const q of C.catalog()) {
    const e = A.arpeggi[q.id];
    const semis = C.semitones(q);
    const kinds = G.degreeKinds(e, semis);
    if (!e) { assert.equal(kinds, null, q.id); continue; }
    for (let pc = 0; pc < 12; pc++) {
      for (const p of G.atlasPaths(e, semis, pc)) {
        for (const x of p.positions) assert.equal(kinds[x.degree], x.kind, `${q.id} ${pc}`);
      }
    }
  }
  assert.equal(C.catalog().filter((q) => !A.arpeggi[q.id]).length, 4);
});

test('Arpeggi: accordo di riferimento = fondamentale e note guida (shell)', () => {
  const pcsOf = (id, rootPc = 0) => {
    const q = C.catalog().find((x) => x.id === id);
    const semis = C.semitones(q);
    return G.referencePcs(G.degreeKinds(A.arpeggi[id], semis), semis, rootPc);
  };
  assert.deepEqual(pcsOf('maj7'), [0, 4, 11]);
  assert.deepEqual(pcsOf('m7', 2), [2, 5, 0]); // Dm7: Re, Fa, Do
  assert.deepEqual(pcsOf('9'), [0, 4, 10]); // la nona non è una nota guida
  assert.deepEqual(pcsOf('6'), [0, 4, 9]);
  assert.deepEqual(pcsOf('dim7'), [0, 3, 6, 9]);
  // Scale: la pentatonica maggiore ♭2 in Do suona A7 (La, Do♯, Mi, Sol), non il Do.
  const sc = T.catalog().find((s) => L.slug(s.name) === 'pentatonica-maggiore-b2');
  const e = A.scale['pentatonica-maggiore-b2'];
  const semis = T.semitones(sc);
  const coreKinds = semis.map((_, i) => (e.core.includes(e.formula[i]) ? 'core' : 'other'));
  assert.deepEqual(G.referencePcs(coreKinds, semis, 0, 9), [9, 1, 4, 7]);
});
