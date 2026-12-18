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
