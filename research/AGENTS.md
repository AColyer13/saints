# Research agents

This file governs `research/`. Do not edit the site application from a research task.

`research-brief.md`, `findings.tsv`, and `findings-log.md` are immutable provenance from the prior loop. Do not edit them. If `research-brief.md` disagrees with this file about procedure, follow this file. The brief still holds the questions and the record of that closed loop, including its rule against creating this layout. Do not change the brief so the sentences match.

## Who may write

| Path | Who | Rule |
| --- | --- | --- |
| `raw/` | Human | READ ONLY. Immutable. Agents may read deposited files. Agents never add, rename, edit, delete, or download into this directory. |
| `wiki/` | Agent | Read and write. Keep pages, `wiki/index.md`, and `wiki/log.md` consistent. |
| `program.md` | Human | READ ONLY. Agents do not edit it. |
| `lab/prepare.py` | Human | READ ONLY harness. Agents do not edit it. |
| `lab/train.py` | Agent | The only mutable experiment script. |
| `lab/results.tsv` | Agent | Append-only and untracked. Five columns: `commit`, `metric`, `memory_gb`, `status`, `description`. |
| `research-brief.md` | Nobody | Immutable provenance. |
| `findings.tsv` | Nobody | Immutable provenance. |
| `findings-log.md` | Nobody | Immutable provenance. |

`raw/.gitkeep` marks the directory. It is not a source. Do not replace it with a downloaded text.

## Autoresearch

`program.md` is DRAFT/BLOCKED until a human has approved all six of: objective, metric, dataset, harness, time, and memory. While it is blocked:

- Do not run an experiment.
- Do not invent a metric, and do not write a number into `lab/results.tsv`.
- Do not turn `lab/train.py` into a runner.
- `lab/prepare.py` and `lab/train.py` are UNCONFIGURED and exit 2. They do not acquire or alter raw sources.
- Do not append a results row.

When a row is allowed, append it. Never edit or delete an earlier row. Columns are tab-separated, in this order:

`commit`, `metric`, `memory_gb`, `status`, `description`

`commit` is the git commit that produced the row. `metric` is the approved metric only. `memory_gb` is measured memory, not a guess. `status` is the run outcome. `description` is one line on what changed in `lab/train.py`. The file is gitignored. The header row is those five names. No data rows exist while the program is blocked.

## Evidence

Link wiki pages as `[[page-slug]]`. A locator is the exact place in the primary text (canon, paragraph, folio, page, article), specific enough that another reader can open that spot.

Verdicts an agent may assign after opening the original in `raw/`:

- KEEP only for Tier-1. Tier-1 means the law, the doctrinal text, the author's book, or the trial manuscript named in `research-brief.md`, or a recognized authority that shows the raw evidence. The agent opened that file and saw the words. A search snippet, an abstract, or a secondary retelling is not KEEP.
- CONTESTED when two high-grade primaries contradict. Record both sides. Do not drop one side to leave a single answer.
- DROP when the claim is unsupported: a secondary retelling, an unopened citation chain, marketing or devotional copy, or words that are not in the opened text.
- SUPERSEDED when a newer KEEP replaces an older one. Leave the old claim in place and point to the new id.

Rows seeded from `findings.tsv` and `findings-log.md` are LEGACY-UNVERIFIED until the original is reopened from `raw/`. Do not promote a legacy `kept` row to KEEP. Do not promote legacy rows to DROP, CONTESTED, or SUPERSEDED either. Copy the legacy status string next to the wiki status. A legacy `supersedes:<id>` note is history: keep both the earlier row and the later row.

Do not fabricate a quotation, number, date, or locator. If `raw/` has no file for the source, say the source is missing and stop. Do not fetch it.

A legacy `source_tier` value is the prior loop's label. It is not a new Tier-1 judgment.

## Pages

- `wiki/sources/` holds one page per work or document.
- `wiki/concepts/` holds one page per idea.
- `wiki/entities/` holds one page per person or institution.
- `wiki/syntheses/` holds one page per cross-source answer.
- `wiki/index.md` lists every page under the headings Sources, Concepts, Entities, and Syntheses. Keep each section alphabetical by title.
- `wiki/log.md` is append-only. Add events at the end, one line, and do not rewrite a line:

`YYYY-MM-DD HH:MM | [INGEST|QUERY|LINT] | target | summary`

Use 24-hour UTC. `INGEST` when a raw file or a legacy record is taken into the wiki. `QUERY` when a question is answered from the wiki. `LINT` when pages are checked for broken links, contradictions, orphans, or a missing raw file. Do not put `|` inside the summary.

## Operations

1. Ingest. Read a new file in `raw/` only. Update the source page and any concept, entity, or synthesis the file actually changes. Add index entries in alphabetical order. Append an INGEST line. If the file is not in `raw/`, flag it missing. Do not download a replacement.
2. Query. Answer from wiki pages, cite `[[page-slug]]`, and append a QUERY line. A page seeded from the legacy table supports only a LEGACY-UNVERIFIED answer.
3. Lint. Check that every `[[page-slug]]` resolves, the index is complete and alphabetical, superseded claims are still present, contested pairs still show both sides, and no legacy row has been marked KEEP. Append a LINT line.

## Git

Do not reset, and do not rewrite shared history. Do not edit the three provenance files. Do not commit `lab/results.tsv`.
