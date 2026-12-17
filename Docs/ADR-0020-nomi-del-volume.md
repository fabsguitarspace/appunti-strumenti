# ADR 0020 — Nomi delle scale come nel volume Pratica

- Stato: Accettato (2026-12-17; scelta dell'autore il 2026-12-17)
- Data: 2026-12-17
- Origine: revisione del capitolo Scale di Appunti di Pratica (16 dicembre 2026), punto B3.
- Collegati: [ADR 0014](ADR-0014-scale-derivate.md) (catalogo), [ADR 0019](ADR-0019-percorsi-del-volume.md)
  (percorsi del volume), [deep-link.md](deep-link.md) (identificatori)

## Contesto

Il 14 novembre 2026 i modi delle minori hanno preso i nomi delle tabelle di Appunti di Teoria
(Lidia ♯5, Lidia ♭7, Misolidia ♭13, Eolia ♭5, Superlocria). Il capitolo Scale di Pratica, riscritto
il 16 dicembre 2026, usa invece i nomi d'uso (Alterata, Lidia dominante, Lidia aumentata…), e dal
17 dicembre ogni sua scheda apre lo strumento con il link «Apri nello strumento»: il lettore arrivava
su una scala con un altro titolo.

## Decisione

1. Le collezioni del capitolo Scale portano nello strumento il nome principale del volume:

   | Prima | Ora |
   |---|---|
   | Ionica | Maggiore |
   | Misolidia | Dominante |
   | Eolia | Minore naturale |
   | Lidia ♯5 | Lidia aumentata |
   | Lidia ♭7 | Lidia dominante |
   | Misolidia ♭13 | Misolidia ♭6 |
   | Eolia ♭5 | Locria con seconda naturale |
   | Superlocria | Alterata |
   | Esatonale | Toni interi |
   | Bebop minore | Bebop minore (dorica con settima maggiore) |
   | Bebop minore 3 | Bebop minore (dorica con terza maggiore) |

   Scelte dell'autore: anche Maggiore, Dominante e Minore naturale, che il volume riporta con il nome
   del modo fra parentesi; le due bebop minori con il nome completo del volume.
2. I nomi precedenti, compresi quelli di Teoria, restano in `aka` e compaiono sotto il titolo
   («detta anche»).
3. Gli altri modi (minore armonica, maggiore armonica, simmetriche non presenti nel volume) restano
   come nelle tabelle di Teoria.
4. Gli identificatori dei link cambiano con i nomi; i vecchi restano validi in `LEGACY_SLUGS`
   (`js/theory.js`), e ogni voce punta direttamente al nome attuale (anche quelle del 14 novembre).
5. L'ordine del catalogo non cambia: le estrazioni salvate usano l'indice.

## Alternative

- Sinonimi cercabili senza rinominare: più leggero, ma il titolo resta diverso da quello della scheda.
- Lasciare i nomi di Teoria: il link della scheda porta comunque alla scala giusta, ma con un altro nome.

## Conseguenze

- La lista dei modi della scala maggiore mescola nomi d'uso (Maggiore, Dominante, Minore naturale) e
  nomi di modo (Dorica, Frigia, Lidia, Locria): scelta voluta, per coerenza con il volume.
- Lo strumento non segue più Teoria per sei modi della minore melodica; i nomi di Teoria restano in
  «detta anche».
- In Pratica `TOOL_IDS` (`scripts/generate_scale_grids.py`) segue i nuovi identificatori; i link
  del capitolo 11 e delle schede, e `js/atlas-data.js`, sono rigenerati.
- `js/progression.js` cerca le scale di modo per nome: Maggiore, Minore naturale, Dorica.

## Verifica

- `tests/link.test.js`: identificatori fissati, vecchi identificatori verso la stessa scala, nomi
  precedenti in `aka`.
- In Pratica: `test_strumenti_links` e `test_atlas_export`.
- Nel browser: un vecchio link (`scale=superlocria`) apre «Alterata».
