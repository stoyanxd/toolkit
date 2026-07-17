# Grading Helper (replaces Supplier Email (Groq))

**Date:** 2026-07-17
**Status:** Approved, ready for implementation planning

## Context

KIT's "Supplier Email (Groq)" page (`email-gen-groq.html`) duplicates the existing Gemini-powered Supplier Email Generator with no real differentiator for a portfolio audience ("same tool, different LLM" isn't compelling). It also currently ships with a real, unfixed styling bug: several of its classes (`.subtitle`, `.free-badge`, `.api-note`, `.generate-btn`, `.copy-btn`, `.result-title`, `.email-output`) were never defined in `styles.css` or the page's own inline styles, so its primary action is a bare unstyled HTML button (confirmed during the portfolio redesign's Task 14 review as a pre-existing, unrelated-to-migration defect).

Rather than fix the styling of a tool the user doesn't want, this spec replaces the page entirely with a **Grading Helper** — a rule-based condition-assessment tool that computes a standardized grade and a copy-ready listing description from a structured checklist. This fills a real gap (nothing in KIT currently helps standardize condition grading) and ties directly into the user's actual job (grading refurbished electronics), making it stronger portfolio material than a duplicate AI form.

## Goal

Replace `email-gen-groq.html` with `grading-helper.html`: a deterministic, offline, zero-API-key tool that takes a structured condition checklist and outputs (a) a grade matching Inventory Tracker's existing vocabulary exactly, and (b) an auto-generated, copy-ready condition description.

## Non-goals

- Not AI-powered — no Gemini/Groq API call, no API key field. This was an explicit decision (see design discussion): the site already has 3 AI tools (Email Generator, Supplier Email, Product Description) and doesn't need a 4th, and a rule-based tool matches Deal Scorer's existing pattern, works offline, and costs nothing per use.
- No integration with `localStorage`/Inventory Tracker beyond vocabulary matching — the grade text is designed to be manually copied into Inventory Tracker's condition field, not auto-synced. Auto-sync is a plausible future enhancement, out of scope here.
- No new shared design-system components — reuses `.pills`/`.pill`, `.card`, `.fields`, `.result-card`, `.btn-*`, `.error-box` etc. exactly as already defined in `styles.css`. Any genuinely new visual treatment (the grade badge, score breakdown) follows Deal Scorer's precedent of page-specific `<style>` rules the same way `deal-scorer.html` already does — not additions to the shared file.

## Design

### Rubric (4 scored dimensions, 25 points each, 100 max)

1. **Screen condition** — a `<select>`, matching Deal Scorer's use of selects/sliders for structured input:
   - Flawless → 25
   - Minor scratches, not visible when on → 18
   - Visible scratches or scuffs → 10
   - Cracked or damaged → 0

2. **Body/housing condition** — a `<select>`:
   - Like new → 25
   - Light wear → 18
   - Noticeable dents or scratches → 10
   - Heavy damage → 0

3. **Battery health %** — a slider (`input[type=range]`, 0–100, matching Deal Scorer's `.slider-row`/`.slider-val` pattern), score = `value / 100 * 25`, rounded.

4. **Functionality issues** — a multi-select set of `.pill` elements (reusing the exact `.pills`/`.pill` shared CSS classes, toggled via a `.pill.active` class on click, matching the tone/language pill pattern already used in `email-gen-general.html`). Options, each deducting points when selected: Battery/charging issue (−8), Screen touch issue (−8), Camera issue (−5), Speaker/mic issue (−4), Button/port issue (−4), Water damage history (−10, and forces a "For Parts" ceiling — see below). Base functionality score starts at 25 and these deductions subtract from it, floored at 0.

**"Still factory sealed, never used" checkbox**: when checked, disables/ignores the other four inputs and short-circuits directly to **Brand New Sealed**, skipping the scoring math entirely.

**Accessories included** — a separate multi-select `.pill` group (Original box, Charger, Cable, Manual/documentation) that does **not** affect the score, but is included in the generated description text. This matches how real-world grading separates condition from completeness.

### Grade mapping

Total score (0–100, sum of the 4 dimensions) maps to Inventory Tracker's exact existing vocabulary (`inventory.html`'s `#fCondition` select, verified: `Brand New Sealed`, `Grade A`, `Grade B`, `Grade C`, `For Parts`):

- Sealed checkbox checked → **Brand New Sealed** (bypasses scoring)
- "Water damage history" pill selected → **For Parts** (hard ceiling, regardless of numeric score — water damage is disqualifying in practice)
- 85–100 → **Grade A**
- 60–84 → **Grade B**
- 30–59 → **Grade C**
- 0–29 → **For Parts**

### Output

