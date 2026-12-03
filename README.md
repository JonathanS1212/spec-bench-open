# Open Spec Bench

A single-page tool for mechanical design specifications: fits, ISO tolerance grades, surface finish and process selection, interference-fit stress, tolerance stack-up, shrink-fit heating, preferred sizes, GD&T feature control frames and starting cutting data.

**→ [Open the tool](https://jonathans1212.github.io/spec-bench-open/)**

No build step, no dependencies beyond a webfont. Clone it and open `index.html`, or use the link above.

## What it holds

**All 34 classes of ANSI/ASME B4.1-1967 (R1987)** — RC1–RC9, LC1–LC11, LT1–LT6, LN1–LN3, FN1–FN5, 485 rows — and **the 20 preferred metric fits of B4.2-1978 (R1994)** across 28 basic sizes. Pick a class in the fit builder and it fills the four deviations for you; or type them in by hand for anything outside the tabulated set.

Everything else is computed from a published formula or is general engineering practice, and each card says which:

| Tag | Meaning |
| --- | --- |
| **B4.1 / B4.2** | Tabulated limits from the standard. |
| **computed** | Derived from a published formula — the ISO 286 tolerance unit and grade series, the Lamé thick-walled cylinder solution, thermal expansion, the rounded preferred-number series. |
| **practice** | General engineering practice: process capability, cutting speeds, title-block conventions. |

### Source and copyright

The fit tables come from *Machinery's Handbook*, 26th edition, "Dimensioning, Gaging, and Measuring", which reproduces ANSI/ASME B4.1-1967 (R1987) and B4.2-1978 (R1994) by permission of ASME.

**Those tables are the copyright of ASME, and the Handbook's of Industrial Press.** They appear here as an engineering study aid, not under any licence I can grant. The MIT licence on this repository covers the code I wrote, not the tabulated data. If you are specifying parts for anything that matters, buy the standard — it carries the application notes, the classes and sizes outside this set, and an authority this page does not have.

## What it does

**Search** — one query box over every value the tool holds: the ISO grade series, the H and h zones, preferred sizes, process capability, cutting data and expansion constants. A size, grade, material or process in any order — `50 IT7`, `H7 30`, `grinding`, `25`. A provenance card counts and attributes every dataset and states what is absent.

**Fit builder** — enter a basic size and four signed deviations; get hole and shaft limits, min and max clearance or interference, whether it is a clearance, transition or interference fit, a **shaft-in-bore cross-section** at both extremes, and a to-scale tolerance-zone diagram. The cross-section exaggerates the radial gap, states the factor on the figure, and compares the true gap to something physical, because a 25 µm clearance is invisible at honest scale.

**Stack-up** — a chain of contributors with directions, resolved three ways: worst case (the linear sum, which guarantees fit), statistical RSS (realistic in volume), and RSS × 1.5 (the usual hedge). Against a stated min and max it reports pass or fail by each method, how many sigma the nearest limit sits away, and predicted parts per million out of spec. A contributor table sorted by share of variance shows where tightening actually pays — halving a tolerance cuts its variance to a quarter, so the top row matters and the bottom rows cost money for nothing. A second card maps what the joint has to do onto which family of classes to look up, with the nearest ISO designation.

**IT grades** — computes any grade from IT5 to IT16 at any size to 500 mm from the ISO 286‑1 tolerance unit `i = 0.45·D^⅓ + 0.001·D` µm and the standard grade multipliers (IT7 = 16i, IT8 = 25i, …), using the geometric mean of the standard size band. Generates the full grade table, and gives exact limits for H holes and h shafts — the two cases where the fundamental deviation is zero by definition, so no lookup is needed.

**Process & finish** — enter a tolerance and a roughness; the processes that reach both are kept, ordered by cost tier. Plus starting speeds and feeds for twelve materials across turning, milling, drilling and reaming, with the failure mode for each material called out.

**Press-fit stress** — interface pressure, both members' stresses and deformations, with a δ₀+δᵢ = δ self-check and an optional design factor against the outer member's yield strength. Shrink-fit Δt from standard expansion coefficients.

**Preferred sizes** — rounds a calculated minimum up to a preferred size in metric, decimal inch or fractional inch, and shows what the second-choice series offers in between.

**GD&T** — a feature control frame builder that renders the frame and reads it back in words, flagging a missing datum on an orientation, location, profile or runout control and a spurious one on a form control.

## Verification

**The fit tables.** Every row satisfies the fit identity — minimum fit equals hole low minus shaft high, maximum equals hole high minus shaft low. Rows that did not reconcile were dropped rather than corrected: five of 490 for the inch tables, five of 560 for the metric.

The inch tables were cross-checked against two independent extractions of the same standard from other sources, by different methods: **316 overlapping rows matched exactly, none differed.** The class designations independently match two published symbol tables.

**The IT grade computation** was checked against ten published ISO 286-1 values across the size range:

```
18–30 IT7 → 20.9   (published 21)     80–120 IT11 → 217  (published 220)
18–30 IT9 → 52.3   (published 52)     120–180 IT7 → 40.3 (published 40)
30–50 IT7 → 25.0   (published 25)     250–315 IT9 → 129  (published 130)
50–80 IT8 → 46.4   (published 46)     400–500 IT10 → 249 (published 250)
```

Computed values sit within about 1 µm of the standard's tables, which round to convenient numbers.

**The stack-up statistics** use a normal CDF accurate to about 1×10⁻⁷ across z = 1 to 6; one-sided 3σ returns 1350.0 ppm against the published 1350. **The press-fit solution** reproduces a published worked example exactly.

**A caveat worth keeping.** The fit identity has a blind spot: reading every value in a cell the same wrong way preserves it. That happened once during extraction and passed the check. Spot-check anything that reaches a drawing.

## Testing

`smoke-test.js` loads the page in jsdom, fails on any runtime error and asserts every panel rendered. A syntax check cannot catch a deleted function; this can.

```
npm install jsdom
node smoke-test.js
```

## Scope and limits

- IT grades IT01 to IT4 use separate linear formulas and are not computed; sizes above 500 mm use an extended formula set that is not implemented.
- Only H and h limits are computed directly. Every other fundamental deviation (g, f, d, c, k, p, s, u …) must come from ISO 286.
- An implementation of the ISO 286 fundamental-deviation formulas agreed with only 16 of 22 published values — `c` was out by 15 µm, `d` by 5, `a` by 8 — so the generated deviations were discarded rather than shipped. On a 50 mm joint a 15 µm error is the difference between a running fit and a seized one.
- The hole is specified one grade coarser than the shaft in practice (an H7 hole takes a grade 6 shaft), which is why a CAD package offers f6, f7, g6 and h6 against H7. The preferred-fit table reflects this; do not pair H7 with h7.
- Locational clearance (LC) and location transition (LT) classes are described but not tabulated, for the same reason as the RC and FN classes.
- Cutting data gets you to a first cut, not a validated process. Use the tool maker's card for a specific insert or end mill.

**This is a design aid, not a checked drawing.** Verify anything that reaches a released print against the standard itself.

## Standards referenced

ANSI/ASME B4.1 and B4.2 (limits and fits, inch and metric), ISO 286‑1 (ISO system of limits and fits), ISO 3 and ISO 17 (preferred numbers), ASME Y14.5 and ISO 1101 (geometric dimensioning and tolerancing). This tool references these standards and implements their published formulas; it does not reproduce their tabulated data, and it is not affiliated with or endorsed by ASME, ISO or ANSI. Buy the standards.

## Licence

MIT — see [LICENSE](LICENSE).
