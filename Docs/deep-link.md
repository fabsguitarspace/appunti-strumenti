# Deep link degli strumenti

Interfaccia pubblica ([ADR 0010](ADR-0010-suite-di-strumenti.md), punto 5): il volume
Appunti di Pratica e chiunque condivida un esercizio usano questi indirizzi. Le versioni
pubblicate del volume restano online mentre gli strumenti cambiano, quindi lo schema **si estende
senza rompere**: nessun parametro si rinomina o cambia significato; `v` aumenta solo per modifiche
incompatibili, con conversione dei link precedenti. Codice: `js/link.js`, test: `tests/link.test.js`.

## Forma

```
https://fabsguitarspace.github.io/appunti-strumenti/<pagina>#v=1&chiave=valore&…
```

Il frammento (dopo `#`) funziona anche aprendo i file da `file://` e non arriva al server.
Parametri sconosciuti o non validi si ignorano. Dopo l'apertura lo strumento applica il link e
toglie il frammento dall'indirizzo, così ricaricare non annulla le modifiche successive. Il
pulsante **Copia link dell'esercizio** nel pannello Esercizi produce il link dello stato attuale.

## Parametri comuni

| Chiave | Valori | Effetto |
|---|---|---|
| `v` | `1` | versione dello schema |
| `theme` | `dark`, `light`, `auto` | tema per la scheda corrente (vale anche passando ad altre pagine); `auto` torna al tema di sistema. Il volume lo aggiunge ai suoi link |

## Strumento Scale (`scale.html`)

| Chiave | Valori | Note |
|---|---|---|
| `scale` | identificatore della scala, es. `dorica`, `misolidia`, `minore-melodica`, `lidia-b7`, `eolia-b5`, `superlocria`, `frigia-dominante`, `esatonale`, `diminuita-semitono-tono` | nome del catalogo in minuscolo, spazi → `-`, `#` → `s`; elenco completo sotto |
| `root` | `C`, `F#`, `Bb`, `Ebb`, `Fx` | tonica con ortografia; serve insieme a `scale` |
| `preset` | id dell'esercizio, es. `lin-updown` | catalogo in [esercizi.md](esercizi.md) / `js/exercises/presets.js`; porta con sé i propri valori predefiniti |
| `dir` | `up`, `down`, `updown`, `downup` | direzione |
| `ext` | `1`, `2`, `3`, `full` | estensione in ottave |
| `rhythm` | id del ritmo, es. `eighths`, `swing`, `triplets`, `sixteenths` | `Presets.RHYTHMS` |
| `accent` | `group`, `beat`, `2`, `3`, `4` | accento |
| `shift` | `0`–`3` | spostamento dell'accento |
| `pickup` | `0`–`3` | note in levare |
| `scope` | `neck`, `strings`, `pattern`, `position`, `chain`, `octave` | ambito (Dove); `octave` = percorso di un'ottava del volume (ADR 0019) |
| `from`, `to` | `0`–`24` | tasti, per `neck` e `strings` |
| `strings` | cifre da `1` (Mi cantino) a `6` (Mi grave), es. `65`, `321` | per `strings` |
| `open` | `0` | esclude le corde a vuoto (`neck`, `strings`) |
| `pattern` | `1`–`n` | diteggiatura dello strumento per quella scala, per `pattern`: 3NPS, oppure in posizione per pentatoniche e scala blues (ADR 0014) |
| `fret` | `0`–`20` | tasto di partenza, per `position` |
| `path` | `6-1`–`2-1`: corda di partenza (`6`–`2`) e numero (`1`–`3`) | percorso del volume, per `octave`, come nelle didascalie delle griglie («Corda 6 · 2»); assente o sconosciuto = il primo |
| `profile` | `balanced`, `horizontal`, `vertical` | distribuzione (`neck`, `strings`, `position`) |
| `notes` | `core`, `color` | solo Scale (ADR 0021): la linea usa i gradi portanti della scheda, o i portanti più un colore; assente = tutte le note |
| `color` | `2`–`8` | con `notes=color`: il grado di colore (posizione nella formula, 2 = seconda); non valido o portante = il primo grado di colore |
| `cycle` | `1` | solo Scale (ADR 0021): ciclo delle quarte, con il loop |
| `ref` | `root`, `none` | Scale e Arpeggi (ADR 0021): riferimento sonoro, bordone o nessuno; assente = accordo di riferimento (`chord`: gradi portanti per le scale, fondamentale e note guida per gli arpeggi), o bordone senza scheda del volume |
| `bpm` | `30`–`300` | tempo |