A `result-card` (matching the shared `.result-card`/`.result-header` classes) containing:
- A colored grade badge (reusing Deal Scorer's `.verdict-tag` pattern/coloring: green for Grade A/Brand New Sealed, amber for Grade B/C, red for For Parts)
- A numeric score display (0–100, or "—" for Brand New Sealed since it bypasses scoring) — reusing Deal Scorer's `.score-circle`/`.score-num` pattern
- An auto-generated description paragraph, template-assembled from the selected options, e.g.:
  > "Grade B — Screen shows minor scratches not visible when powered on. Light body wear from normal use. Battery health: 84%. Camera issue noted. Includes charging cable only."
- A **Copy** button (matching the existing `.btn-ghost` or a dedicated small button, styled — not the unstyled `.copy-btn` bug from the page being replaced) that copies the description text to the clipboard, using the same `navigator.clipboard.writeText` pattern already used in `email-gen-groq.html`'s (retired) `copyEmail()` and reusable as-is for this tool's `copyDescription()`.

### Description template logic

Plain string-concatenation template (no AI), assembled in this order: `"{Grade} — {screen clause}. {body clause}. Battery health: {n}%. {functionality issues, comma-joined, or 'No functional issues noted.'} {accessories clause, or 'No accessories included.'}"`. Each clause is a short fixed phrase keyed off the selected option (e.g., screen "Flawless" → "Screen is flawless with no visible wear"; "Cracked or damaged" → "Screen is cracked or otherwise damaged"). For "Brand New Sealed," skip the itemized clauses and use a fixed sentence: "Brand New Sealed — factory sealed, never used or opened."

### Page structure

- New file: `grading-helper.html`, following the exact shared-file-linking pattern established by the portfolio redesign (`<link rel="icon" href="favicon.svg">`, `<link rel="stylesheet" href="styles.css">`, `<script src="app.js" defer>`, sidebar/nav markup identical to sibling pages, `.card-title`/`.card-sub` header).
- Nav placement: **Calculators** section, positioned after Deal Scorer (both are non-AI rubric-scoring tools) — sidebar order becomes: Margin Calculator, Bulk Calculator, Deal Scorer, **Grading Helper**, Currency Converter.
- This requires updating the sidebar `<nav>` markup in **all 12 remaining pages** (11 other pages besides the new one) to: remove the `email-gen-groq.html` link, add the `grading-helper.html` link in the Calculators section.

### Removal of `email-gen-groq.html` and all references

Full removal, not just unlinking:
- Delete `email-gen-groq.html`.
- Remove its sidebar link from all other 11 pages (see above — done as part of adding the new link, one edit per page).
- Remove its tool card from `index.html`'s dashboard grid (the `.tool-card` entry linking to `email-gen-groq.html`, including its tag/description), and add a new tool card for `grading-helper.html` in its place (or adjacent, matching the dashboard's existing category grouping).
- Remove the `kit_groq_api_key` localStorage key reference — it only exists in the file being deleted, so this is automatic, but worth a final grep-verification that no other page references it (none currently do, per the codebase's structure — Groq's API key persistence was self-contained to that one page).
- Update `README.md`: remove the "Supplier Email (Groq)" row from the Tools table, remove `email-gen-groq.html` from the Project structure listing, add a new row/entry for the Grading Helper, remove the "Groq" mention from the Stack section if present (verify at implementation time).

## Testing / verification

No automated test framework (matches the project's established zero-dependency philosophy). Verification is the same pattern used throughout the portfolio redesign: `node --check`-equivalent syntax validation on the new page's inline script, plus manual browser verification via `serve.js` + Playwright — specifically: each `<select>`/slider/pill combination produces the expected score and grade (spot-check at least one case per grade tier, one case for Brand New Sealed, one case for the water-damage hard-ceiling override), the Copy button actually copies the generated text, and the sidebar nav update is spot-checked on a few pages (not exhaustively, since it's a mechanical, identical edit across pages — matching how the portfolio redesign's Phase 2 rollout tasks were verified).

## Decisions resolved during self-review

- **Where exactly do the scoring weights/thresholds live?** Inline in `grading-helper.html`'s own `<script>`, exactly like Deal Scorer's weights live inline in `deal-scorer.html` — no shared scoring module, consistent with the project's per-page-self-contained-script philosophy (only truly cross-page code lives in `app.js`).
- **Does the water-damage hard ceiling interact with the sealed checkbox?** No — the sealed checkbox, when checked, disables/hides the rest of the form (matching how a literally-sealed device has no observable condition to assess), so the water-damage override is only reachable when the sealed checkbox is unchecked. Implementation should visually disable (not just ignore) the scored fields when sealed is checked, to avoid a confusing UI where visible inputs don't affect the result.
