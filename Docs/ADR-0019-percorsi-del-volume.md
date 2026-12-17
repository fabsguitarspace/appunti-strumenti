# ADR 0019 — Percorsi del volume negli strumenti Scale e Arpeggi

- Stato: Accettato (2026-12-16; attuazione approvata dall'autore il 2026-12-16)
- Data: 2026-12-16
- Analisi: [Appunti di Pratica, analisi 028](../../appunti-pratica/Docs/analisi/028-atlante-arpeggi-percorsi-condivisi.md); revisione del capitolo Scale del 16 dicembre 2026 (livello B)
- Collegati: [ADR 0001](ADR-0001-app-statica-senza-server.md) e [ADR 0002](ADR-0002-script-classici-namespace-globali.md)
  (vincoli sui dati), [ADR 0006](ADR-0006-ambito-esercizi.md) (ambiti), [ADR 0011](ADR-0011-strumento-arpeggi.md)
  (guscio comune), [ADR 0014](ADR-0014-scale-derivate.md) (catalogo di 45 scale); in Pratica
  [ADR 0007](../../appunti-pratica/Docs/adr/0007-atlante-scale-svg.md) e
  [ADR 0008](../../appunti-pratica/Docs/adr/0008-atlante-arpeggi-generatore-comune.md)

## Contesto

I capitoli Scale e Arpeggi di Pratica presentano griglie di percorsi di un'ottava in Do: 13 per
scala (9 per le pentatoniche), 8 per arpeggio. I percorsi sono scelti da un generatore Python.
Le griglie distinguono la fondamentale, i gradi portanti o le note guida, gli altri gradi e le
note aggiunte di blues e bebop. Gli strumenti invece mostrano diteggiature proprie (3NPS e in
posizione): chi ha studiato un percorso nel libro non lo ritrova, né in Do né in altre tonalità.
Il manico distingue solo la fondamentale.

La revisione del capitolo Scale ha segnalato anche:
- la pentatonica dominante (1 2 3 5 ♭7) manca nel catalogo;
- la diminuita tono-semitono è scritta con 6 invece di ♭♭7;
- lo strumento Scale non permette di scegliere la nota di partenza, che serve per la fase delle discese bebop.

## Decisione

1. **Dati dal volume, non un secondo algoritmo.** `js/atlas-data.js` è generato da
   `appunti-pratica/scripts/export_atlas_data.py`; non si modifica a mano. È uno script classico che
   definisce `AtlasData`, con `module.exports` per Node: niente `fetch` né moduli, così funziona da
   `file://`. Contiene, per ogni collezione dell'atlante (chiave = slug del link dello strumento),
   i percorsi in Do: corda (1 = Mi acuto), tasto, semitoni dalla tonica e tipo (`root`, `core`,
   `other`, `passing`). Pratica verifica con `tests/test_atlas_export.py` che il file sia aggiornato e
   coerente con i cataloghi.
2. **Trasporto.** `Guitar.atlasPaths(entry, semis, rootPc)` sposta ogni percorso di k semitoni,
   con k ≡ tonica − Do (mod 12). Sceglie l'ottava più bassa che evita le corde a vuoto (tasto ≥ 1)
   e resta entro il 22° tasto: è la stessa regola delle griglie (D9 dell'ADR 0008 di Pratica).
   Uno spostamento unico per tutti i percorsi di una corda è stato scartato. In Sol, per esempio,
   un solo percorso che scende sotto la fondamentale porterebbe tutti quelli della sesta corda al
   15° tasto. Il risultato ha la forma delle altre diteggiature (`positions`, `minFret`,
   `maxFret`), più l'id del percorso, la corda di partenza, il numero e il tipo di ogni nota.
3. **Sezione «Percorsi del volume».** Nella pagina di Scale e Arpeggi, quando la collezione è
   nell'atlante, una sezione con le stesse griglie del libro («Corda 6 · 2») e l'ascolto rapido.
   I pallini seguono la legenda del volume: fondamentale, portanti piene, altri gradi vuoti, note
   aggiunte tratteggiate.
   Le griglie del volume non hanno numeri di tasto (D9): la fondamentale definisce la posizione.
   Nello strumento, invece, i diagrammi sono in una tonalità precisa e tengono i numeri dei tasti,
   come le altre diteggiature.
4. **Ambito «Percorso del volume»** (`scope.kind = 'octave'`) nel pannello Esercizi: l'esercizio
   usa le sole note del percorso scelto. Deep link: `scope=octave&path=6-2` (corda e numero, come
   nelle didascalie del volume).
5. **Livello B della revisione.**
   - Pentatonica dominante aggiunta **in coda** al catalogo (46 scale), perché le estrazioni salvate usano l'indice.
   - Diminuita tono-semitono scritta con ♭♭7: è solo una scrittura diversa, le altezze non cambiano.
   - «Partenza da» anche nello strumento Scale: il parametro `start` arriva fino a 8.

## Alternative

- **Riscrivere in JavaScript la scelta dei percorsi:** due algoritmi da tenere allineati. Scartata.
- **Sostituire le diteggiature 3NPS e in posizione con i percorsi:** il volume non dà più forme
  complete, e i link `pattern=N` si romperebbero. Scartata.
- **Generare i percorsi in tutte le dodici tonalità:** dati dodici volte più grandi per uno
  spostamento aritmetico. Scartata.

## Conseguenze

- Il generatore di Pratica scrive in questo repository (cartella accanto). Dopo ogni modifica alle
  griglie del volume va rieseguito l'export, e il test di Pratica fallisce finché non lo si fa.
- Nuovo script `js/atlas-data.js` in `scale.html` e `arpeggi.html`, prima di `guitar.js`.
- `pool.js`, `practice.js`, `fretboard.js`, `app.js`, `link.js`, `scale.js`, `arpeggi.js`, CSS
  e test aggiornati; `Docs/deep-link.md` documenta `scope=octave` e `path`.
- Il catalogo ha 46 scale: aggiornati i conteggi nella documentazione e nel capitolo 11 di Pratica.

## Verifica

- Test Node:
  - trasporto nelle dodici tonalità: tasti fra 1 e 22, classi d'altezza corrette, ottava più bassa senza corde a vuoto, forma uguale a quella in Do;
  - ambito `octave` in `Pool`;
  - lettura e scrittura del link;
  - catalogo di 46 scale;
  - grafia della diminuita con ♭♭7.
- In Pratica: `test_atlas_export`, e `test_strumenti_links` per i nuovi parametri e gli esercizi pronti.
- Prova nel browser da `file://` di Scale e Arpeggi: sezione, ascolto rapido, esercizio sul percorso, link.
