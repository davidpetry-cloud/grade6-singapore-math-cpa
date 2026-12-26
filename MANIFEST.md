# MANIFEST — Grade 6 Singapore Math (CPA)

**Bundle version:** complete (through-u10)
**Built:** 2026-12-26 — wrong and unclear questions in Units 2 to 10 corrected. Earlier
the same day: Unit 1 questions corrected and made easier to read. Earlier
the same day: the tools have true dark versions. Earlier the same day: every day has its own address, guided answers stay hidden
until asked for, keyboard focus follows the lesson, and the footer mark rests until
played. Earlier: 2026-12-22 — tools explain numbers they can't use instead of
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
| `CLAUDE.md` | 21,471 | `0e57b4435d02f4bb` |
| `README.md` | 9,042 | `982087700d0c5517` |
| `angle-chase.js` | 12,165 | `d6b20e5107d0f5c4` |
| `angle-chase.test.js` | 4,719 | `59cf3f33124df385` |
| `balance-scale.js` | 11,081 | `2a175363bd27f8dc` |
| `balance-scale.test.js` | 3,260 | `18d60ecff41e5566` |
| `circle-tools.js` | 13,227 | `8021d349117e0600` |
| `circle-tools.test.js` | 3,842 | `458c1ec1afe4c5d9` |
| `coord-plane.js` | 15,314 | `1cd2321dfa27b31f` |
| `integer-line.js` | 17,515 | `72385c5287f1575e` |
| `coord-plane.test.js` | 6,342 | `2799e846a18cf49c` |
| `curriculum-core.js` | 63,365 | `f5de49388e10a8a0` |
| `curriculum.css` | 34,086 | `ba449594243fdbf8` |
| `dist-builder.js` | 11,808 | `dd38bed27eb1329b` |
| `dist-builder.test.js` | 4,754 | `9c896f43bb2f3e5c` |
| `net-fold-3d.js` | 546,428 | `f7e48eab3a4debde` |
| `net-fold-geometry.js` | 5,495 | `9751f04a7ef274d3` |
| `net-fold-geometry.test.js` | 5,345 | `3f30d719a1e857b2` |
| `net-fold.js` | 12,424 | `c395d134cc2df8f0` |
| `net-fold.test.js` | 7,044 | `aba29e98162242e1` |
| `singapore-math-6-hub.html` | 32,790 | `72ca4e05ee4110be` |
| `test-unit.js` | 4,235 | `760c86dcdd48f57f` |
| `theme-toggle.js` | 1,279 | `3aa9efd4a21a4573` |
| `tool-checks.test.js` | 10,406 | `3c02695112ffc83a` |
| `unit-01-whole-numbers-and-operations.html` | 63,664 | `dfdeb1ceb4f45bf3` |
| `unit-02-fractions-and-decimals.html` | 151,022 | `91797589cbead566` |
| `unit-03-ratio-and-rate.html` | 93,864 | `7f8a055f977cbbd3` |
| `unit-04-percentage.html` | 88,288 | `a31eae70b2ba17b8` |
| `unit-05-algebra.html` | 127,952 | `93d9aec79be1a721` |
| `unit-06-angles-and-figures.html` | 97,043 | `aadcecc28e104798` |
| `unit-07-circles.html` | 94,239 | `354cfb0997de44ec` |
| `unit-08-volume.html` | 84,215 | `3e35358e8a85a32e` |
| `unit-09-data-and-statistics.html` | 107,264 | `3e34dd59aa8a064e` |
| `unit-10-integers-and-coordinates.html` | 98,281 | `ef0828e842b7d3ae` |
| `unit-template.html` | 5,853 | `b3445f5bbd71f15a` |
| `shared-world.svg` | 19,834 | `3df3d75f35ceb91b` |
| `shared-world-still.svg` | 17,634 | `b59ceea9f5d0eb8b` |
| `shared-world.js` | 1,028 | `2ba6054e3cab8271` |
| `number-tricks.html` | 4,334 | `5c77ab0569e830c6` |
| `number-tricks.js` | 30,349 | `9c5bcdf1121a662c` |
| `number-tricks.test.js` | 6,096 | `a341232805879191` |
| `navigation.test.js` | 5,539 | `086ecf54952434c5` |
| `tool-colours.test.js` | 2,907 | `8d275d365306edee` |
| `problem-checks.test.js` | 7,297 | `a4ba1deaced3589c` |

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
