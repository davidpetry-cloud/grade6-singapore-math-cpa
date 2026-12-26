# Grade 6 Singapore Math (CPA) — project rules

Read this before touching anything. It is the contract, not a summary.

## What this is

A full-year Grade 6 mathematics curriculum built on the Singapore Math CPA
(Concrete → Pictorial → Abstract) approach. Ten units, 36 weeks, full daily
lesson plans. Flat folder, no build step, no server — the HTML files open
straight from disk.

## Layout

```
singapore-math-6-hub.html    year overview, pacing bar, unit index — SOURCE OF TRUTH
curriculum.css               all styling: tokens, layout, tool styles
curriculum-core.js           lesson renderer + 7 shared manipulatives
unit-template.html           start here for a new unit
test-unit.js                 jsdom harness, parameterised by filename
number-tricks.html           extra page: 13 number tricks with reasons (number-tricks.js draws it; pictures use theme variables, so dark mode is real)
MANIFEST.md                  checksums + unit status snapshot
unit-01-…html, unit-02-…html
shared-world.svg             footer mark, animated (hub only); holds still with reduce motion
shared-world-still.svg       footer mark, still (unit pages)
shared-world.js              Play/Pause button for the hub's mark, which rests until played (WCAG 2.2.2); stores nothing
```

Everything stays in one folder. Links and shared assets break otherwise.

## Building a new unit

1. Copy `unit-template.html` to `unit-NN-slug.html`.
2. Fill the header block: title, framing sentence, the four facts.
3. Set `window.UNIT` — number, minutes, day-to-tools map.
4. Write `window.LESSONS`, one object per instructional day.
5. Flip `ready:true` on the matching entry in the hub's `UNITS` array and
   confirm `file` matches the filename.
6. Run the test harness. Do not ship on a failure.
7. Regenerate `MANIFEST.md` checksums and bump the bundle version.

## Shared tools (in curriculum-core.js)

`placeValue` · `rounding` · `shift` · `stepper` · `power` · `barModel` ·
`factors`

## Unit-specific tools already built

In `curriculum-core.js` (promoted when a second unit reused them):
`decimalGrid` · `rateLine`

Still unit-local: `balanceScale` in unit-05 (also shipped as `balance-scale.js`); `angleChase` in unit-06 (also shipped as `angle-chase.js`); `circleUnroll` and `circleWedges` in unit-07 (also shipped as `circle-tools.js`); `netFold` in unit-08 (loaded from `net-fold.js`, not inlined, with its 3D fold preview `net-fold-3d.js` and maths `net-fold-geometry.js`; see `docs/3d-tools.md`); `distBuilder` in unit-09 (also shipped as `dist-builder.js`); `coordPlane` in unit-10 (also shipped as `coord-plane.js`) and `integerLine` in unit-10 (loaded from `integer-line.js`, not inlined)

Still unit-local, in unit-02: `fractionModel` · `fractionDivide`

A day can open a tool in one of its modes: `"integerLine:moves"` in `UNIT.tools`
passes `moves` as the tool's second argument.

**Drawings are laid out at the width they get** (one drawing unit = one screen
pixel): read `room(svg)`, set the viewBox from it, redraw on the svg's `fit` event,
and never use text under 13. A fixed viewBox shrinks its text on a phone.
Anything a tap can do, a typed value and a button can do too, and every tool that
collects marks has Undo.

Reuse before rebuilding. If a third unit needs one of these, promote it into
`curriculum-core.js` rather than copying it a second time.

Add new ones via `window.__EXTRA_TOOLS__` / `window.__EXTRA_NAMES__`, declared
BEFORE the `curriculum-core.js` tag. Reuse the shared classes (`.tool`, `.ctl`,
`.btn`, `.stage-area`, `.out`, `.note`, `.picker`) so no new CSS is needed.

## Design principles

**Readability comes first.** Learners are usually about 12 years old, and
teachers read these pages aloud and on projectors. When a design choice
trades looks against readability, readability wins.

- Body text is Lexend (research-backed for reading fluency); headings are
  Fraunces. Do not reintroduce a font whose zero is slashed or dotted —
  the Atkinson Hyperlegible family slashes it, which was rejected.
