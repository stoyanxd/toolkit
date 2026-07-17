# Grading Helper Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `email-gen-groq.html` (a duplicate AI tool with an unstyled-button bug) with `grading-helper.html`, a deterministic, offline condition-grading tool that computes a grade matching Inventory Tracker's vocabulary and generates a copy-ready listing description, then remove every reference to the retired page.

**Architecture:** One new self-contained page (`grading-helper.html`) following the exact structural pattern of `deal-scorer.html` (shared design system via `styles.css`/`app.js`, page-specific `<style>` for the grade-badge/description-box visuals, inline `<script>` for pure scoring/description logic plus DOM wiring). Mechanical sidebar-nav swap across the other 11 pages. Dashboard tool-card swap on `index.html`. README updates. Final cross-repo grep to confirm the retired page leaves no trace.

**Tech Stack:** Vanilla HTML/CSS/JS, no build step, no dependencies — matches the rest of the project. Verification via `node --check`-equivalent syntax validation plus manual browser testing through the existing `serve.js` + Playwright MCP tools, the same method used throughout the project (no automated test framework exists or is being introduced).

## Global Constraints

- Zero dependencies, no build step, no framework — vanilla HTML/CSS/JS only.
- Palette and shared components are fixed — reuse `styles.css`'s `.card`, `.card-title`, `.card-sub`, `.fields`/`.field`, `label`, `input`/`select`, `.btn-primary`, `.btn-ghost`, `.error-box`, `.result-card`/`.result-header`/`.result-label`, `.pills`/`.pill` exactly as defined; do not modify `styles.css` or `app.js`.
- Grade values must be spelled exactly as Inventory Tracker's `#fCondition` select uses them: `Brand New Sealed`, `Grade A`, `Grade B`, `Grade C`, `For Parts` (verified in `inventory.html`, lines 208–212).
- No AI/API calls, no API key field — this is a deterministic rule-based tool (explicit design decision; see spec).
- Match `deal-scorer.html`'s code style: ES5 (`var`, `function`), page-specific `<style>` block in `<head>` after the shared `<link>`/`<script>` tags, delegated event listeners for pill groups (matching `email-gen-general.html`'s established pattern), inline scoring logic in the page's own `<script>` (no shared scoring module).
- Every commit uses the existing git repo — create new commits per task, never amend.
- No automated test framework. Verification is `node --check`-style syntax validation plus manual browser verification via `serve.js` + Playwright MCP tools, with exact expected values asserted per scenario — the same method used for every calculator tool in this project (e.g. Deal Scorer, Bulk Calculator).

---

### Task 1: Create `grading-helper.html`

**Files:**
- Create: `grading-helper.html`

**Interfaces:**
- Consumes: `styles.css`, `app.js`, `favicon.svg` (existing shared files — no changes needed to any of them). Uses `.pills`/`.pill` exactly as defined in `styles.css:359-371` (background/border/radius/color, `.pill.active` accent styling).
- Produces: a new page reachable at `grading-helper.html`, referenced by Task 2 (sidebar nav swap) and Task 3 (dashboard tool card). No other file depends on this page's internal function names since nothing else calls into it.

