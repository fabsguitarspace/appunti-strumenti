# ADR 0021 — Pratica guidata nello strumento Scale: legenda in ogni ambito, accordo di riferimento, filtro dei gradi

- Stato: Accettato (2026-12-18, dall'autore; decisioni D1–D4 del 2026-12-18); fase 1 attuata e pubblicata il 2026-12-18; fasi 2 e 3 attuate e pubblicate il 2026-12-18; Arpeggi (D4) attuato e pubblicato il 2026-12-18
- Data: 2026-12-18
- Analisi: [Appunti di Pratica, analisi 029](../../appunti-pratica/Docs/analisi/029-pratica-guidata-scale.md);
  revisione del capitolo Scale del 16 dicembre 2026, punto C2
- Collegati: [ADR 0005](ADR-0005-modello-esercizi.md) (Cosa × Come), [ADR 0006](ADR-0006-ambito-esercizi.md)
  (ambiti), [ADR 0013](ADR-0013-strumento-progressioni.md) (parti audio), [ADR 0016](ADR-0016-strumento-ritmi.md)
  (linea sopra una base), [ADR 0019](ADR-0019-percorsi-del-volume.md) (percorsi e legenda del volume)

## Contesto

Il «Come studiare» del capitolo Scale chiede di ascoltare ogni grado **contro l'accordo di
riferimento** della scheda. Lo strumento Scale suona la scala da sola e mostra la legenda del volume
(fondamentale, gradi portanti, altri gradi, note aggiunte) solo nell'ambito «Percorso del volume».
Il motore audio ha già parti con volume proprio (`comp`, `bass`, `study`, `melody`) e Ritmi suona
già una linea sopra una base.

## Decisione

1. **Dati.** `js/atlas-data.js`, generato da Pratica, aggiunge a ogni collezione del volume: la
   sigla dell'accordo di riferimento (`chord`), la distanza in semitoni della sua fondamentale da
   quella della scala (`chordRoot`, 0 tranne pentatonica maggiore ♭2 e bebop minore con terza
   maggiore), i gradi portanti (`core`) e le note aggiunte (`passing`).
2. **Legenda in ogni ambito.** Il tipo di nota (fondamentale, portante, altro, aggiunta) vale in
   tutti gli ambiti e in tutte le viste (tastiera, diagrammi, tablatura durante l'ascolto). Le 17
   scale senza scheda restano con la sola fondamentale evidenziata.
3. **Riferimento sonoro** (opzione «Riferimento», link `ref`): `chord` (predefinito, D1), `root`
   (bordone), `none`.
   - accordo: le classi dei gradi portanti in un voicing stretto più grave della zona della scala,
     senza corde a vuoto, sulla parte `study` con volume proprio, **tenuto per tutta la battuta** e
     rinnovato a ogni battuta (D2);
   - bordone: la fondamentale dell'accordo, tenuta, sulla parte `bass`;
   - scale senza scheda: solo bordone; con `ref=chord` suonano il bordone (D3).
   - Un modulo puro produce gli eventi dalla durata dell'esercizio; la linea della scala non cambia.
4. **Filtro dei gradi** (asse Cosa, link `notes`): tutte, gradi portanti, portanti + un grado di
   colore scelto. Il filtro agisce sul pool prima della generazione della linea (ADR 0006).
5. **Ciclo delle quarte** (Opzioni, link `cycle`): a ogni giro del loop la tonica sale di una
   quarta; dodici giri tornano al punto di partenza.
6. **Fasi**: 1 (punti 1–2), 2 (punto 3), 3 (punti 4–5), ciascuna pubblicabile da sola. Lo strumento
   Arpeggi riusa i punti 2–3 dopo le Scale (D4), con le note guida al posto dei gradi portanti.

## Attuazione della fase 1 (2026-12-18)

- `atlas-data.js`: campi `chord`, `chordRoot` (grado della formula), `core`, `passing` per le 29
  scale; l'accordo della scheda tiene solo la prima sigla del testo («C7(♭9), C7(♯9)» → `7(♭9)`,
  «Cm7 (anche C7 nel blues)» → `m7`); pentatonica maggiore ♭2 (`6`, `7(♯9)`) e bebop minore con
  terza maggiore (`4`, `7`) sono dichiarate in `CHORD_OVERRIDES` dell'esportazione.
- `guitar.js`: `degreeKinds(entry, semis)` ricava il tipo di ogni grado dai percorsi della scheda;
  `referenceChord(entry, noteLabels)` scrive la sigla nella tonalità scelta.
- Viste: diagrammi delle diteggiature, tastiera dell'esercizio (ogni ambito) e note della scala
  (portanti sottolineate, note aggiunte tratteggiate); nei dettagli la riga «Accordo di riferimento»;
  la nota della sezione diteggiature descrive la legenda. **Scostamento**: la tablatura resta senza
  legenda (numeri dei tasti), perché la stessa informazione è già sulla tastiera e sulle note.
- Le 17 scale senza scheda non cambiano.
- Test: `tests/atlas.test.js` (legenda uguale ai percorsi in 12 tonalità, gradi portanti e note
  aggiunte della scheda, 17 scale senza scheda, sigle in varie tonalità); in Pratica
  `test_atlas_export` (campi nuovi coerenti con i tipi delle note).

## Attuazione della fase 2 (2026-12-18)

- `js/exercises/reference.js` (puro): `voicing(pcs, below)` mette la fondamentale dell'accordo in
  basso (dal Fa 41 al Mi 52, mai una corda a vuoto) e le altre classi in salita, ciascuna la prima
  sopra la precedente; sceglie la fondamentale più alta con la voce acuta sotto la nota più grave
  della linea, altrimenti la più bassa. `bassMidi` mette il bordone tra La 33 e Sol♯ 44.
  `events(ref, lengthBeats)` dà un evento per battuta, tenuto (l'ultima può essere più corta).
- `practice.js`: opzione «Riferimento» (Accordo · Bordone · Nessuno) nell'asse Opzioni, con
  «Volume riferimento» (un solo volume per le parti `study` e `bass`); `withReference` aggiunge gli
  eventi solo all'avvio dell'esercizio, non negli ascolti rapidi di diteggiature e percorsi.
  Tablatura, tastiera e sequenza dei gradi restano quelle della linea; lo scheduler non mette gli
  eventi `visual: false` nella coda visiva. Senza scheda l'opzione offre Bordone e Nessuno.
- Lo strumento Arpeggi non mostra l'opzione (nessun `reference` dalla vista).
- Link: `ref=root` o `ref=none`; l'accordo, predefinito, non si scrive.
- **Da ascoltare**: con la linea che parte dalla 6ª corda (tasti 1–8) l'accordo non può stare
  tutto sotto la linea senza scendere sotto il Fa 41; suona nello stesso registro della prima
  ottava della linea.
- Test: `tests/reference.test.js` (voicing nelle 12 tonalità, eventi e parti, accordo di ogni
  scheda uguale alle classi dei gradi portanti, coda visiva dello scheduler, link).

## Attuazione della fase 3 (2026-12-18)

- **Filtro dei gradi**: `Pool.context(…, { degrees })` e `pitchPool` tengono solo i gradi ammessi,
  dopo l'estensione. Nel pannello, asse Cosa, «Note»: Tutte · Gradi portanti (fondamentale e
  `core`) · Portanti + un colore, con «Grado di colore» fra gli altri gradi e le note aggiunte (il
  primo, se la scelta non vale per la scala). Solo per le scale con scheda.
- **Ciclo delle quarte**: `Reference.fourths(rootPc)` dà le dodici toniche. Il guscio (`cycle` nella
  definizione dello strumento, solo Scale) offre `at(pc)` (contesto nella tonica pc, con il nome
  di `bestRoots`) e `show(pc)` (la mostra senza toccare la cronologia). `practice.js` costruisce i
  dodici esercizi con le stesse impostazioni; lo scheduler riceve `next(iter)` e suona i giri uno
  dopo l'altro anche se hanno durate diverse; al primo evento di un giro la pagina passa alla sua
  tonica e il pannello si rimonta senza fermare la riproduzione. Opzione «Ciclo delle quarte (con
  il loop)»; se l'esercizio non entra nell'ambito in una delle tonalità, un messaggio.
- Link: `notes=core|color`, `color` (grado da 1, solo con `notes=color`), `cycle=1`; i valori
  predefiniti non si scrivono.
- Test: `tests/reference.test.js` (filtro su tutte le schede, toniche del ciclo, giri dello
  scheduler con durate diverse e ritorno al primo, link). In Pratica `test_strumenti_links`
  controlla che `notes` e `color` siano usati solo su scale con scheda e su gradi di colore.
- Volume: cinque esercizi pronti per il «Come studiare» nel capitolo 11, con rimando dal capitolo 4.

## Attuazione per lo strumento Arpeggi (2026-12-18, D4)

- Legenda in ogni ambito: `arpeggi.js` passa `kinds` (da `degreeKinds` sulle voci arpeggi
  dell'atlante): fondamentale, note guida piene, quinta e nona vuote, in diagrammi, tastiera
  dell'esercizio e note dell'arpeggio.
- Riferimento: accordo = fondamentale e note guida (shell, per esempio Do–Mi–Si per Cmaj7, tutte e
  quattro le note per °7), con `G.referencePcs(kinds, semis, rootPc, chordRoot)`, che ora usa anche
  lo strumento Scale. Le quattro triadi non hanno scheda: solo bordone (D3).
- Il filtro dei gradi e il ciclo delle quarte restano solo nello strumento Scale (`notesFilter` nella
  configurazione del pannello, `cycle` nella definizione dello strumento).
- Test: `tests/reference.test.js` (legenda degli arpeggi in 12 tonalità, triadi, shell).

## Alternative scartate

- Tipo di nota derivato dalla formula per tutte le scale: sbagliato dove l'autore ha scelto
  altrimenti (alterata, frigia, bebop).
- Progressione sotto la scala: è il compito di Ritmi e Progressioni.
- Accordo derivato dalla formula per le 17 scale senza scheda: non rivisto dall'autore (D3).
- Accenti automatici dei gradi portanti sui tempi forti: rimandati, cambiano la generazione delle
  linee.

## Conseguenze

- Lo strumento Scale suona per impostazione un accordo sotto la scala: cambia l'esperienza di chi
  lo usa oggi; l'opzione si spegne e il link `ref=none` riproduce il comportamento attuale.
- `atlas-data.js` cresce di quattro campi per collezione; i link crescono di tre parametri,
  omessi quando hanno il valore predefinito.
- La diminuita semitono-tono, con due sigle nel volume, usa la prima.

## Verifica

Test Node per ogni fase (tipo di nota uguale ai percorsi del volume in 12 tonalità; eventi di
riferimento con le classi giuste, più gravi della scala, sulla parte giusta; filtro dei gradi;
ciclo di dodici giri), test Python dell'esportazione, link verificati da `test_strumenti_links`,
ascolto dell'autore su maggiore, alterata, frigia, pentatonica maggiore ♭2 e bebop minore con terza
maggiore, controllo nel browser a 1280 e 375 px.