- Contrast: WCAG AA minimum (4.5:1) for every text/background pair, in both
  light and dark themes. Use the `-text` colour tokens for coloured text.
- Never fill a badge with `--ink`/`--ink-2`/`--ink-3` under white text: those
  tokens flip light in dark mode. Use `--header-bg`.
- Light theme is warm sandstone, never bright white: page `--paper` #EBE1CF,
  cards `--card` #F2E9DA. White is for print only.
- **Tools have true light and dark versions.** Drawings use the `--d-` colours in
  `curriculum.css`, never a hex value (`tool-colours.test.js`), so they change
  the moment the theme does. A new colour needs a light and a dark value. Print
  always gets the light set.
- Coloured text in tool drawings goes through `tx()`, which swaps a fill colour
  for its `-text` twin so labels pass 4.5:1. Text on a filled shape is `--d-on`;
  on an `--ink-2` button it is `--on-ink`. Both flip with the theme.
- Lines a reader has to follow, such as gridlines, need 3:1 against the
  drawing's background (`--d-grid`). Numbers that sit on a gridline get an outline
  in that background colour, `--d-ground` (`paint-order="stroke"`). Labels in `--d-on` sit only on fills
  that give them 4.5:1 (the `-text` twins, `--bar-2` to `--bar-4`).
- Sizes follow Apple's Human Interface Guidelines (a point is a CSS pixel):
  body text 17px (`html{font-size:106.25%}`, so 1rem = 17px and the reader's
  own browser text size still applies); nothing under 12.5px, this project's
  floor for children and projectors; pages still work with text at 200%.
- Touch targets 44px by default, never under 28px. A few phone-only grids
  (hub year tiles, the place-value +/− buttons, the net-fold grid) sit between
  28 and 44px so the whole grid fits on screen.
- With reduce motion on, movement becomes a fade: anything that would slide,
  zoom or scale fades in place or changes at once (end of `curriculum.css`).
- Primary controls are larger than body text.
- Verify by rendering, not by reading specs.

## Non-negotiables

- **CPA order holds.** Concrete means a physical object in a student's hands.
  If a stage can't be done with materials, it is not the concrete stage.
- **Every SVG gets a descriptive `aria-label`** carrying the same information
  as the drawing, matching the lesson's "say the picture aloud" script.
- **Reduced motion is respected.** Check
  `window.matchMedia("(prefers-reduced-motion: reduce)").matches` before
  animating.
- **Nothing moves by itself.** Motion starts when someone asks for it.
- **Every day has an address** (`unit-….html#day-7`). A new lesson moves focus to
  its heading, and the page title names the day (`navigation.test.js`).
- **Guided answers start hidden,** because the page may be projected; print shows
  them all.
- **Colour is never the only cue.** Pair it with labels, patterns, or length.
  Guide lines drawn over mixed backgrounds must pick their stroke by what they
  sit on — a white line vanishes on unshaded paper. This has bitten us once.
- **Access notes are per-lesson**, naming the channel (touch, vision, hearing,
  language, attention, motor, memory). Never a boilerplate paragraph.
- **Mastery criteria are specific.** `crit` names the signal that triggers
  reteaching, not just a score.
- **A wrong answer inside a teaching tool is worse than no tool.** Every
  computed result a tool displays must be asserted in the test harness.
- **Work every problem before it ships.** Each question must have an answer and
  read only one way: "6 times as many, and 350 more" can mean two things; "6 times
  as many. That is 350 more" can't. Add puzzles to `problem-checks.test.js`.
- **US spelling and words** on every page and in every tool: labeled, liter, meter,
  center, color, recognize, practice; gas, zero, graph paper, points (not marks),
  "show your work", "groups of". ( ) are "parentheses"; a "bracket" is a
  line drawn over part of a number line or plot. `problem-checks.test.js` checks for the common
  British forms.
- **A tool never quietly changes the number someone typed.** Give every number
  box true `min`, `max` and `step` limits; the shared check in
  `curriculum-core.js` (`guardNumbers`) then explains the limit in plain words
  and holds the answer until the number fits. If a drawing can't show the whole
  amount, the tool says so.

## Voice

