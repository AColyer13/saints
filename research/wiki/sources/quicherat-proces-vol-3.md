# Quicherat, Procès, volume 3

- kind: source
- slug: `quicherat-proces-vol-3`
- wiki_status: LEGACY-UNVERIFIED
- raw_file: missing

Seeded 2026-11-05 from `research/findings.tsv`. The legacy status words are provenance from that table. They are not a wiki verdict. Seeded `wiki_status` fields stay LEGACY-UNVERIFIED. No file under `research/raw/` was opened for this source.

On 2026-11-06 the Archive.org PDF of this volume was opened outside `research/raw/`. Printed pages 351 and 360–362 were read. The gates are in the URL check. They do not rewrite the legacy status fields.

## As named in the research brief

Quoted from `research/research-brief.md` for provenance. This quotation is not a KEEP. Legacy rows, where any are filed below, are the prior loop's log. They were not reopened.

The same brief bullet is quoted on every source page it names.

> Joan of Arc, trial manuscripts as edited by Jules Quicherat, *Procès de condamnation et de réhabilitation de Jeanne d’Arc, dite La Pucelle*, 5 vols. (Paris: Jules Renouard, 1841–1849). https://archive.org/details/procsdecondam01joanuoft (vol. 1, condemnation) and the rehabilitation volumes on the same archive. Quote the trial text, not Quicherat’s notes.

## Claims

### c5-03

- wiki_status: LEGACY-UNVERIFIED
- legacy_status: kept
- legacy_supersedes: none
- legacy_later_row: none
- cycle: 5
- question: 5
- legacy_source_tier: trial-manuscript
- provenance_home: [[quicherat-proces-vol-3]]
- source_url: <https://archive.org/details/procsdecondam03joanuoft>
- locator: Quicherat, vol. 3, pp. 360-362; "Acta fuerunt haec ... anno Domini mcccclvi, die vii mensis julii"

Claim, copied from `research/findings.tsv`:

> The rehabilitation sentence, given in the archbishop's palace at Rouen and dated 7 July 1456, declares the earlier proceedings and sentences, the abjuration, the executions, and everything that followed "nullos et nullas, invalidos et invalidas, irritas et inanes," and then annuls them and declares that Joan and her parents incurred no mark of infamy.

Note, copied from `research/findings.tsv`:

> The OCR prints "vu" and "jicccclvi"; the same volume prints "mcccclvi" clearly on the citation of 3 July 1456. The judges include Jean, archbishop of Reims, and Jean Bréhal, inquisitor.

### c5-04

- wiki_status: LEGACY-UNVERIFIED
- legacy_status: kept
- legacy_supersedes: none
- legacy_later_row: none
- cycle: 5
- question: 5
- legacy_source_tier: trial-manuscript
- provenance_home: [[quicherat-proces-vol-3]]
- source_url: <https://archive.org/details/procsdecondam03joanuoft>
- locator: Quicherat, vol. 3, p. 361

Claim, copied from `research/findings.tsv`:

> The same 7 July 1456 sentence says Joan was killed by a cruel and horrible burning at the Old Market, and it orders a cross to be set there in perpetual memory.

Note, copied from `research/findings.tsv`:

> The sentence says "in loco scilicet in quo dicta Johanna crudeli et horrenda crematione suffocata est." It does not print a day-number for that burning.

## URL check, 2026-11-06

Opened `https://archive.org/download/procsdecondam03joanuoft/procsdecondam03joanuoft.pdf` (the file linked from `https://archive.org/details/procsdecondam03joanuoft`). The file has 500 pages. It was not copied into `research/raw/`. Locators are the printed headers. In this file, printed 351, 354, 360, 361, and 362 are PDF indexes 364, 367, 373, 374, and 375.

What the printed pages show:

- Page 351, heading `Ultima dies processus`: `Anno quo supra, die vii. supradicti mensis julii`, in the morning, at the palace of the archbishop of Rouen, before `Johanne, miseratione divina archiepiscopo et duce Remensi` and `Johanne Brehal, sacrae theologiae professore, altero ex inquisitoribus haereticae pravitatis in regno Franciae constituto`.
- Page 361: `fuisse, fore et esse nullos et nullas, invalidos et invalidas, irritas et inanes.` The next sentence: `dictamque Johannam, ac ipsos actores et parentes ejusdem, nullam notam infamiae seu maculam`.
- The same page orders execution `die crastina, in Veteri Foro, in loco scilicet in quo dicta Johanna crudeli et horrenda crematione suffocata est, cum solemni ibidem praedicatione et affixione crucis honestae ad memoriam perpetuam`.
- Page 362: `Acta fuerunt haec in palatio archiepiscopali, anno Domini mcccclvi, die vii. mensis julii.`

Verdicts for this opening:

- KEEP. The rehabilitation sentence was given in the archbishop's palace and is dated 7 July 1456. The page image of page 362 reads `mcccclvi` and `die vii. mensis julii`. Page 351 dates the same last day `die vii. supradicti mensis julii` and names Jean, archbishop of Reims, and Jean Bréhal among the judges. Page 361 prints `nullos et nullas, invalidos et invalidas, irritas et inanes` and `nullam notam infamiae`.
- KEEP. Page 361 says Joan was killed by a cruel and horrible burning at the Old Market and orders an honorable cross there in perpetual memory. That clause names no calendar day of the burning.
- DROP. The text layer of page 362 tokenizes the year as `jicccclvi` and the day as `vu.` Those tokens are not the page image. The same misreading, `vu` for `vii`, is in the text layer of page 351. Do not quote the OCR tokens as the printed date.
- Not CONTESTED. The page images and the legacy wording of c5-03 and c5-04 agree. The OCR tokens are not a second primary.
- Not SUPERSEDED. Nothing read here replaces c5-03 or c5-04.

Adversarial check:

- `die crastina` on page 361 is the next day, when the cross is to be set at the Old Market. It is not a calendar day of the 1431 burning. Pages 360–362 contain no `maii` and no numbered day attached to `crematione`.
- Printed page 354, a citation rather than the sentence, has text-layer tokens `anno Domini mcccclvi` and `julii die iij`. The year on that page image is `mcccclvi`. That July numeral is not the sentence's `vii`, and this check does not rewrite one into the other.
- Volume 1's May numerals were not reopened.

Seeded rows c5-03 and c5-04 keep `wiki_status: LEGACY-UNVERIFIED` because `research/raw/` still has no file.

## Related

- [[joan-of-arc]] — Joan of Arc
- [[joan-of-arc-trials]] — Joan of Arc's trials
- [[jules-quicherat]] — Jules Quicherat
