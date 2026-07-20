# Grading Helper → Inventory Tracker Handoff Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "Send to Inventory" action to Grading Helper that opens Inventory Tracker's existing Add Item modal with Product Name and Condition pre-filled from the grading session, via a one-shot localStorage staging key.

**Architecture:** Grading Helper gains an optional Product Name field and a "Send to Inventory" button that writes `{name, condition}` to `localStorage["kit_inventory_staged"]` and navigates to `inventory.html`. Inventory Tracker, on load, checks for that key, opens its existing `openModal()` flow pre-filled, and immediately clears the key. No shared files touched, no changes to either page's core CRUD/scoring logic.

**Tech Stack:** Vanilla HTML/CSS/JS, no build step, no dependencies. Verification via `node --check`-style syntax validation plus manual browser testing through `serve.js` + Playwright MCP tools (no automated test framework exists or is being introduced, matching this project's established pattern).

## Global Constraints

- Zero dependencies, no build step, no framework — vanilla HTML/CSS/JS only.
- Do not modify `styles.css` or `app.js` — reuse existing shared classes (`.field`, `label`, `input`, `.btn-ghost`, `.btn-accent`, `.result-actions`) exactly as already defined.
- Condition string written by Grading Helper must be one of exactly: `Brand New Sealed`, `Grade A`, `Grade B`, `Grade C`, `For Parts` — these are literally the same strings Grading Helper's own `gradeItem()` already produces in `#gradeTag`, so no new vocabulary is introduced.
- No changes to Grading Helper's scoring math/thresholds (`gradeItem()`'s point totals) or to Inventory Tracker's CRUD functions (`loadItems`, `saveItems`, `saveItem`, `render`, `editItem`, `deleteItem`) — this feature only pre-fills form fields before the user reviews and saves.
- No two-way sync, no "already added" tracking — one-shot, one-directional handoff (see spec's Non-goals).
- Every commit uses the existing git repo — create new commits per task, never amend.
- No automated test framework. Verification is `node --check`-style syntax validation plus manual browser verification via `serve.js` + Playwright MCP tools, with exact expected values per scenario — the project's established pattern.

---

### Task 1: Grading Helper — Product Name field, description prefix, Send to Inventory

**Files:**
- Modify: `grading-helper.html`

**Interfaces:**
- Consumes: nothing new from other files.
- Produces: `localStorage` key `kit_inventory_staged`, JSON shape `{"name": string, "condition": string}`, written only when the user clicks "Send to Inventory". This is the contract Task 2 (Inventory Tracker) reads.

- [ ] **Step 1: Add the Product Name field.** In `grading-helper.html`, find:

```html
<div class="card">
  <div class="card-title">Grading Helper</div>
  <div class="card-sub">Check off condition flaws — get a standardized grade and a copy-ready listing description.</div>

  <div class="sealed-row">
```

Replace with:

```html
<div class="card">
  <div class="card-title">Grading Helper</div>
  <div class="card-sub">Check off condition flaws — get a standardized grade and a copy-ready listing description.</div>

  <div class="field" style="margin-bottom:18px">
    <label>Product Name (optional)</label>
    <input type="text" id="productName" placeholder="e.g. iPhone 12 Pro 128GB"/>
  </div>

  <div class="sealed-row">
```

- [ ] **Step 2: Add the Send to Inventory button.** Find:

```html
<div class="result-card" id="resultCard">
  <div class="result-header">
    <div class="result-label" id="resultLabel">Condition Grade</div>
    <button class="btn-ghost" onclick="copyDescription()">Copy</button>
  </div>
```

Replace with:

```html
<div class="result-card" id="resultCard">
  <div class="result-header">
    <div class="result-label" id="resultLabel">Condition Grade</div>
    <div class="result-actions">
      <button class="btn-ghost" onclick="copyDescription()">Copy</button>
      <button class="btn-accent" onclick="sendToInventory()">Send to Inventory</button>
    </div>
  </div>
```

- [ ] **Step 3: Capture the product name and prefix both description branches.** In the `<script>` block, find:

```js
  function gradeItem() {
    document.getElementById("errorBox").classList.remove("visible");

    var circle  = document.getElementById("gradeCircle");
    var numEl   = document.getElementById("gradeNum");
    var subEl   = document.getElementById("gradeSubLabel");
    var tag     = document.getElementById("gradeTag");
    var descBox = document.getElementById("descBox");

    if (document.getElementById("sealed").checked) {
      numEl.textContent = "✓";
      subEl.textContent = "SEALED";
      circle.style.borderColor = "#3fb950";
      circle.style.background  = "rgba(63,185,80,0.06)";
      numEl.style.color        = "#3fb950";
      tag.textContent   = "Brand New Sealed";
      tag.style.cssText = "background:rgba(63,185,80,0.1);color:#3fb950;border:1px solid rgba(63,185,80,0.25);font-size:0.9rem;font-weight:600;padding:6px 18px;border-radius:20px;margin-bottom:20px";
      descBox.textContent = "Brand New Sealed — factory sealed, never used or opened.";
      document.getElementById("resultCard").classList.add("visible");
      document.getElementById("resultCard").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
```

Replace with:

```js
  function gradeItem() {
    document.getElementById("errorBox").classList.remove("visible");

    var circle  = document.getElementById("gradeCircle");
    var numEl   = document.getElementById("gradeNum");
    var subEl   = document.getElementById("gradeSubLabel");
    var tag     = document.getElementById("gradeTag");
    var descBox = document.getElementById("descBox");
    var productName = document.getElementById("productName").value.trim();

    if (document.getElementById("sealed").checked) {
      numEl.textContent = "✓";
      subEl.textContent = "SEALED";
      circle.style.borderColor = "#3fb950";
      circle.style.background  = "rgba(63,185,80,0.06)";
      numEl.style.color        = "#3fb950";
      tag.textContent   = "Brand New Sealed";
      tag.style.cssText = "background:rgba(63,185,80,0.1);color:#3fb950;border:1px solid rgba(63,185,80,0.25);font-size:0.9rem;font-weight:600;padding:6px 18px;border-radius:20px;margin-bottom:20px";
      descBox.textContent = (productName ? productName + " — " : "") + "Brand New Sealed — factory sealed, never used or opened.";
      document.getElementById("resultCard").classList.add("visible");
      document.getElementById("resultCard").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
```

- [ ] **Step 4: Prefix the non-sealed description too.** Find:

```js
    var parts = [
      grade + " —",
      SCREEN_CLAUSES[screenVal] + ".",
      BODY_CLAUSES[bodyVal] + ".",
      "Battery health: " + batteryPct + "%.",
      issueTexts.length ? issueTexts.join(", ") + "." : "No functional issues noted.",
      accTexts.length ? "Includes " + accTexts.join(", ") + "." : "No accessories included."
    ];
```

Replace with:

```js
    var parts = [
      (productName ? productName + " — " : "") + grade + " —",
      SCREEN_CLAUSES[screenVal] + ".",
      BODY_CLAUSES[bodyVal] + ".",
      "Battery health: " + batteryPct + "%.",
      issueTexts.length ? issueTexts.join(", ") + "." : "No functional issues noted.",
      accTexts.length ? "Includes " + accTexts.join(", ") + "." : "No accessories included."
    ];
```

- [ ] **Step 5: Add the `sendToInventory()` function.** Find:

```js
  function copyDescription() {
    var text = document.getElementById("descBox").textContent;
    if (!text) return;
    navigator.clipboard.writeText(text);
    var btn = document.querySelector(".result-header .btn-ghost");
    var original = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(function() { btn.textContent = original; }, 2000);
  }
```

Replace with:

```js
  function copyDescription() {
    var text = document.getElementById("descBox").textContent;
    if (!text) return;
    navigator.clipboard.writeText(text);
    var btn = document.querySelector(".result-header .btn-ghost");
    var original = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(function() { btn.textContent = original; }, 2000);
  }

  function sendToInventory() {
    var productName = document.getElementById("productName").value.trim();
    var grade = document.getElementById("gradeTag").textContent;
    localStorage.setItem("kit_inventory_staged", JSON.stringify({ name: productName, condition: grade }));
    window.location.href = "inventory.html";
  }
```

- [ ] **Step 6: Verify syntax**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('grading-helper.html', 'utf8');
const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let m, i = 0, failed = false;
while ((m = re.exec(html))) {
  if (/src=/i.test(m[1])) continue;
  i++;
  try { new Function(m[2]); } catch (e) { console.error('Block ' + i + ':', e.message); failed = true; }
}
if (failed) process.exit(1);
console.log('OK, ' + i + ' inline block(s) checked');
"
```
Expected: `OK, 1 inline block(s) checked`, exit code 0.

- [ ] **Step 7: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools, navigate to `http://localhost:5173/grading-helper.html`:
1. Console messages at `error` level — expect zero errors.
2. Fill Product Name = `iPhone 12 Pro`, set Screen = "Flawless", Body = "Like new", Battery = 100, no issues/accessories. Click "Calculate Grade". Confirm `#descBox` text starts with `iPhone 12 Pro — Grade A — Screen is flawless...`.
3. Confirm the result header now shows both "Copy" and "Send to Inventory" buttons.
4. Clear the Product Name field, click "Calculate Grade" again. Confirm `#descBox` text now starts with `Grade A —` (no name prefix, no stray leading dash/space).
5. Do NOT click "Send to Inventory" yet in this step (that's verified end-to-end in Task 3, together with Inventory Tracker's side).

Stop the server after verifying.

- [ ] **Step 8: Commit**

```bash
git add grading-helper.html
git commit -m "Add product name field and Send to Inventory action to Grading Helper"
```

---

### Task 2: Inventory Tracker — apply staged item on load

**Files:**
- Modify: `inventory.html`

**Interfaces:**
- Consumes: `localStorage` key `kit_inventory_staged` (produced by Task 1's `sendToInventory()`), JSON shape `{"name": string, "condition": string}`.
- Produces: nothing new for other files — this is the terminal end of the handoff.

- [ ] **Step 1: Add the staged-item handler.** In `inventory.html`, find the end of the `<script>` block:

```js
  document.getElementById("modalOverlay").addEventListener("click", function(e) {
    if (e.target === this) closeModal();
  });

  render();
</script>
```

Replace with:

```js
  document.getElementById("modalOverlay").addEventListener("click", function(e) {
    if (e.target === this) closeModal();
  });

  function applyStagedItem() {
    var raw = localStorage.getItem("kit_inventory_staged");
    if (!raw) return;
    localStorage.removeItem("kit_inventory_staged");
    var staged;
    try { staged = JSON.parse(raw); } catch (e) { return; }
    var validConditions = ["Brand New Sealed", "Grade A", "Grade B", "Grade C", "For Parts"];
    openModal();
    document.getElementById("fName").value = staged.name || "";
    if (staged.condition && validConditions.indexOf(staged.condition) > -1) {
      document.getElementById("fCondition").value = staged.condition;
    }
  }

  render();
  applyStagedItem();
</script>
```

- [ ] **Step 2: Verify syntax**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('inventory.html', 'utf8');
const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let m, i = 0, failed = false;
while ((m = re.exec(html))) {
  if (/src=/i.test(m[1])) continue;
  i++;
  try { new Function(m[2]); } catch (e) { console.error('Block ' + i + ':', e.message); failed = true; }
}
if (failed) process.exit(1);
console.log('OK, ' + i + ' inline block(s) checked');
"
```
Expected: `OK, 1 inline block(s) checked`, exit code 0.

- [ ] **Step 3: Verify in isolation (no staged key present — the normal case).** Run: `node serve.js` (background). Using the Playwright MCP tools, navigate to `http://localhost:5173/inventory.html` with `localStorage` cleared of `kit_inventory_staged` (confirm via `localStorage.getItem("kit_inventory_staged")` returning `null` before navigating, or clear it explicitly). Confirm the Add Item modal does NOT open automatically, and zero console errors. Stop the server after verifying.

- [ ] **Step 4: Commit**

```bash
git add inventory.html
git commit -m "Apply staged item from Grading Helper handoff on Inventory Tracker load"
```

---

### Task 3: End-to-end verification of the handoff

**Files:** none (verification only; fix forward in whichever file(s) fail a check)

**Interfaces:**
- Consumes: Tasks 1–2 complete.

- [ ] **Step 1: Full-project syntax sweep** (same technique used throughout this project).

Run:
```bash
node -e "
const fs = require('fs');
const path = require('path');
const os = require('os');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-handoff-check-'));
const files = fs.readdirSync('.').filter(f => f.endsWith('.html'));
let manifest = [];
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, i = 0;
  while ((m = re.exec(html))) {
    i++;
    if (/src=/i.test(m[1])) continue;
    const out = path.join(scratch, f.replace(/\.html\$/, '') + '_block' + i + '.js');
    fs.writeFileSync(out, m[2]);
    manifest.push(out);
  }
}
let failed = false;
for (const p of manifest) {
  try { require('child_process').execFileSync(process.execPath, ['--check', p], { stdio: 'pipe' }); }
  catch (e) { console.error('FAIL:', p); console.error(e.stderr.toString()); failed = true; }
}
console.log((failed ? 'FAILED' : 'OK') + ' — ' + manifest.length + ' inline script blocks checked across ' + files.length + ' pages');
process.exit(failed ? 1 : 0);
"
```
Expected: `OK — ... checked across 12 pages`, zero failures.

- [ ] **Step 2: Full handoff scenario — with product name.** Run: `node serve.js` (background). Using Playwright MCP tools:
1. Navigate to `http://localhost:5173/grading-helper.html`. Clear `localStorage` key `kit_inventory_staged` if present (start clean).
2. Fill Product Name = `Samsung Galaxy S23`, Screen = "Minor scratches, not visible when on", Body = "Light wear", Battery = 80, select the "Camera issue" pill, no accessories.
3. Click "Calculate Grade". Confirm a result renders (grade should be Grade B: 18+18+round(80/100*25)=20+(25-5)=20 → 18+18+20+20=76 → Grade B).
4. Click "Send to Inventory".
5. Confirm the browser navigated to `http://localhost:5173/inventory.html`.
6. Confirm the Add Item modal is open automatically, with `#fName` value = `Samsung Galaxy S23` and `#fCondition` value = `Grade B`.
7. Set Quantity and Buy Price to any values, click "Save" (the modal's save button — confirm its exact selector/label by reading the modal markup if unsure). Confirm the item appears in the inventory table with name "Samsung Galaxy S23" and condition "Grade B".
8. Confirm `localStorage.getItem("kit_inventory_staged")` is now `null`.

- [ ] **Step 3: No-name scenario.** Still in the browser session:
1. Navigate back to `http://localhost:5173/grading-helper.html`.
2. Leave Product Name blank. Set Screen = "Flawless", Body = "Like new", Battery = 100, no issues/accessories (Grade A, score 100).
3. Click "Calculate Grade", then "Send to Inventory".
4. Confirm navigation to `inventory.html`, modal opens automatically, `#fName` is blank, `#fCondition` = `Grade A`.
5. Close the modal without saving (click the Cancel/close control — confirm its exact selector by reading the modal markup).

- [ ] **Step 4: Staleness check.** Still in the browser session, on `inventory.html` (after Step 3's modal was closed without saving, so no new staged value has been written since):
1. Reload `http://localhost:5173/inventory.html`.
2. Confirm the Add Item modal does NOT open automatically this time (the staged key was already cleared in Task 2's `applyStagedItem()` when it was read in Step 3, regardless of whether the user saved or cancelled).

- [ ] **Step 5: General checks across both pages during the above** — zero console errors at any point, `favicon.svg`/`styles.css`/`app.js` all load without 404 on both pages, theme toggle and sidebar still work on both pages (spot-check once on either page, not exhaustively — this feature doesn't touch shared files so a full re-verification isn't needed).

Stop the server after verifying.

- [ ] **Step 6: Commit any fixes found** during this verification as their own small commit(s), referencing which check caught the issue. If everything passes cleanly, there's nothing to commit for this task.

---

## Self-Review

**Spec coverage:** The Product Name field (spec: "Grading Helper changes") is Task 1 Step 1. Description personalization (spec: "if productName is non-empty...") is Task 1 Steps 3–4, covering both the sealed and non-sealed branches. The Send to Inventory button and its staging/navigation behavior (spec: "Behavior on click") is Task 1 Steps 2 and 5. Inventory's on-load check, modal pre-fill, and immediate key removal (spec: "Inventory Tracker changes") is Task 2 Step 1. The data contract's condition-string validation (spec: "only if staged.condition is one of the five valid option values") is implemented in `applyStagedItem()`'s `validConditions` check. The spec's two self-review edge cases (stale-value scenario ruled out by construction; Product Name field has zero effect on scoring) are structurally satisfied by the code as written — Task 1 never reads `productName` inside any scoring calculation, only inside the description-assembly and staging code paths — and Task 3 Step 4 explicitly verifies the staleness behavior.

**Placeholder scan:** No TBD/TODO. Task 3 Steps 2 and 3 reference "confirm its exact selector by reading the modal markup if unsure" for the Save/Cancel buttons — this is not a placeholder for missing plan content, it's an explicit instruction to verify against the live file rather than trust a plan-time guess, consistent with how this project's plans have handled selectors for markup not fully re-quoted in the plan text (the modal's Save/Cancel buttons are standard, already-existing, unchanged elements — Task 2 doesn't touch them — so their exact current markup is a Read-verification, not new design work).

**Type/name consistency:** `kit_inventory_staged` used identically in Task 1 Step 5 (write) and Task 2 Step 1 (read). `{name, condition}` shape used identically in both. The five condition strings (`Brand New Sealed`, `Grade A`, `Grade B`, `Grade C`, `For Parts`) match exactly what Grading Helper's existing (unmodified) `gradeItem()` already writes into `#gradeTag`, and exactly what Inventory's existing `#fCondition` `<select>` options already contain — verified against both live files during planning.
