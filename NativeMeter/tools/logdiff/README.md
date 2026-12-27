# logdiff: how close is our log to IINACT's?

Compares two ACT network logs of the same session, line type by line type. Node only, no packages.

```
node logdiff.js <reference.log> <ours.log> [--from <time>] [--to <time>] [--types 21,22] [--show 20] [--json out.json]
node test.js [real.log]
node mutate.js <in.log> <out.log>
```

- `--from`, `--to`: a time as the log writes it, or a clock time (`01:30:00`) in the logs' own time zone.
- `--show N`: the first N examples of each kind of difference for each type, the differing fields between `>>` and `<<`.
  They hold character names, so keep the output on this computer. `--json` writes counts only.
- Two 200 MB logs take about 30 s and 2.7 GB of memory. `node --max-old-space-size=8000` if Node runs out.

## What it reports

Only the time both files cover is compared: from the later first line to the earlier last line, headers left out. Lines
249, 250, 251, 253 and 256 carry the computer's clock, not the game server's, so they are listed on their own. Per type:

| Column | Meaning |
|---|---|
| identical | every byte the same, hash too |
| same but hash | every field the same; the lines before it were numbered differently (one missing or extra line does this to all that follow, until the next zone line) |
| same but time | every field but the time the same |
| different | the same event, with some field different. Field 0 is 21 against 22; `line end` is a missing CR |
| missing | only in the reference |
| extra | only in ours |

Each file's hashes are checked on their own. "Right for a later number" means a number was used up without its line
being in the file (IINACT does it once in `mt.log`).

## How lines are matched

Within one type (21 and 22 together), two lines can only be the same event if the fields that name it agree (`KEYS` in
`logdiff.js`, field numbers as in cactbot's LogGuide) and they are at most 5 s apart. Of all the ways to match them in
file order, the most alike one is taken (a weighted longest common subsequence). Lines that are left over but equal in
every field, or in the fields that number the event, are then matched out of order and counted as "out of order".

## What it can get wrong

- A missing line and an unrelated extra line of the same key within 5 s are reported as one "different" line. The field
  list usually shows it (field 1, the time, among several others).
- A wrong value in a key field (an actor or action id, for example) shows as missing plus extra, not as that field.
- Of lines that repeat word for word, which one is the missing one is a guess. The counts are still right.
- Clocks more than 5 s apart give no matches at all: everything is missing and extra.
- A type that is not in `KEYS` is matched on likeness and time alone.
- A log cut out of the middle of a zone has wrong hashes until its first zone line.