- [ ] **Step 1: Write the complete file**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>KIT — Grading Helper</title>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet"/>
  <link rel="icon" type="image/svg+xml" href="favicon.svg"/>
  <link rel="stylesheet" href="styles.css"/>
  <script src="app.js" defer></script>
  <style>
  /* Grading Helper extras */
  .grade-badge-wrap {
    display: flex; flex-direction: column; align-items: center;
    margin: 24px 0 20px;
  }
  .grade-circle {
    width: 120px; height: 120px;
    border-radius: 50%;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    border: 4px solid var(--border2);
    margin-bottom: 10px;
    transition: border-color 0.4s, background 0.4s;
  }
  .grade-num {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 1.6rem; font-weight: 600; line-height: 1;
  }
  .grade-sub { font-size: 0.7rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; margin-top: 2px; }
  .grade-tag { font-size: 0.9rem; font-weight: 600; padding: 6px 18px; border-radius: 20px; margin-bottom: 20px; }
  .desc-box {
    background: var(--bg); border: 1px solid var(--border2);
    border-radius: var(--radius); padding: 14px 16px;
    font-size: 0.88rem; line-height: 1.7; color: var(--text);
  }
  .sealed-row {
    display: flex; align-items: center; gap: 8px;
    margin-bottom: 18px; font-size: 0.85rem; color: var(--text);
  }
  .sealed-row input[type=checkbox] { width: auto; }
  .grade-fields { display: flex; flex-direction: column; gap: 18px; margin-bottom: 20px; }
  .grade-fields.disabled { opacity: 0.4; pointer-events: none; }
  .slider-row { display: flex; align-items: center; gap: 10px; }
  .slider-row input[type=range] { flex: 1; accent-color: var(--accent); }
  .slider-val { font-family: 'IBM Plex Mono', monospace; font-size: 0.85rem; min-width: 36px; text-align: right; color: var(--text); }
  </style>
</head>
<body>
<div class="sidebar-overlay" id="sidebarOverlay"></div>
<div class="sidebar" id="sidebar">
  <div class="sidebar-header">
    <a class="sidebar-logo" href="index.html"><span>KIT</span></a>
    <button class="close-btn" onclick="closeSidebar()">✕</button>
  </div>
  <div class="sidebar-links">
    <a class="sidebar-link" href="index.html">Home</a>
    <div class="sidebar-section">Calculators</div>
    <a class="sidebar-link" href="margin-calc.html">Margin Calculator</a>
    <a class="sidebar-link" href="bulk-calc.html">Bulk Calculator</a>
    <a class="sidebar-link" href="deal-scorer.html">Deal Scorer</a>
    <a class="sidebar-link active" href="grading-helper.html">Grading Helper</a>
    <a class="sidebar-link" href="currency.html">Currency Converter</a>
    <div class="sidebar-section">AI Tools</div>
    <a class="sidebar-link" href="email-gen-general.html">Email Generator</a>
    <a class="sidebar-link" href="email-gen-gemini.html">Supplier Email</a>
    <a class="sidebar-link" href="product-desc.html">Product Description</a>
    <div class="sidebar-section">Trackers & Documents</div>
    <a class="sidebar-link" href="inventory.html">Inventory Tracker</a>
    <a class="sidebar-link" href="offer-builder.html">Offer Builder</a>
    <div class="sidebar-section">Info</div>
    <a class="sidebar-link" href="about.html">About / Architecture</a>
  </div>
  <div class="sidebar-footer">KIT — electronics reseller toolkit</div>
</div>
<nav>
  <a class="logo" href="index.html"><span>KIT</span></a>
  <div class="nav-right">
    <button id="themeToggle" onclick="toggleTheme()" style="background:transparent;border:1px solid var(--border2);border-radius:6px;color:var(--muted);padding:5px 10px;cursor:pointer;font-size:0.82rem;line-height:1;transition:all 0.15s" title="Toggle theme"><span id="themeIcon">☀</span></button>
    <button class="menu-btn" onclick="openSidebar()" aria-label="Open menu">☰</button>
  </div>
</nav>