`start` (`1`–`8`, nota di partenza nell'ordine della formula) è comune agli strumenti a note singole; nello strumento Scale vale dal 16 dicembre 2026 (ADR 0019), per esempio per le discese bebop. Non vale con `ext=full`, `scope=chain` e `scope=octave`.

Esempio di percorso del volume (arpeggio di Sol7, secondo percorso dalla quinta corda):

```text
arpeggi.html#v=1&chord=7&root=G&preset=lin-updown&scope=octave&path=5-2&bpm=80
```

Senza `scale` e `root` validi resta la scala corrente e si applicano solo le impostazioni
dell'esercizio.

Esempio: Re dorico, ottavi swing sulle corde 5 e 4 fino al 12° tasto, 120 BPM, tema scuro:

```
scale.html#v=1&scale=dorica&root=D&preset=lin-updown&rhythm=swing&scope=strings&strings=54&from=0&to=12&bpm=120&theme=dark
```

## Strumento Arpeggi (`arpeggi.html`)

Stessi parametri dell'esercizio dello strumento Scale (`preset`, `dir`, `ext`, `rhythm`, `accent`,
`shift`, `pickup`, `scope`, `from`, `to`, `strings`, `open`, `pattern`, `fret`, `profile`, `bpm`)
con il catalogo degli arpeggi ([esercizi.md](esercizi.md#strumento-arpeggi)), più:

| Chiave | Valori | Note |
|---|---|---|
| `chord` | identificatore della qualità, elenco sotto | serve insieme a `root` |
| `root` | `C`, `F#`, `Bb` … | fondamentale |
| `start` | `1`–`5` | nota di partenza nell'ordine della formula: `1` fondamentale, `2` terza (primo rivolto) …; con `ext` in ottave, non con `ext=full` né `scope=chain` |
| `pattern` | `1`–`n` | diteggiatura in posizione (una per nota dell'arpeggio) |

Identificatori delle qualità (`js/chords.js`, fissati da `tests/arpeggi.test.js`):
`maj` `m` `dim` `aug` · `6` `7` `maj7` `m6` `m7` `mmaj7` `m7b5` `7s5` `dim7` ·
`69` `9` `maj9` `m69` `m9` `mmaj9`

Esempio: B♭7, rivolti in sequenza dalla terza, diteggiatura 1, 90 BPM:

```
arpeggi.html#v=1&chord=7&root=Bb&preset=grp-4&start=2&ext=1&scope=pattern&pattern=1&bpm=90
```

## Strumento Accordi (`accordi.html`)

| Chiave | Valori | Note |
|---|---|---|
| `chord`, `root` | come negli Arpeggi | accordo e fondamentale; vanno insieme |
| `ex` | `inv`, `cycle`, `ii-v-i` | rivolti sullo stesso gruppo di corde, ciclo delle quarte, II–V–I verso l'accordo |
| `dir` | `up`, `down`, `updown` | solo con `ex=inv` |
| `fam` | `shell`, `triad`, `spread`, `drop2`, `drop3`, `drop24`, `rootless`, `ust`, `quartal`, `cluster`, `trio` | famiglia di voicing (ADR 0015: `spread` = triadi late, `drop24` = drop 2 e 4, `rootless` = senza fondamentale, `ust` = strutture superiori, `quartal` = per quarte); se l'accordo non la prevede si usa la prima disponibile; nel ciclo e nel II–V–I gli accordi senza voicing di colore ripiegano su senza fondamentale e drop 2 |
| `set` | `all` oppure corde da chitarrista, es. `4321`, `5432`, `6543`, `6532`, `5421`, `54321`, `643`, `532`, `421`, `321` | insieme di corde della famiglia (da tre a cinque corde) |
| `alt` | `1` | tensioni alterate nelle strutture superiori dei dominanti (omesso = solo naturali) |
| `from`, `to` | `1`–`20` | zona di tasti |
| `rhythm` | `whole`, `half`, `quarters`, `two-four`, `charleston`, `arp` | ritmo d'accompagnamento |
| `bars` | `1`, `2` | battute per accordo (omesso = 1) |
| `attack` | `strum`, `block` | pennata o simultaneo (omesso = pennata) |
| `bpm` | `30`–`300` | tempo |

Codice: `Link.encodeChordExercise`/`decodeChordExercise`; id fissati da `tests/accordi.test.js`.

Esempio: II–V–I in Do con gli shell, minime, tasti 1–10:

```
accordi.html#v=1&chord=maj7&root=C&ex=ii-v-i&fam=shell&set=all&from=1&to=10&rhythm=half&bpm=80
```

## Strumento Progressioni (`progressioni.html`)

| Chiave | Valori | Note |
|---|---|---|
| `prog` | id del catalogo (`js/progressions.js`): `ii-v-i`, `ii-v-i-minore`, `due-centri`, `turnaround`, `dominanti-secondarie`, `tritono`, `backdoor`, `diminuito`, `blues`, `blues-jazz`, `blues-minore`, `vamp-modale`, `aaba`, `rhythm-changes` | progressione; va con `key` |
| `key` | nota, es. `F`, `Bb`, `F#` | tonalità (al posto di `root`); il nome scritto si rispetta |
| `rhythm` | quelli di Accordi più `offbeat`, `bossa`, `green` | ritmo d'attacco; `green` solo con `fam=shell` o `triad` |
| `attack` | `strum`, `block` | pennata o simultaneo (omesso = pennata) |
| `bass` | `off`, `roots`, `walk` | basso spento, fondamentali, walking di base |
| `fam` | `shell`, `triad`, `spread`, `drop2`, `drop3`, `drop24`, `rootless`, `ust`, `quartal`, `cluster`, `trio` | famiglia di voicing; con `shell` le eccezioni del capitolo usano quattro voci; con `triad` e `spread` si suona la triade dell'accordo; `alt=1` come in Accordi |
| `set` | `all` oppure corde da chitarrista, es. `543`, `4321` | insieme di corde della famiglia |
| `from`, `to` | `1`–`20` | zona di tasti |
| `study` | `grid`, `guide`, `arp`, `play` | griglia, note guida, arpeggio dell'accordo, «suona tu» |
| `giri` | `1`, `2`, `4`, `0` | giri della forma; `0` = continuo (loop) |
| `form` | `full` | forma intera A–A–B–A (solo `aaba` e `rhythm-changes`; omesso = forma breve) |
| `end` | `closed` | finale chiuso nell'ultimo giro (solo `aaba`, non con `giri=0`) |
| `bpm` | `30`–`300` | tempo |

Codice: `Link.encodeProgExercise`/`decodeProgExercise`; test in `tests/progressioni.test.js`.

Esempio: blues di base in Fa, sul 2 e sul 4, walking, note guida, due giri a 60 BPM:

```
progressioni.html#v=1&prog=blues&key=F&rhythm=two-four&bass=walk&fam=shell&set=all&from=1&to=10&study=guide&giri=2&bpm=60
```

## Strumento Ritmi (`ritmi.html`)

| Chiave | Valori | Note |
|---|---|---|
| `rhythm` | id della figura (`js/rhythms.js`), elenco sotto | va con `key` |
| `key` | nota, es. `C`, `Bb`, `F#` | tonalità della base e delle altezze |
| `start` | `1`–`16`, `seq`, `rand` | partenza delle note consecutive: cella della battuta da `1` (le crome hanno 8 celle, le terzine 12, le semicrome 16), tutte le partenze in sequenza, o casuale |
| `vary` | `1` | note per battuta: un ritmo diverso in ogni battuta (omesso = lo stesso ritmo) |
| `omit` | `one`, `rand` | togli una nota per girone (mai la prima), oppure pause casuali (omesso = tutte le note) |
| `seed` | `1`–`999999` | seme delle figure casuali e delle note tolte: lo stesso seme dà la stessa figura |
| `accent` | `group`, `cycle`, `beat`, `none` | accenti (omesso = secondo la figura) |
| `notes` | `perc`, `chord`, `scale`, `guide` | altezze: nota fissa, note dell'accordo, sequenza di scala, note guida |
| `feel` | `swing` | crome swing (omesso = regolari) |
| `base` | `none` oppure id di una progressione (come `prog` di Progressioni) | base |
| `bass` | `walk`, `roots`, `off` | basso della base |
| `comp` | `0` | accordi della base spenti |
| `metro` | `two-four`, `one-three`, `downbeat`, `three`, `four`, `and-two-four` | posizione del click (omesso = tutti i battiti) |
| `bpm` | `30`–`300` | tempo |

Codice: `Link.encodeRhythmExercise`/`decodeRhythmExercise`; id fissati da `tests/ritmi.test.js`.

Identificatori delle figure:
`crome-2` … `crome-7` · `terzine-2` … `terzine-7` · `semicrome-3` … `semicrome-7` · `note-1` … `note-7` ·
`battere` `levare` `charleston` `charleston-levare` `risposta` `sincope` `anticipo` `domanda` `cascata`
`rimbalzo` `controtempo` `eco` `arrivo` `spinta` ·
`ciclo-3a` `ciclo-3b` `ciclo-3c` `ciclo-3d` `ciclo-5a` `ciclo-5b` `ciclo-7a` `ciclo-7b` ·
`marcia-5` `marcia-6` `marcia-7` `marcia-8` `marcia-9` `marcia-10` `marcia-12` `marcia-14` `marcia-16`
`marcia-20` `marcia-24` ·
`crome-terzine` `terzine-semicrome` `semicrome-sestine` `terzine-quintine` `semiminima3-crome`
`mezza-battuta` `semicrome-settimine`

Esempio: quattro crome consecutive dall'«e» del 4 sul II–V–I in Fa, note dell'accordo, click sul 2 e
sul 4, 80 BPM:

```
ritmi.html#v=1&rhythm=crome-4&key=F&start=8&notes=chord&base=ii-v-i&bass=walk&metro=two-four&bpm=80
```

## Strumento Chord melody (`chord-melody.html`)

Il materiale è una griglia **oppure** un accordo: `prog` e `chord` si escludono ([ADR 0018](ADR-0018-strumento-chord-melody.md)).

| Chiave | Valori | Note |
|---|---|---|
| `prog` | id delle griglie di Progressioni (stesso elenco) | griglia; va con `key` |
| `chord` | qualità a 4 o 5 note di Accordi: `6`, `7`, `maj7`, `m6`, `m7`, `mmaj7`, `m7b5`, `7s5`, `dim7`, `69`, `9`, `maj9`, `m69`, `m9`, `mmaj9` | accordo; va con `key` |
| `key` | nota, es. `C`, `Bb`, `F#` | tonalità o fondamentale |
| `ex` | con `prog`: `line`, `trio`; con `chord`: `tops`, `same-top`, `quiz-top` | melodia sulla griglia, tre voci sulla griglia; note al canto in salita, stessa nota al canto su cinque qualità, quiz |
| `line` | `common`, `guide`, `tones` | melodia generata: nota comune, note guida, toni dell'accordo (solo con `prog`) |
| `cell` | `whole`, `halves`, `dotted`, `half-quarters`, `charleston`, `quarters`, `vary` | ritmo della melodia, una cella per battuta; `vary` sceglie con `seed` (solo con `prog`) |
| `seed` | `1`–`999999` | con `cell=vary` e con `ex=quiz-top`: lo stesso seme dà la stessa melodia o la stessa domanda |
| `fam` | `drop2`, `drop3`, `trio` | forme; con `ex=trio` sempre `trio` |
| `string` | `1`, `2`, `12` | corda della melodia: 1ª, 2ª o entrambe |
| `from`, `to` | `1`–`20` | zona di tasti |
| `attack` | `strum`, `block`, `melody` | pennata, simultaneo, prima la melodia (le voci sotto un ottavo dopo) |
| `study` | `full`, `melody`, `bass`, `play` | completo, solo melodia, melodia e basso, «suona tu» (resta la voce più grave) |
| `bpm` | `30`–`300` | tempo |

Codice: `Link.encodeChordMelodyExercise`/`decodeChordMelodyExercise`; id fissati da `tests/chordmelody.test.js`.

Esempio: tre voci sul II–V–I in Fa, note guida sulla 2ª corda, prima la melodia:

```
chord-melody.html#v=1&prog=ii-v-i&key=F&ex=trio&line=guide&cell=whole&fam=trio&string=2&attack=melody&study=full&bpm=60
```

Esempio: le note al canto di Cmaj7 in drop 2 sulla 1ª corda:

```
chord-melody.html#v=1&chord=maj7&key=C&ex=tops&fam=drop2&string=1&bpm=60
```

### Identificatori delle scale

`maggiore` `dorica` `frigia` `lidia` `dominante` `minore-naturale` `locria` ·
`minore-melodica` `dorica-b2` `lidia-aumentata` `lidia-dominante` `misolidia-b6` `locria-con-seconda-naturale` `alterata` ·
`minore-armonica` `locria-n6` `ionica-s5` `dorica-s4` `frigia-dominante` `lidia-s2` `diminuita-b2-b4` ·
`maggiore-armonica` `dorica-b5` `frigia-b4` `lidia-b3` `misolidia-b2` `lidia-aumentata-s2` `locria-bb7` ·
`toni-interi` `diminuita-semitono-tono` `diminuita-tono-semitono` `aumentata` `aumentata-inversa` ·
`pentatonica-minore` `pentatonica-maggiore` `pentatonica-minore-6` `pentatonica-minore-7b5`
`pentatonica-maggiore-b6` `pentatonica-maggiore-b2` `pentatonica-esatonale` ·
`scala-blues` `bebop-di-dominante` `bebop-maggiore` `bebop-minore-dorica-con-settima-maggiore` `bebop-minore-dorica-con-terza-maggiore` · `pentatonica-dominante` (ADR 0019, in coda)

Derivano dai nomi del catalogo (`js/theory.js`): `#` diventa `s`, `b` resta `b`, `♮` diventa `n`.
Rinominare una scala cambia l'identificatore: il vecchio va aggiunto a `LEGACY_SLUGS` in
`js/theory.js`, così i link già condivisi continuano a funzionare. Un test fissa gli identificatori
più usati e verifica che ogni vecchio identificatore porti a una scala esistente.

Il 14 novembre 2026 sei modi delle minori sono stati rinominati come nelle tabelle di Appunti di
Teoria; il 17 dicembre 2026 le collezioni del capitolo Scale di Pratica hanno preso il nome del
volume ([ADR 0020](ADR-0020-nomi-del-volume.md)). I vecchi identificatori restano validi:

| Vecchio | Attuale | Nome attuale |
|---|---|---|
| `ionica` | `maggiore` | Maggiore |
| `misolidia` | `dominante` | Dominante |
| `eolia` | `minore-naturale` | Minore naturale |
| `lidia-s5` | `lidia-aumentata` | Lidia aumentata |
| `lidia-b7` | `lidia-dominante` | Lidia dominante |
| `misolidia-b13` | `misolidia-b6` | Misolidia ♭6 |
| `eolia-b5`, `locria-s2` | `locria-con-seconda-naturale` | Locria con seconda naturale |
| `superlocria` | `alterata` | Alterata |
| `esatonale` | `toni-interi` | Toni interi |
| `bebop-minore` | `bebop-minore-dorica-con-settima-maggiore` | Bebop minore (dorica con settima maggiore) |
| `bebop-minore-3` | `bebop-minore-dorica-con-terza-maggiore` | Bebop minore (dorica con terza maggiore) |
| `locria-s6` | `locria-n6` | Locria ♮6 |
| `superlocria-bb7` | `diminuita-b2-b4` | Diminuita ♭2 ♭4 |
