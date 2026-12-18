/**
 * Strumento Scale: definizione per il guscio comune (js/app.js, ADR 0011).
 * Chiavi di salvataggio storiche, mantenute per non perdere le impostazioni salvate.
 * Pentatoniche e scala blues usano diteggiature in posizione, le altre 3NPS (ADR 0014).
 */
(function () {
  'use strict';

  const { Theory: T, Guitar: G, Link, Presets, App } = window;
  const atlas = (window.AtlasData && window.AtlasData.scale) || {};
  const scales = T.catalog();

  /** Diteggiature in posizione per le collezioni di cinque o sei note di pentatoniche e blues. */
  const positional = (scale) =>
    scale.family === 'pentatonic' || (scale.family === 'bluesBebop' && scale.degrees.length < 7);

  function eyebrow(scale) {
    if (scale.mode) return `Modo ${scale.mode} della ${T.family(scale.family).parent}`;
    if (scale.family === 'pentatonic') return 'Pentatonica';
    if (scale.family === 'bluesBebop') return scale.degrees.length < 7 ? 'Scala blues' : 'Scala bebop';
    return 'Scala simmetrica';
  }

  function hint(scale) {
    if (scale.family === 'pentatonic' || scale.family === 'bluesBebop') {
      return 'Gli intervalli sono salti nella collezione: «Terze» = salto (una nota sì e una no), ' +
        '«Quarte» = salto doppio. L\'intervallo effettivo cambia da nota a nota.';
    }
    if (scale.degrees.length !== 7) return 'Scala simmetrica: gli intervalli sono salti di gradi della scala (terza = 2 gradi).';
    return null;
  }

  App.start({
    storageKey: 'interval-master:v1',
    itemKey: 'scale',
    linkKey: 'scale',
    families: T.FAMILIES,
    legacyFamilies: ['major', 'melodic', 'harmonicMinor', 'harmonicMajor', 'symmetric'],
    items: scales,
    slugs: scales.map((sc) => Link.slug(sc.name)),
    slugAliases: T.LEGACY_SLUGS,
    bestRoots: (scale, pc) => T.bestRoots(scale, pc),
    title: (scale, root) => `${T.noteToString(root, true)} ${T.prettify(scale.name)}`,
    poolLabel: 'Scale nel pool',
    // Ciclo delle quarte nell'esercizio (ADR 0021).
    cycle: true,
    practice: { storageKey: 'gsp:practice:v1', catalog: Presets, patternScope: 'Diteggiatura 3NPS', start: true, notesFilter: true },
    view(scale, root) {
      const notes = T.spell(scale, root);
      const entry = atlas[Link.slug(scale.name)];
      const noteLabels = notes.map((n) => T.noteToString(n, true));
      const degreeLabels = scale.degrees.map((d) => T.degreeToString(d, true));
      const inPosition = positional(scale);
      const intervalHint = hint(scale);
      // Legenda e accordo di riferimento della scheda del volume (ADR 0021); null per le altre scale.
      const kinds = G.degreeKinds(entry, T.semitones(scale));
      const chord = G.referenceChord(entry, noteLabels);
      const semis = T.semitones(scale);
      const rootPc = T.pitchClass(root);
      // Riferimento sonoro (ADR 0021): classi di altezza dei gradi portanti dalla fondamentale
      // dell'accordo; senza scheda solo la tonica, per il bordone.
      // La fondamentale della scala è piena nella legenda ma non sempre è nell'accordo (pentatonica
      // maggiore ♭2 su A7): conta solo se è un grado portante della scheda.
      const chordRoot = entry ? semis[entry.formula.indexOf(entry.chordRoot)] : 0;
      const coreKinds = kinds && kinds.map((k, i) => (entry.core.includes(entry.formula[i]) ? 'core' : 'other'));
      const reference = {
        name: chord,
        what: 'i gradi portanti della scheda del volume',
        rootPc: (rootPc + chordRoot) % 12,
        chord: entry ? { pcs: G.referencePcs(coreKinds, semis, rootPc, chordRoot) } : null,
      };
      const legend = kinds
        ? `fondamentale in rosso, gradi portanti di ${chord} pieni, altri gradi vuoti${kinds.includes('passing') ? ', note aggiunte tratteggiate' : ''}.`
        : 'tonica in rosso.';
      return {
        eyebrow: eyebrow(scale),
        sub: scale.aka && 'detta anche: ' + T.prettify(scale.aka),
        quizHint: 'Prova a ricostruire note e formula, poi controlla.',
        notesLabel: 'Note della scala',
        noteLabels, degreeLabels,
        details: [['Formula', T.formula(scale, true)], ['Struttura', T.stepPattern(scale)], ['Note', notes.length],
          ...(chord ? [['Accordo di riferimento', chord]] : [])],
        kinds,
        reference,
        semis: T.semitones(scale),
        patterns: inPosition
          ? G.positionPatterns(T.semitones(scale), T.pitchClass(root))
          : G.threeNpsPatterns(scale, T.pitchClass(root)),
        atlas: G.atlasPaths(entry, T.semitones(scale), T.pitchClass(root)),
        atlasNote: 'Gli stessi percorsi di un\'ottava delle griglie di Appunti di Pratica, trasportati: fondamentale in rosso, gradi portanti pieni, altri gradi vuoti, note aggiunte tratteggiate. Ogni percorso sta nell\'ottava più bassa senza corde a vuoto.',
        patternScope: inPosition ? 'Diteggiatura in posizione' : 'Diteggiatura 3NPS',
        patternMeta: (pat) => `dal grado ${degreeLabels[pat.startDegree]} (${noteLabels[pat.startDegree]}) · tasti ${pat.minFret}–${pat.maxFret}`,
        sectionTitle: inPosition ? 'Diteggiature in posizione' : 'Diteggiature 3 note per corda',
        sectionNote: inPosition
          ? 'Accordatura standard (EADGBE). Una diteggiatura entro cinque tasti per ogni nota di partenza sulla 6ª corda; ' + legend
          : 'Accordatura standard (EADGBE). Una diteggiatura per ogni grado di partenza sulla 6ª corda; ' + legend,
        plainTitle: `${T.noteToString(root)} ${scale.name}`,
        hint: (category) => intervalHint && category !== 'linear' && category !== 'rhythmic' ? intervalHint : null,
      };
    },
  });
})();