Teacherly and specific. Scripts read like a person talking, not a lesson-plan
template. Warm-ups surface a misconception rather than rehearse a skill.
`watch` names the actual error and what to do about it. No filler, no
"students will enjoy" padding. Reasoning questions ask for explanation, not
another calculation.

## Testing

```
npm ci                 # once: jsdom, plus three and esbuild for the 3D tools
node test-unit.js unit-03-ratio-and-rate.html
npm test               # the fold maths, netFold, every tool's number checks, and the Unit 8 page
```

Adapts to lesson count. Checks structural completeness of every lesson, CPA
stage order, stage timings against lesson length, that a tool mounts on every
day, and that every mounted SVG carries a descriptive aria-label.

Add assertions for any new tool's arithmetic before shipping it.

## Per-unit scope

The hub's `UNITS` array owns title, days, weeks, standards, filename and colour
— read it, don't duplicate it here. What follows is the pedagogical scope that
the hub doesn't carry: how to split the days, which tools apply, what the
concrete stage uses, and which contexts to lean on.

Treat the day splits as a starting proposal, not a mandate. If a strand needs
an extra day, take it from review — but never from the concrete stage.

**Reasoning sections.** Nearly every lesson in Units 2-10 carries a
"Reason it out" worksheet section, lettered C or D depending on how many
sections precede it, so it looks inconsistent when grepping for one letter.
It is not. Lessons with a different closing section (Unit 1 days 9-10 ask
"which method and why" in context) are deliberate. Count by title, not letter.

### Unit 3 — Ratio & Rate (15 days)

- Days 1–4 ratio language, part-part vs part-whole, notation, simplest form
- Days 5–8 equivalent ratios and ratio tables, scaling up and down
- Days 9–12 rate, unit rate, better-buy comparison, speed
- Days 13–14 comparison bar models for two- and three-term ratio problems
- Day 15 review stations and assessment

Tools: `rateLine` (built, in `rate-line.js` — inline it via `__EXTRA_TOOLS__`),
plus `barModel` comparison mode.
Concrete: two-colour counters or linking cubes grouped into equal sets;
measuring cups for the mixing contexts.
Contexts: recipes, unit price, speed, paint mixing.
**6.RP.A.3a is in scope** — ratio tables belong here, not in Unit 4. Percent
(6.RP.A.3c) is explicitly Unit 4; do not pull it forward.

### Unit 4 — Percentage (15 days)

- Days 1–3 percent as a rate per hundred, built on Unit 2's hundredths grid
- Days 4–6 converting percent, fraction and decimal
- Days 7–9 finding a percent of a quantity
- Days 10–11 finding the whole given a part
- Days 12–14 percent increase and decrease, discount, tax, tip
- Day 15 review and assessment

Tools: `decimalGrid` and `rateLine` (both second use — promote to core here),
plus `barModel`.
Concrete: hundredths grids, hundred-bead strings, price tags.
Contexts: discounts, tips, test scores, population change.
Percent is a rate per hundred — say so and reuse Unit 3's line rather than
teaching it as a fresh idea.

### Unit 5 — Algebra (20 days) — Opus

- Days 1–3 letters as unknowns, writing expressions from words
- Days 4–6 evaluating by substitution
- Days 7–9 equivalent expressions, distributive property, collecting like terms
- Days 10–13 one-step equations across all four operations
- Days 14–16 inequalities and solution sets on a number line
- Days 17–19 word problems to equations via bar model
- Day 20 review and assessment

New tool needed: a balance model — an equation as a pan balance where the same
operation must be applied to both sides, and the balance visibly tips when it
isn't. This is the unit's central image; budget design time for it.
Concrete: pan balance, cups-and-counters (cup = the unknown), algebra tiles.
Contexts: age puzzles, perimeter, cost totals.

### Unit 6 — Angles & Geometric Figures (13 days) — resolved Sep 2026

The 6.G.A.3 coordinate-plane strand moved to Unit 10, which grew from 10 to 13
days to absorb it. Unit 6 now covers angle and area reasoning only.

