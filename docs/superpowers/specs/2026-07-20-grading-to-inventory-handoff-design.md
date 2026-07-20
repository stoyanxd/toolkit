# Grading Helper → Inventory Tracker Handoff

**Date:** 2026-07-20
**Status:** Approved, ready for implementation planning

## Context

KIT's Grading Helper (`grading-helper.html`) computes a standardized condition grade (matching Inventory Tracker's exact vocabulary: Brand New Sealed, Grade A, Grade B, Grade C, For Parts) and an auto-generated listing description, but its original spec explicitly scoped out any integration with Inventory Tracker — the description was designed to be manually copied elsewhere. This left a real workflow gap: a user grading an item still has to re-type the product name and re-select the same condition a second time in Inventory Tracker.

This feature closes that gap with a lightweight handoff: grade an item once, send it straight into Inventory's Add Item flow with the name and condition pre-filled.

## Goal

Add a "Send to Inventory" action to Grading Helper's result card that opens Inventory Tracker's existing Add Item modal with Product Name and Condition pre-filled from the grading session.

## Non-goals

- No pre-filling of Quantity or Buy Price — Grading Helper has no basis to compute or guess either value; both keep their existing Inventory Tracker defaults (Qty defaults to 1 already; Buy Price stays blank for manual entry).
- No two-way sync, no live connection between the pages, no "already added" tracking — this is a one-shot, one-directional handoff. If the user grades the same item twice and sends it twice, that's two independent Add Item flows, exactly as if they'd used the modal manually each time.
- No changes to Grading Helper's scoring/description logic, or to Inventory Tracker's CRUD logic (`saveItem`/`loadItems`/`saveItems`/`render`) — those are untouched.

## Design

### Grading Helper changes (`grading-helper.html`)

**New field:** an optional "Product Name" text input, placed above the existing "Still factory sealed" checkbox, styled with the shared `.field`/`label`/`input` classes already used elsewhere on the page (e.g. `<input type="text" id="productName" placeholder="e.g. iPhone 12 Pro 128GB"/>`). Optional — grading works exactly as today if left blank.

**Description personalization:** if `productName` is non-empty, the generated description is prefixed with the name, e.g. `"iPhone 12 Pro — Grade B — Screen has minor scratches..."` instead of just `"Grade B — Screen has minor scratches..."`. If blank, the description is unchanged from the current format (starts directly with the grade).

**New button:** a "Send to Inventory" button next to the existing "Copy" button in the result card's `.result-header` (reuse `.btn-ghost` styling, matching Copy's existing button class). Only meaningful once a grade has been calculated (the result card is already hidden until then, so no separate enable/disable state is needed — the button simply lives inside the already-conditional result card).

**Behavior on click:**
1. Read the current `productName` field value (trimmed) and the currently-displayed grade (from the same state `gradeItem()` already computed — the grade string, e.g. `"Grade B"` or `"Brand New Sealed"`).
2. Write `localStorage.setItem("kit_inventory_staged", JSON.stringify({ name: productName, condition: grade }))`.
3. Navigate: `window.location.href = "inventory.html"`.

No confirmation dialog, no toast on this page (the toast/confirmation happens on the Inventory Tracker side once the modal opens, matching how other cross-page actions in this app behave — e.g. Offer Builder's inventory picker doesn't confirm before navigating either).

### Inventory Tracker changes (`inventory.html`)

**On page load** (inside the existing initialization flow, alongside the current `render()` call at the bottom of the script): check `localStorage.getItem("kit_inventory_staged")`.

- If absent or fails to parse: do nothing (this is the normal case for every page load that isn't a handoff).
- If present and valid:
  1. Parse it: `{ name, condition }`.
  2. Call the existing `openModal()` function (no `editingId` argument, matching how the "+ Add Item" button already calls it for a new item).
  3. Set `document.getElementById("fName").value = staged.name || ""` and `document.getElementById("fCondition").value = staged.condition` (only if `staged.condition` is one of the five valid option values — if it doesn't match, leave the Condition select at its default rather than silently failing).
  4. `localStorage.removeItem("kit_inventory_staged")` — immediately, so a page refresh or a later normal visit to Inventory Tracker never re-opens the modal from a stale staged value.

This runs once per handoff, is idempotent from the user's perspective (nothing happens on subsequent normal loads), and requires no changes to `saveItem()`, `loadItems()`, `saveItems()`, or `render()` — it only pre-fills form fields before the user reviews and saves as normal (the existing "Please enter a product name" validation in `saveItem()` still applies if the user clears the pre-filled name and tries to save blank).

### Data contract

`localStorage` key `kit_inventory_staged`, JSON value `{ "name": string, "condition": string }`. `condition` must be one of: `Brand New Sealed`, `Grade A`, `Grade B`, `Grade C`, `For Parts` (Inventory Tracker's exact `#fCondition` option text) for the pre-fill to take effect; Grading Helper only ever writes one of these five exact strings, since they're the same literal grade strings its own scoring logic already produces.

## Testing / verification

No automated test framework (matches the project's established zero-dependency philosophy). Verification is the same pattern used throughout this project: `node --check`-style syntax validation on both pages' inline scripts, plus manual browser verification via `serve.js` + Playwright — specifically: grade an item with a product name filled in, click "Send to Inventory," confirm navigation to `inventory.html`, confirm the Add Item modal opens automatically with the correct name and condition pre-filled, save it, and confirm it appears correctly in the inventory table. Also verify the no-name case (blank product name field, grade, send — Inventory modal opens with condition pre-filled and name blank) and the "grade twice, send twice" case (staged value correctly reflects only the most recent grading, not a stale earlier one).

## Decisions resolved during self-review

- **What if the user lands on `inventory.html` directly (not via the handoff) while a stale staged value exists from a much earlier, abandoned grading session?** The modal would open unexpectedly. This is an accepted edge case: staged values are cleared immediately after use (not after a timeout), so the only way a stale value could exist is if the user graded an item, then closed the tab or navigated elsewhere instead of clicking "Send to Inventory" again — but since staging only happens on button click (not automatically), this scenario can't actually occur. No fix needed; the design is already safe by construction.
- **Does the new Product Name field change Grading Helper's existing scoring/grade-threshold logic in any way?** No — explicitly confirmed non-goal. The field is purely cosmetic (description prefix) and a handoff-data source; it has zero effect on the point totals, thresholds, or grade string computation already implemented and reviewed.
