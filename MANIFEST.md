# MANIFEST — Grade 6 Singapore Math (CPA)

**Bundle version:** complete (through-u10)
**Built:** 2026-12-22 — tools explain numbers they can't use instead of
swapping them, power blocks shows three factors for every base, unused controls
stay hidden, and gridlines and labels are easier to see. Earlier: 2026-12-10 — the hub's animated footer mark gets a Pause/Play button and holds still under reduce motion. Earlier the same day: footer mark and tagline ("We're wired to look out for each other.") on the hub and every unit page, from two self-contained SVG files. Earlier: 2026-10-20 — light theme moved to warm sandstone (no bright
white), and sizes brought to Apple's Human Interface Guidelines
(17px body text, 44px touch targets, fades under reduce motion). Earlier:
2026-10-16 — the Budapest look rolled out to every unit (oklch palette in
light and dark, rosette header frames, petal cards, reader-driven motion), and
Unit 8's 3D fold preview. Earlier: 2026-09-16 UI/dark-mode pass and content audit

The hub's `UNITS` array is the source of truth for what exists. This file is a
convenience snapshot — if the two ever disagree, believe the hub.

## Overwrite an existing copy

Finder's Archive Utility will NOT merge into an existing folder; it creates
`grade6-singapore-math-cpa 2`. Use the terminal instead, from the directory
that holds your working folder:

```
unzip -o grade6-singapore-math-cpa-through-uNN.zip
```

`-o` overwrites without prompting. Files you added yourself are left alone;
only the seven tracked files are replaced.

## Verify what changed since your last download

```
shasum -a 256 *.html *.css *.js *.md | cut -c1-16
```

Compare against the table below. A differing hash means that file changed in
this bundle; an identical hash means it did not, and you can skip re-reading it.

| file | bytes | sha256 (first 16) |
|---|---|---|
| `CLAUDE.md` | 20,157 | `562b7d391deadf59` |
| `README.md` | 8,615 | `bf1905a8cd60c51c` |
| `angle-chase.js` | 10,883 | `9f3c9ffe929ddd44` |
| `angle-chase.test.js` | 4,719 | `59cf3f33124df385` |
| `balance-scale.js` | 9,847 | `faf5b985216d822b` |
| `balance-scale.test.js` | 3,260 | `18d60ecff41e5566` |
| `circle-tools.js` | 12,528 | `e7ef34332a5f41bf` |
| `circle-tools.test.js` | 3,842 | `458c1ec1afe4c5d9` |
| `coord-plane.js` | 11,914 | `2610aaf9bb52d8fc` |
| `coord-plane.test.js` | 4,877 | `07a1cf3ee596da1c` |
| `curriculum-core.js` | 59,062 | `dd18095c654f6c01` |
| `curriculum.css` | 33,046 | `39d2dc3c71aa9c32` |
| `dist-builder.js` | 9,313 | `bb00c1a553fc8dcc` |
| `dist-builder.test.js` | 3,911 | `0910cafcf6db26fc` |
| `net-fold-3d.js` | 546,173 | `b821900a338331a8` |
| `net-fold-geometry.js` | 5,495 | `9751f04a7ef274d3` |
| `net-fold-geometry.test.js` | 5,345 | `3f30d719a1e857b2` |
| `net-fold.js` | 12,321 | `940bdd29007a1c08` |
| `net-fold.test.js` | 7,044 | `aba29e98162242e1` |
| `singapore-math-6-hub.html` | 32,191 | `6f4bb837aba70228` |
| `test-unit.js` | 4,235 | `760c86dcdd48f57f` |
| `theme-toggle.js` | 1,187 | `18c8994a2a613f0c` |
| `tool-checks.test.js` | 7,573 | `9112063445af059a` |
| `unit-01-whole-numbers-and-operations.html` | 63,352 | `443ff42414a1e5af` |
| `unit-02-fractions-and-decimals.html` | 159,051 | `4604fa951a9e25c9` |
| `unit-03-ratio-and-rate.html` | 104,470 | `ef8a2e8750531acc` |
| `unit-04-percentage.html` | 88,283 | `49e7a23d1b3a61f1` |
| `unit-05-algebra.html` | 126,565 | `439e67466f156b09` |
| `unit-06-angles-and-figures.html` | 95,516 | `73c586175169e10d` |
| `unit-07-circles.html` | 93,524 | `75cf059467db1cbe` |
| `unit-08-volume.html` | 84,222 | `457d3bb7fcf95e52` |
| `unit-09-data-and-statistics.html` | 104,086 | `5342371e2f766f14` |
| `unit-10-integers-and-coordinates.html` | 94,639 | `5a888a10c1f7d9e9` |
| `unit-template.html` | 5,860 | `65b0eff7c44c47f1` |
| `shared-world.svg` | 19,834 | `3df3d75f35ceb91b` |
| `shared-world-still.svg` | 17,634 | `b59ceea9f5d0eb8b` |
| `shared-world.js` | 924 | `7f3b43d3acd15e18` |
| `number-tricks.html` | 4,605 | `6ff2365bf66648ff` |
| `number-tricks.js` | 30,165 | `731c41ce5bbec1d0` |
| `number-tricks.test.js` | 6,096 | `a341232805879191` |

## Unit status

**All ten units complete. 149 instructional days across the full Grade 6 year.**


| unit | topic | days | status |
|---|---|---|---|
| 01 | Whole Numbers & Order of Operations | 10 | ready |
| 02 | Fractions & Decimals | 20 | ready |
| 03 | Ratio & Rate | 15 | ready |
| 04 | Percentage | 15 | ready |
| 05 | Algebraic Expressions & Equations | 20 | ready |
| 06 | Angles & Geometric Figures | 13 | ready |
| 07 | Circles | 13 | ready |
| 08 | Volume of Solids | 15 | ready |
| 09 | Data Analysis & Statistics | 15 | ready |
| 10 | Negative Numbers & Coordinate Plane | 13 | ready |

## Test before shipping a new unit

`npm ci` once, then:

```
node test-unit.js unit-03-ratio-and-rate.html
```

Defaults to Unit 2 if no filename is given. The harness adapts to the lesson
count, so it works on a 10-day unit and a 20-day unit without editing. It
checks structural completeness of every lesson, CPA stage order, stage timings
against the lesson length, that a tool mounts on every day, and that every
mounted SVG carries a descriptive `aria-label`.