- Days 1–3 angles on a line and at a point, vertically opposite
- Days 4–6 triangle angle sum, triangle types
- Days 7–9 quadrilateral angle sum; parallelogram, trapezoid, rhombus properties
- Days 10–12 area of triangles and parallelograms by decomposition
- Day 13 review and assessment

New tool: `angleChase` — reveals one reasoning step at a time, in the shape of
`stepper` (Unit 1). Each step names the rule that justifies it (angles on a
line, vertically opposite, triangle sum, quadrilateral sum) rather than just
producing the missing angle.
Concrete: protractors, torn-triangle angle sum (tear the corners, line them
up), geoboards.

### Unit 7 — Circles (13 days) — Opus

Shipped at 13 days, not the 15 originally planned below — semicircle
perimeter absorbed into day 7 and composite/part-circle problems compressed
into days 11–12 rather than getting two days each. Fixed 2026-09-16 after the
hub and this file both still advertised 15.

- Day 1 centre, radius, diameter, naming and notation
- Days 2–3 measuring real circles and deriving π
- Days 4–6 circumference: calculating it, working backwards, real contexts
- Day 7 perimeter of semicircles and part-circles
- Days 8–9 deriving and calculating the area of a circle by wedge rearrangement
- Day 10 choosing between area and circumference
- Days 11–12 area of part-circles, multi-step composite problems
- Day 13 review and assessment

**Corrected from the earlier model table, which said Sonnet.** Two genuinely
new visuals are needed: unrolling a circumference against its diameter to show
π, and cutting a circle into wedges that rearrange into a near-parallelogram to
derive the area. Neither is reachable with existing tools.
Concrete: circular lids and tins, string, measuring tape, paper circles to cut.
The measuring must be real — a table of hand-measured C and d, with the scatter
in the results discussed rather than tidied away, is the whole point of days 4–6.

### Unit 8 — Volume of Solids (15 days)

- Days 1–3 volume by counting unit cubes, then the formula
- Days 4–6 fractional edge lengths (leans on Unit 2)
- Days 7–9 nets and how they fold
- Days 10–12 surface area from nets
- Days 13–14 capacity and real containers
- Day 15 review and assessment

Tools: `power` for the cube-building. Nets got a 3D fold preview (decided by
David, 2026-10-16, built on Opus): `netFold` now folds the net up in Three.js
after "Fold it". Real 3D is allowed only inside geometry tools like this one;
the standard, decision log and roadmap are in `docs/3d-tools.md`. Rebuild the
bundle with `npm run build:3d` after editing `src/net-fold-3d.js`.
Concrete: unit cubes, nets printed to cut and fold, measuring jugs and boxes.
Nets must be physically folded. A net that is only ever a picture defeats the
concrete stage.

### Unit 9 — Data Analysis & Statistics (15 days) — Opus

- Days 1–3 statistical questions and what makes a question statistical
- Days 4–6 dot plots
- Days 7–9 histograms and the effect of bin width
- Days 10–12 mean, median, mode
- Days 13–14 spread, and choosing a measure that fits the shape
- Day 15 review and assessment

New tool needed: a distribution builder — add or drag data points and watch the
dot plot, histogram and summary measures update together. Changing bin width
must visibly change the story the histogram tells; that is the lesson of days
7–9 and it cannot be made with a static image.
Concrete: sticky notes or cubes built into a physical dot plot on the wall,
using data the class generates about itself.

### Unit 10 — Negative Numbers & the Coordinate Plane (13 days) — grown Sep 2026

Absorbed the 6.G.A.3 strand from Unit 6 (see that section) — polygons on the
coordinate plane, so it can build on both integers and geometry in one pass.

- Days 1–2 integers in context: temperature, elevation, balance
- Days 3–4 the number line, ordering and comparing
- Days 5–6 absolute value as distance from zero
- Days 7–8 the coordinate plane, all four quadrants
- Day 9 distance between points, reflections across an axis
- Days 10–11 polygons on the coordinate plane: plotting vertices, finding side
  lengths and areas from coordinates
- Day 12 composite problems mixing integers, distance and polygon area
- Day 13 review and assessment

New tool likely: an interactive coordinate plane for plotting, reflecting,
measuring distance, and outlining a polygon from its vertices.
Concrete: a floor-taped number line students walk along, thermometers, a
floor-sized coordinate grid.