<div class="card">
  <div class="card-title">Grading Helper</div>
  <div class="card-sub">Check off condition flaws — get a standardized grade and a copy-ready listing description.</div>

  <div class="sealed-row">
    <input type="checkbox" id="sealed" onchange="toggleSealed()"/>
    <label for="sealed" style="text-transform:none;letter-spacing:normal;font-weight:500;color:var(--text)">Still factory sealed, never used</label>
  </div>

  <div class="grade-fields" id="gradeFields">
    <div class="field">
      <label>Screen condition</label>
      <select id="screen">
        <option value="25">Flawless</option>
        <option value="18">Minor scratches, not visible when on</option>
        <option value="10">Visible scratches or scuffs</option>
        <option value="0">Cracked or damaged</option>
      </select>
    </div>
    <div class="field">
      <label>Body / housing condition</label>
      <select id="body">
        <option value="25">Like new</option>
        <option value="18">Light wear</option>
        <option value="10">Noticeable dents or scratches</option>
        <option value="0">Heavy damage</option>
      </select>
    </div>
    <div class="field">
      <div style="display:flex;justify-content:space-between;margin-bottom:6px">
        <label>Battery health</label>
        <span class="slider-val" id="vBattery">85%</span>
      </div>
      <div class="slider-row">
        <span style="font-size:0.76rem;color:var(--muted);min-width:24px">0</span>
        <input type="range" id="battery" min="0" max="100" value="85" oninput="document.getElementById('vBattery').textContent = this.value + '%'"/>
        <span style="font-size:0.76rem;color:var(--muted);min-width:28px">100</span>
      </div>
    </div>
    <div class="field">
      <label>Functionality issues</label>
      <div class="pills" id="issuePills">
        <div class="pill" data-issue="battery" data-deduct="8">Battery/charging issue</div>
        <div class="pill" data-issue="screen" data-deduct="8">Screen touch issue</div>
        <div class="pill" data-issue="camera" data-deduct="5">Camera issue</div>
        <div class="pill" data-issue="speaker" data-deduct="4">Speaker/mic issue</div>
        <div class="pill" data-issue="port" data-deduct="4">Button/port issue</div>
        <div class="pill" data-issue="water" data-deduct="10">Water damage history</div>
      </div>
    </div>
    <div class="field">
      <label>Accessories included</label>
      <div class="pills" id="accPills">
        <div class="pill" data-acc="box">Original box</div>
        <div class="pill" data-acc="charger">Charger</div>
        <div class="pill" data-acc="cable">Cable</div>
        <div class="pill" data-acc="manual">Manual/documentation</div>
      </div>
    </div>
  </div>

  <button class="btn-primary" onclick="gradeItem()">Calculate Grade</button>
  <div class="error-box" id="errorBox"></div>
</div>

<div class="result-card" id="resultCard">
  <div class="result-header">
    <div class="result-label" id="resultLabel">Condition Grade</div>
    <button class="btn-ghost" onclick="copyDescription()">Copy</button>
  </div>
  <div class="grade-badge-wrap">
    <div class="grade-circle" id="gradeCircle">
      <div class="grade-num" id="gradeNum">—</div>
      <div class="grade-sub" id="gradeSubLabel">SCORE</div>
    </div>
    <div class="grade-tag" id="gradeTag">—</div>
  </div>
  <div class="desc-box" id="descBox"></div>
</div>

