# MANIFEST — Grade 6 Singapore Math (CPA)

**Bundle version:** complete (through-u10)
**Built:** 2026-12-10 — the hub's animated footer mark gets a Pause/Play button and holds still under reduce motion. Earlier the same day: footer mark and tagline ("We're wired to look out for each other.") on the hub and every unit page, from two self-contained SVG files. Earlier: 2026-10-20 — light theme moved to warm sandstone (no bright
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
| `CLAUDE.md` | 18,686 | `d9a5ca73b3e1c0b0` |
| `README.md` | 8,235 | `b4b4646e1d98cd18` |
| `angle-chase.js` | 10,627 | `af00877dbcb5767f` |
| `angle-chase.test.js` | 4,719 | `59cf3f33124df385` |
| `balance-scale.js` | 9,832 | `e299160c1db5b9b5` |
| `balance-scale.test.js` | 3,260 | `18d60ecff41e5566` |
| `circle-tools.js` | 12,255 | `298b0a3e73f2fe90` |
| `circle-tools.test.js` | 3,842 | `458c1ec1afe4c5d9` |
| `coord-plane.js` | 11,635 | `9af8d9734cb98007` |
| `coord-plane.test.js` | 4,516 | `62238f169083fde3` |
| `curriculum-core.js` | 52,440 | `213e91b37d634993` |
| `curriculum.css` | 32,490 | `ae07945483cba0ca` |
| `dist-builder.js` | 9,230 | `09aca521536cd6e4` |
| `dist-builder.test.js` | 3,911 | `0910cafcf6db26fc` |
| `net-fold-3d.js` | 546,173 | `b821900a338331a8` |
| `net-fold-geometry.js` | 5,495 | `9751f04a7ef274d3` |
| `net-fold-geometry.test.js` | 5,345 | `3f30d719a1e857b2` |
| `net-fold.js` | 12,321 | `940bdd29007a1c08` |
| `net-fold.test.js` | 7,044 | `aba29e98162242e1` |
| `singapore-math-6-hub.html` | 30,681 | `89e973c5040ab1b5` |
| `test-unit.js` | 4,235 | `760c86dcdd48f57f` |
| `theme-toggle.js` | 1,187 | `18c8994a2a613f0c` |
| `unit-01-whole-numbers-and-operations.html` | 63,352 | `443ff42414a1e5af` |
| `unit-02-fractions-and-decimals.html` | 158,690 | `6ecf325e1276148c` |
| `unit-03-ratio-and-rate.html` | 104,470 | `ef8a2e8750531acc` |
| `unit-04-percentage.html` | 88,283 | `49e7a23d1b3a61f1` |
| `unit-05-algebra.html` | 126,550 | `e69b255e64127503` |
| `unit-06-angles-and-figures.html` | 95,260 | `cf4c86453db0df3e` |
| `unit-07-circles.html` | 93,251 | `334ceaeb2412d562` |
| `unit-08-volume.html` | 84,222 | `457d3bb7fcf95e52` |
| `unit-09-data-and-statistics.html` | 104,003 | `81f5ba8fd9deabdc` |
| `unit-10-integers-and-coordinates.html` | 94,360 | `422c529caace9069` |
| `unit-template.html` | 5,860 | `65b0eff7c44c47f1` |
| `shared-world.svg` | 19,834 | `3df3d75f35ceb91b` |
| `shared-world-still.svg` | 17,634 | `b59ceea9f5d0eb8b` |
| `shared-world.js` | 924 | `7f3b43d3acd15e18` |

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

`npm install jsdom` once, then:

```
node test-unit.js unit-03-ratio-and-rate.html
```

Defaults to Unit 2 if no filename is given. The harness adapts to the lesson
count, so it works on a 10-day unit and a 20-day unit without editing. It
checks structural completeness of every lesson, CPA stage order, stage timings
against the lesson length, that a tool mounts on every day, and that every
mounted SVG carries a descriptive `aria-label`.