## Tool promotion rule

A unit-specific tool used by a second unit gets promoted into
`curriculum-core.js` rather than copied. `decimalGrid` and `rateLine` were
promoted when Unit 4 reused them; they live in the `__PROMOTED__` IIFE near the
bottom of the core, kept in their own scope so their helpers cannot collide
with the core's. Promote `fractionModel` when any later unit reuses it.

Promoting has a side effect worth knowing: `UNIT.tools` set to `"all"` used to
mount every tool in the registry, which meant Unit 1's review day started
offering a rate line. The core now resolves `"all"` to the union of the tools
that unit's own day map lists, so a review station never offers a tool from a
later unit. If a review day mounts nothing, check the day map is populated.

## Model guidance

Units needing a genuinely new pedagogical visual are worth Opus. Units reusing
existing tools are template work; Sonnet handles them well.

| unit | model | why |
|---|---|---|
| 03 | done | built in chat |
| 04 | done | built in chat |
| 05 | done | built in chat |
| 06 | done | built in chat |
| 07 | done | built in chat |
| 08 | done | built in chat on Opus; nets did need a fold tool |
| 09 | done | tool built on Opus, lessons written on Sonnet |
| 10 | done | built in chat |

Design a new tool in chat on Opus, test it, then let Sonnet write the lessons
against the finished tool. That split has worked twice now.

One unit per session. Unit files are large and carrying two degrades output
before the second is finished.

## Commits

One commit per unit, message `unit NN: <topic>`. Tool fixes and content edits
get their own commits so `git log --oneline` stays readable as a build history.


## Status: complete

All ten units built and tested — 149 instructional days, 259 test assertions, zero failures. `fractionModel` and `fractionDivide` (unit-02) remain the only tools never reused by a second unit, so they were never promoted into core; that's fine and matches the promotion rule as written.

## Security

This follows David's Security Standard (step 1: documentation only). **Project type: Static website (math curriculum, GitHub Pages).**

The principle: layered security, stronger than most people think necessary, and invisible to users: no extra steps unless they truly protect someone. Integrity is the point: what people receive must be exactly what was sent (order a TV, get a TV, not an inflatable unicorn pool toy).

### Layer 1: every project

- **Accounts:** passkeys (phishing-resistant) on GitHub and Google; no SMS codes.
- **Repository:** `main` is protected from force-push and deletion (a ruleset); secret scanning and push protection are on; Dependabot is on; private vulnerability reporting is on. David changes these settings; Claude can't, so flag it if one looks off.
- **Process:** every change goes on a branch with a draft pull request. Nothing merges without David's clear yes. Tools and sessions get least-privilege access. Never commit secrets or personal data.
- **Integrity:** what people receive must be exactly what was sent. Pin dependencies with lockfiles, verify downloads against checksums, add no unreviewed third-party code, and keep automated checks so a protection can't silently disappear. No QR codes in printed material; use a short, readable address instead.
- **Privacy:** collect nothing that isn't needed. No tracking or analytics by default. Follow children's-data rules for anything students may use.
- **No sensitive information:** nothing exploitable goes into code, pages, comments, docs, commit messages or pull request text: no personal emails, phone numbers or home addresses; no account names beyond the public GitHub handle; no secrets, tokens or passwords; no internal hostnames, server paths, local file paths or environment details; no software or version banners, debug output or stack traces; no lists of connected services or accounts; no notes about where defences are weak; no `claude.ai/code/session` links. Error messages shown to users stay generic. Commits use the GitHub noreply address. Security notes describe what is protected, not how to get around it.
- **Before building:** list the security layers in the plan.

### Layer 2: websites

- A strict Content-Security-Policy: `default-src 'none'`, then allow only `'self'` for what the page needs; `base-uri 'none'`; `form-action 'none'` unless a form is needed; `upgrade-insecure-requests`.
- No third-party scripts, fonts or trackers. Self-host them.
- HTTPS enforced.
- Referrer policy `no-referrer` or `strict-origin`.
- A `/.well-known/security.txt` file.
- An automated check that every page keeps the policy.

How to report a problem privately: see `SECURITY.md`.
