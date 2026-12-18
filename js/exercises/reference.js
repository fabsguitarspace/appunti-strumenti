/**
 * Pratica guidata dello strumento Scale (ADR 0021). Riferimento sonoro (punto 3): eventi dell'accordo di riferimento
 * o del bordone, da suonare sotto la linea della scala. La linea non cambia: questi eventi si
 * aggiungono solo al momento di suonare. Ciclo delle quarte (punto 5): le toniche dei dodici giri.
 * Modulo puro: niente DOM, caricabile da Node.
 */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined' && module.exports;

  const mod = (a, n) => ((a % n) + n) % n;
  const MODES = ['chord', 'root', 'none'];
  const BEATS_PER_BAR = 4;
  // Accordo: fondamentale dal Fa al 1° tasto della 6ª corda (41) al Mi della 5ª al 7° tasto (52),
  // mai una corda a vuoto; la voce più acuta resta sotto la nota più grave della scala, se si può.
  const CHORD_LOW = 41;
  const CHORD_HIGH_ROOT = 52;
  // Bordone: la fondamentale nel registro del basso, dal La (33) al Sol♯ (44).
  const BASS_LOW = 33;

  /**
   * Voicing stretto: la fondamentale in basso, poi le altre classi di altezza in salita, ciascuna
   * la prima sopra la precedente. La fondamentale è la più alta possibile con la voce acuta sotto
   * `below` (la nota più grave della scala), tra 41 e 52; se non si può, la più bassa da 41.
   * @param pcs  classi di altezza dell'accordo, la fondamentale per prima
   * @returns altezze MIDI in salita
   */
  function voicing(pcs, below) {
    const stack = (r) => {
      const out = [r];
      for (const pc of pcs.slice(1)) {
        let m = out[out.length - 1] + 1;
        while (mod(m, 12) !== mod(pc, 12)) m++;
        out.push(m);
      }
      return out;
    };
    let r = CHORD_LOW + mod(pcs[0] - CHORD_LOW, 12);
    let best = stack(r);
    for (r += 12; r <= CHORD_HIGH_ROOT; r += 12) {
      const v = stack(r);
      if (below == null || v[v.length - 1] < below) best = v;
    }
    return best;
  }

  /** Altezza del bordone: la fondamentale tra 33 e 44. */
  const bassMidi = (pc) => BASS_LOW + mod(pc - BASS_LOW, 12);

  /**
   * Eventi del riferimento, una battuta ciascuno (D2: tenuto per la battuta), dal battito 0 fino
   * alla fine dell'esercizio. Senza accordo (scale senza scheda, D3) `chord` suona il bordone.
   * @param ref   { mode: 'chord'|'root'|'none', chord: { pcs } | null, rootPc, below }
   *              `rootPc` è la fondamentale dell'accordo (o la tonica senza scheda); `below` la
   *              nota MIDI più grave della linea.
   * @param lengthBeats  durata dell'esercizio in battiti
   * @returns eventi { beat, dur, notes: [{ string, midi }], part, visual: false }
   */
  function events(ref, lengthBeats) {
    if (!ref || !lengthBeats || lengthBeats <= 0) return [];
    const mode = MODES.includes(ref.mode) ? ref.mode : 'chord';
    if (mode === 'none') return [];
    const withChord = mode === 'chord' && ref.chord && ref.chord.pcs && ref.chord.pcs.length;
    // Ogni voce su una corda propria: lo smorzamento per corda non chiude le altre voci.
    const notes = withChord
      ? voicing(ref.chord.pcs, ref.below).map((midi, k) => ({ string: k, midi }))
      : [{ string: 0, midi: bassMidi(ref.rootPc) }];
    const part = withChord ? 'study' : 'bass';
    const out = [];
    for (let beat = 0; beat < lengthBeats; beat += BEATS_PER_BAR) {
      out.push({ beat, dur: Math.min(BEATS_PER_BAR, lengthBeats - beat), notes, part, visual: false, ref: true });
    }
    return out;
  }

  /**
   * Ciclo delle quarte (ADR 0021, punto 5): le dodici toniche dalla tonica data, ciascuna una
   * quarta sopra la precedente; dopo dodici giri si torna al punto di partenza.
   */
  function fourths(rootPc) {
    return Array.from({ length: 12 }, (_, k) => mod(rootPc + 5 * k, 12));
  }

  const Reference = { MODES, voicing, bassMidi, events, fourths };

  if (isNode) module.exports = Reference;
  else root.Reference = Reference;
})(globalThis);