<script>
  document.getElementById("issuePills").addEventListener("click", function(e) {
    var pill = e.target.closest(".pill");
    if (!pill) return;
    pill.classList.toggle("active");
  });
  document.getElementById("accPills").addEventListener("click", function(e) {
    var pill = e.target.closest(".pill");
    if (!pill) return;
    pill.classList.toggle("active");
  });

  function toggleSealed() {
    var disabled = document.getElementById("sealed").checked;
    document.getElementById("gradeFields").classList.toggle("disabled", disabled);
  }

  var ISSUE_CLAUSES = {
    battery: "Battery/charging issue noted",
    screen:  "Screen touch issue noted",
    camera:  "Camera issue noted",
    speaker: "Speaker/mic issue noted",
    port:    "Button/port issue noted",
    water:   "Water damage history"
  };

  var ACC_CLAUSES = {
    box:     "original box",
    charger: "charger",
    cable:   "cable",
    manual:  "manual/documentation"
  };

  var SCREEN_CLAUSES = {
    "25": "Screen is flawless with no visible wear",
    "18": "Screen has minor scratches, not visible when powered on",
    "10": "Screen has visible scratches or scuffs",
    "0":  "Screen is cracked or otherwise damaged"
  };

  var BODY_CLAUSES = {
    "25": "Body/housing is like new",
    "18": "Body/housing shows light wear from normal use",
    "10": "Body/housing has noticeable dents or scratches",
    "0":  "Body/housing has heavy damage"
  };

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

    var screenVal  = document.getElementById("screen").value;
    var bodyVal    = document.getElementById("body").value;
    var batteryPct = parseInt(document.getElementById("battery").value);

    var screenScore  = parseInt(screenVal);
    var bodyScore    = parseInt(bodyVal);
    var batteryScore = Math.round(batteryPct / 100 * 25);

    var issuePills = Array.prototype.slice.call(document.querySelectorAll("#issuePills .pill.active"));
    var deduction = 0;
    var issueTexts = [];
    var hasWaterDamage = false;
    issuePills.forEach(function(p) {
      deduction += parseInt(p.getAttribute("data-deduct"));
      issueTexts.push(ISSUE_CLAUSES[p.getAttribute("data-issue")]);
      if (p.getAttribute("data-issue") === "water") hasWaterDamage = true;
    });
    var functionalityScore = Math.max(0, 25 - deduction);

    var score = screenScore + bodyScore + batteryScore + functionalityScore;

    var grade;
    if (hasWaterDamage) {
      grade = "For Parts";
    } else if (score >= 85) {
      grade = "Grade A";
    } else if (score >= 60) {
      grade = "Grade B";
    } else if (score >= 30) {
      grade = "Grade C";
    } else {
      grade = "For Parts";
    }

    numEl.textContent = score;
    subEl.textContent = "/ 100";

    if (grade === "Grade A") {
      circle.style.borderColor = "#3fb950";
      circle.style.background  = "rgba(63,185,80,0.06)";
      numEl.style.color        = "#3fb950";
      tag.style.cssText = "background:rgba(63,185,80,0.1);color:#3fb950;border:1px solid rgba(63,185,80,0.25);font-size:0.9rem;font-weight:600;padding:6px 18px;border-radius:20px;margin-bottom:20px";
    } else if (grade === "Grade B" || grade === "Grade C") {
      circle.style.borderColor = "#d29922";
      circle.style.background  = "rgba(210,153,34,0.06)";
      numEl.style.color        = "#d29922";
      tag.style.cssText = "background:rgba(210,153,34,0.1);color:#d29922;border:1px solid rgba(210,153,34,0.25);font-size:0.9rem;font-weight:600;padding:6px 18px;border-radius:20px;margin-bottom:20px";
    } else {
      circle.style.borderColor = "#f85149";
      circle.style.background  = "rgba(248,81,73,0.06)";
      numEl.style.color        = "#f85149";
      tag.style.cssText = "background:rgba(248,81,73,0.1);color:#f85149;border:1px solid rgba(248,81,73,0.25);font-size:0.9rem;font-weight:600;padding:6px 18px;border-radius:20px;margin-bottom:20px";
    }
    tag.textContent = grade;

    var accPills = Array.prototype.slice.call(document.querySelectorAll("#accPills .pill.active"));
    var accTexts = accPills.map(function(p) { return ACC_CLAUSES[p.getAttribute("data-acc")]; });

    var parts = [
      grade + " —",
      SCREEN_CLAUSES[screenVal] + ".",
      BODY_CLAUSES[bodyVal] + ".",
      "Battery health: " + batteryPct + "%.",
      issueTexts.length ? issueTexts.join(", ") + "." : "No functional issues noted.",
      accTexts.length ? "Includes " + accTexts.join(", ") + "." : "No accessories included."
    ];

    descBox.textContent = parts.join(" ");

    document.getElementById("resultCard").classList.add("visible");
    document.getElementById("resultCard").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function copyDescription() {
    var text = document.getElementById("descBox").textContent;
    if (!text) return;
    navigator.clipboard.writeText(text);
    var btn = document.querySelector(".result-header .btn-ghost");
    var original = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(function() { btn.textContent = original; }, 2000);
  }

  document.addEventListener("keydown", function(e) {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
    if (e.key === "Enter") gradeItem();
  });
</script>
</body>
</html>
```

- [ ] **Step 2: Verify syntax**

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

- [ ] **Step 3: Verify in browser — exact scenario checks**

Run: `node serve.js` (background). Using the Playwright MCP tools, navigate to `http://localhost:5173/grading-helper.html` and run each scenario:

**Scenario A — perfect condition (expect Grade A, score 100):**
Set Screen = "Flawless" (value 25), Body = "Like new" (value 25), Battery slider = 100, no issue pills selected, no accessory pills selected. Click "Calculate Grade". Expected: `#gradeNum` = `100`, `#gradeTag` = `Grade A`, `#descBox` text = `Grade A — Screen is flawless with no visible wear. Body/housing is like new. Battery health: 100%. No functional issues noted. No accessories included.`

**Scenario B — mid condition with one issue (expect Grade B):**
Set Screen = "Minor scratches, not visible when on" (18), Body = "Light wear" (18), Battery slider = 84, select the "Camera issue" pill only, no accessories. Click "Calculate Grade". Expected score = 18 + 18 + round(84/100*25)=21 + (25-5)=20 → 18+18+21+20 = 77 → `#gradeTag` = `Grade B`. `#descBox` text = `Grade B — Screen has minor scratches, not visible when powered on. Body/housing shows light wear from normal use. Battery health: 84%. Camera issue noted. No accessories included.`

**Scenario C — water damage hard ceiling:**
Set Screen = "Flawless" (25), Body = "Like new" (25), Battery slider = 100, select ONLY the "Water damage history" pill. Click "Calculate Grade". Expected: score = 25+25+25+(25-10)=15 → 90, but `#gradeTag` must be `For Parts` (not Grade A) because the water-damage override forces it regardless of numeric score.

**Scenario D — sealed checkbox:**
Check "Still factory sealed, never used". Confirm `#gradeFields` gains class `disabled` (verify via `document.getElementById('gradeFields').className` includes `disabled`) and the select/slider/pills become visually dimmed and unclickable. Click "Calculate Grade". Expected: `#gradeNum` = `✓`, `#gradeTag` = `Brand New Sealed`, `#descBox` text = `Brand New Sealed — factory sealed, never used or opened.`

**Scenario E — Copy button:**
After Scenario A or B produces a result, click the "Copy" button in the result header. Confirm the button text changes to "Copied!" and reverts after ~2 seconds. (Clipboard content itself may not be readable by the automation tool depending on permissions — confirming the button's visual feedback state change is sufficient.)

Also confirm for all scenarios: zero console errors, `favicon.svg`/`styles.css`/`app.js` all load without 404, theme toggle and sidebar open/close work, and the "Grading Helper" `.card-title` shows the shared accent-colored icon (from `styles.css`'s `.card-title::before` rule) before its text.

Stop the server after verifying.

- [ ] **Step 4: Commit**

```bash
git add grading-helper.html
git commit -m "Add Grading Helper tool (replaces Supplier Email Groq)"
```

---

### Task 2: Swap the sidebar nav link on the other 11 pages

**Files:**
- Modify: `index.html`, `margin-calc.html`, `bulk-calc.html`, `deal-scorer.html`, `currency.html`, `email-gen-general.html`, `email-gen-gemini.html`, `product-desc.html`, `inventory.html`, `offer-builder.html`, `about.html`

**Interfaces:**
- Consumes: `grading-helper.html` must exist (Task 1, complete).
- Produces: nothing new — this task only edits existing sidebar markup that every page already has.

Every one of these 11 files' sidebar currently contains a line for the Deal Scorer link and, separately, a line for the retired Groq page. Because 5 of these 11 files (`deal-scorer.html`, `currency.html`, `email-gen-general.html`, `email-gen-gemini.html`, `product-desc.html`) are themselves one of the pages in this same sidebar list, their own link line carries `class="sidebar-link active"` instead of `class="sidebar-link"` — do NOT do a single whole-block find/replace using a hardcoded "active-less" version of these lines, since that text won't match in those 5 files. Instead, make two small, independent edits per file that don't depend on whether any given line has `active`:

- [ ] **Step 1: In each of the 11 files, insert a new Grading Helper link immediately after the Deal Scorer link.** Find the line containing `href="deal-scorer.html"` (its full line, whether or not it carries `active` — leave that line completely untouched) and insert this new line directly after it, unindented change only — same 4-space indent as its neighbors:

```html
    <a class="sidebar-link" href="grading-helper.html">Grading Helper</a>
```

- [ ] **Step 2: In each of the 11 files, delete the retired Groq link line entirely.** Find and remove this exact line (it never carries `active` in any of these 11 files, since none of them is `email-gen-groq.html` itself):

```html
    <a class="sidebar-link" href="email-gen-groq.html">Supplier Email (Groq)</a>
```

After both edits, each file's sidebar Calculators section reads (in this order): Margin Calculator, Bulk Calculator, Deal Scorer, Grading Helper, Currency Converter — and the AI Tools section reads: Email Generator, Supplier Email, Product Description (three items, Groq's slot gone). Apply Steps 1–2 to all 11 files listed above.

- [ ] **Step 2: Verify no remaining references to `email-gen-groq.html` in these 11 files**

Run:
```bash
node -e "
const fs = require('fs');
const files = ['index.html','margin-calc.html','bulk-calc.html','deal-scorer.html','currency.html','email-gen-general.html','email-gen-gemini.html','product-desc.html','inventory.html','offer-builder.html','about.html'];
let bad = [];
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  if (html.includes('email-gen-groq.html')) bad.push(f);
  if (!html.includes('grading-helper.html')) bad.push(f + ' (missing new link)');
}
if (bad.length) { console.error('Issues:', bad); process.exit(1); }
console.log('OK — all 11 files updated correctly');
"
```
Expected: `OK — all 11 files updated correctly`.

- [ ] **Step 3: Spot-check in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools, navigate to `http://localhost:5173/margin-calc.html` and `http://localhost:5173/about.html` (two representative pages), open the sidebar via the hamburger button, and confirm: no "Supplier Email (Groq)" link anywhere, a "Grading Helper" link appears between "Deal Scorer" and "Currency Converter", and clicking it navigates to `grading-helper.html` successfully. Stop the server after verifying.

- [ ] **Step 4: Commit**

```bash
git add index.html margin-calc.html bulk-calc.html deal-scorer.html currency.html email-gen-general.html email-gen-gemini.html product-desc.html inventory.html offer-builder.html about.html
git commit -m "Swap Supplier Email (Groq) sidebar link for Grading Helper across all pages"
```

---

### Task 3: Swap the dashboard tool card on `index.html`

**Files:**
- Modify: `index.html`

**Interfaces:**
- Consumes: `grading-helper.html` (Task 1).
- Produces: nothing new.

`index.html`'s dashboard has a `.tools-grid` of `.tool-card` links, grouped into category blocks (`.cat-block`). Read the current file first to find the exact `.tool-card` markup for the Groq email generator (it will be inside the "AI Tools" `.cat-block`, alongside the other three AI tool cards, using the `.tool-card`/`.tool-card-top`/`.tool-icon`/`.tool-arrow`/`.tool-name`/`.tool-desc`/`.tool-tag` structure already established by its sibling cards — match that exact structure, do not invent new CSS classes). It will look like this pattern (adapt exact icon/tag text to match what's actually in the file, since the plan's earlier phases already touched this section during the redesign and the exact current icon may differ from this reconstruction — read the live file to get the byte-exact block to remove):

```html
<a class="tool-card" href="email-gen-groq.html" data-tags="email groq supplier ai">
  <div class="tool-card-top">
    <span class="tool-icon">⚡</span>
    <span class="tool-arrow">→</span>
  </div>
  <div class="tool-name">Supplier Email (Groq)</div>
  <div class="tool-desc">Same as Supplier Email but powered by Groq's free Llama 3.3 70B model</div>
  <span class="tool-tag tag-ai">AI</span>
</a>
```

- [ ] **Step 1: Read `index.html` and locate the exact Groq tool-card block** (search for `email-gen-groq.html` in the file).

- [ ] **Step 2: Replace that block** with a new Grading Helper card, placed in the **Calculators** `.cat-block` (not AI Tools, since Grading Helper is not AI-powered), positioned after the Deal Scorer card and before the Currency Converter card, matching the exact structural pattern of its new siblings (read the live Deal Scorer card in the same file to match `data-tags` attribute conventions and icon style exactly):

```html
<a class="tool-card" href="grading-helper.html" data-tags="grading condition grade helper">
  <div class="tool-card-top">
    <span class="tool-icon">🔍</span>
    <span class="tool-arrow">→</span>
  </div>
  <div class="tool-name">Grading Helper</div>
  <div class="tool-desc">Check off condition flaws, get a standardized grade and a copy-ready listing description</div>
  <span class="tool-tag tag-js">No AI</span>
</a>
```

(Use whatever `tag-*` class the file's existing non-AI tool cards use for their tag styling — e.g. Deal Scorer's card likely uses `tag-js` or similar per the established convention; match it exactly rather than inventing a new tag class. Read the live Deal Scorer card to confirm before writing this edit.)

- [ ] **Step 3: Verify no remaining reference to `email-gen-groq.html` and the new card is present**

Run:
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
if (html.includes('email-gen-groq.html')) { console.error('Still references email-gen-groq.html'); process.exit(1); }
if (!html.includes('grading-helper.html')) { console.error('Missing grading-helper.html card'); process.exit(1); }
console.log('OK');
"
```
Expected: `OK`.

- [ ] **Step 4: Verify in browser.** Run: `node serve.js` (background). Using Playwright MCP tools, navigate to `http://localhost:5173/index.html`, confirm the dashboard's tools grid shows a "Grading Helper" card in the Calculators section (not AI Tools) with no "Supplier Email (Groq)" card anywhere, and clicking it navigates to `grading-helper.html`. Also use the dashboard's search box (if present) to type "groq" and confirm zero results, then clear and type "grading" and confirm the new card appears. Stop the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add index.html
git commit -m "Replace Supplier Email (Groq) dashboard card with Grading Helper"
```

---

### Task 4: Delete `email-gen-groq.html` and update README.md

**Files:**
- Delete: `email-gen-groq.html`
- Modify: `README.md`

**Interfaces:**
- Consumes: Tasks 1–3 complete (nothing else references `email-gen-groq.html` anymore, so it's now safe to delete without breaking a link).
- Produces: nothing new.

- [ ] **Step 1: Delete the file**

```bash
git rm email-gen-groq.html
```

- [ ] **Step 2: Update `README.md`'s Tools table.** Read the current table (it has one row per tool, e.g. `| **Supplier Email (Groq)** | Same as Supplier Email but powered by Groq's free Llama 3.3 70B model | Groq |`). Remove that row entirely, and add a new row for Grading Helper (place it near the other Calculators-style rows, e.g. after the Deal Scorer row):

```markdown
| **Grading Helper** | Check off condition flaws, get a standardized grade and a copy-ready listing description | None |
```

- [ ] **Step 3: Update `README.md`'s Project structure listing.** Find the line referencing `email-gen-groq.html` (something like `├── email-gen-groq.html      # Supplier Email Generator (Groq)`) and replace it with:

```
├── grading-helper.html     # Grading Helper (condition grading + description generator)
```

Keep it in the same relative position in the tree (alongside the other calculator-style tools) rather than where the Groq line was (which was grouped with the AI email generators) — match the file's actual current tree ordering for calculators vs AI tools, since the redesign's earlier README refresh already reorganized this listing; read the live file to place the new line correctly among its Calculators siblings (Margin Calculator, Bulk Calculator, Deal Scorer, Currency Converter).

- [ ] **Step 4: Check for any other mention of "Groq"** in `README.md` (e.g. in a Stack section, feature list, or roadmap) and remove/update it if found. Read the full file to confirm.

- [ ] **Step 5: Verify**

Run:
```bash
node -e "
const fs = require('fs');
if (fs.existsSync('email-gen-groq.html')) { console.error('email-gen-groq.html still exists'); process.exit(1); }
const readme = fs.readFileSync('README.md', 'utf8');
if (/groq/i.test(readme)) { console.error('README still mentions Groq'); process.exit(1); }
if (!readme.includes('Grading Helper')) { console.error('README missing Grading Helper'); process.exit(1); }
console.log('OK');
"
```
Expected: `OK`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Remove email-gen-groq.html, update README for Grading Helper"
```

---

### Task 5: Final cross-repo verification

**Files:** none (verification only; fix forward in whichever file(s) fail a check)

**Interfaces:**
- Consumes: Tasks 1–4 complete.

- [ ] **Step 1: Confirm zero remaining references to the retired page or its localStorage key anywhere in the repo's HTML/JS/MD files.**

Run:
```bash
node -e "
const fs = require('fs');
const files = fs.readdirSync('.').filter(f => f.endsWith('.html') || f.endsWith('.md'));
let bad = [];
for (const f of files) {
  const content = fs.readFileSync(f, 'utf8');
  if (content.includes('email-gen-groq') || content.includes('kit_groq_api_key')) bad.push(f);
}
if (bad.length) { console.error('Still referenced in:', bad); process.exit(1); }
console.log('OK — no remaining references to the retired Groq page anywhere');
"
```
Expected: `OK — no remaining references to the retired Groq page anywhere`.

- [ ] **Step 2: Full-project syntax sweep** (same technique used throughout this project — extract every non-external `<script>` block from every `.html` file, run `node --check` on each).

Run:
```bash
node -e "
const fs = require('fs');
const path = require('path');
const os = require('os');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-grading-check-'));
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
console.log((failed ? 'FAILED' : 'OK') + ' — ' + manifest.length + ' inline script blocks checked across ' + files.length + ' pages (expect 12 pages total: 11 unchanged + grading-helper.html)');
process.exit(failed ? 1 : 0);
"
```
Expected: `OK — ... checked across 12 pages`.

- [ ] **Step 3: Full click-through smoke test.** Run: `node serve.js` (background). Using Playwright MCP tools: navigate to `index.html`, click through to Grading Helper via its dashboard card, run Scenario A from Task 1 (perfect condition → Grade A, score 100) as a final end-to-end confirmation, then navigate to `inventory.html` and confirm its `#fCondition` select still has exactly the 5 original options (`Brand New Sealed`, `Grade A`, `Grade B`, `Grade C`, `For Parts`) — confirming the grading vocabulary genuinely matches. Stop the server after verifying.

- [ ] **Step 4: Commit any fixes found** during this audit as their own small commit(s), referencing which check caught the issue. If everything passes cleanly, there's nothing to commit for this task.

---

## Self-Review

**Spec coverage:** All spec sections are covered — rubric (Task 1, screen/body/battery/functionality fields), grade mapping including sealed bypass and water-damage hard ceiling (Task 1, `gradeItem()`), output/description template (Task 1), accessories not affecting score (Task 1, `ACC_CLAUSES` used only in description assembly, never in scoring), page structure/nav placement (Task 1 sidebar + Task 2 rollout), full removal of the retired page and its references across nav/dashboard/README/localStorage (Tasks 2–5).

**Placeholder scan:** No TBD/TODO. Task 3's tool-card icon/tag values are marked as "read the live file to confirm" rather than hard-guessed — this is intentional, not a placeholder: the exact current icon/tag markup for sibling cards wasn't captured verbatim during planning, so the implementer is instructed to copy the real pattern from the live file rather than invent one, which is more reliable than a guessed value that might not match the file's actual current state.

**Type/name consistency:** `grading-helper.html` filename used identically across Tasks 1–5. Grade string literals (`Brand New Sealed`, `Grade A`, `Grade B`, `Grade C`, `For Parts`) used identically in Task 1's code and Task 5's verification. `kit_groq_api_key` (the only Groq-specific localStorage key, confirmed self-contained to the retired page during the design phase) is checked for zero remaining references in Task 5.
