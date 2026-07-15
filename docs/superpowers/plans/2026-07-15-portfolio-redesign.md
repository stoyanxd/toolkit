# KIT Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn KIT's 12 self-contained HTML pages into a visually consistent, portfolio-ready live app: extract the currently-duplicated design system into shared `styles.css`/`app.js`, add a circuit-chip brand mark (favicon + section-header icon + empty-state icon), fix visual drift, and deploy it as a real hosted URL.

**Architecture:** Two new shared static assets (`styles.css`, `app.js`) plus two SVG assets (`favicon.svg`, `icon-mark.svg`) at the project root, referenced by all 12 pages. Each page keeps only its page-specific CSS/JS inline. No build step, no framework — stays vanilla HTML/CSS/JS, served by the existing `serve.js`. Rollout is flagship-first: build and validate against `index.html`, then mechanically apply the same extraction to the remaining 11 pages.

**Tech Stack:** Vanilla HTML/CSS/JS, Node.js only for the local dev server (`serve.js`, already exists) and syntax verification (`node --check`), Playwright MCP tools for browser-driven verification (no test framework — matches this project's zero-dependency philosophy and its established verification pattern from the earlier bugfix work).

## Global Constraints

- Zero dependencies, no build step, no framework — vanilla HTML/CSS/JS only (spec: Non-goals).
- Palette is fixed and must not change: `--bg:#0d1117 --surface:#161b22 --surface2:#1c2128 --border:#21262d --border2:#30363d --accent:#4A7FB5 --accent-dim:rgba(74,127,181,0.1) --accent-mid:rgba(74,127,181,0.3) --text:#E6EDF3 --muted:#7d8590 --muted2:#484f58 --radius:8px --danger:#f85149 --success:#3fb950 --warning:#d29922` (dark) with the light-theme equivalents defined in `app.js`'s `applyTheme()` (Task 3).
- No new product features or functional/behavioral changes — this is visual/structural polish only.
- No automated test framework is being introduced. Verification is: `node --check` on extracted inline `<script>` blocks (syntax), plus live browser verification via `serve.js` + Playwright MCP tools (no console errors, key interactions still work) — this is the project's established verification pattern.
- Brand mark is the approved circuit-chip design (chip outline + cross/square circuit traces in `--accent`), not the bracket-monogram or chevron alternatives.
- Every commit uses the existing git repo (already initialized, first commit `c5b3fe0`) — create new commits per task, never amend.

---

## Phase 1: Foundation (build against the dashboard)

### Task 1: Brand mark assets — `favicon.svg` and `icon-mark.svg`

**Files:**
- Create: `favicon.svg`
- Create: `icon-mark.svg`

**Interfaces:**
- Produces: two static SVG files at the project root, referenced by `<link rel="icon">` (favicon.svg, Task 4+) and by `mask-image`/`-webkit-mask-image` in `styles.css` (icon-mark.svg, Task 2). CSS `url('icon-mark.svg')` resolves relative to `styles.css`'s location (project root), so both files being siblings of `styles.css` is required.

- [ ] **Step 1: Create `favicon.svg`** — the full brand mark with background chip, exactly as approved in the visual mockup:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">
  <rect x="4" y="4" width="64" height="64" rx="14" fill="#161b22" stroke="#30363d" stroke-width="1.5"/>
  <path d="M22 36h8M42 36h8M36 22v8M36 42v8" stroke="#4A7FB5" stroke-width="2.5" stroke-linecap="round"/>
  <rect x="27" y="27" width="18" height="18" rx="4" fill="none" stroke="#4A7FB5" stroke-width="2.5"/>
  <circle cx="22" cy="36" r="2" fill="#4A7FB5"/>
  <circle cx="50" cy="36" r="2" fill="#4A7FB5"/>
  <circle cx="36" cy="22" r="2" fill="#4A7FB5"/>
  <circle cx="36" cy="50" r="2" fill="#4A7FB5"/>
</svg>
```

- [ ] **Step 2: Create `icon-mark.svg`** — glyph-only version (no background chip, thicker strokes for small-size legibility), used exclusively as a CSS mask source so its own fill color is irrelevant (only alpha coverage matters — `background-color` in CSS provides the actual visible color):

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">
  <path d="M22 36h8M42 36h8M36 22v8M36 42v8" stroke="#000" stroke-width="4" stroke-linecap="round"/>
  <rect x="27" y="27" width="18" height="18" rx="4" fill="none" stroke="#000" stroke-width="4"/>
  <circle cx="22" cy="36" r="2.5" fill="#000"/>
  <circle cx="50" cy="36" r="2.5" fill="#000"/>
  <circle cx="36" cy="22" r="2.5" fill="#000"/>
  <circle cx="36" cy="50" r="2.5" fill="#000"/>
</svg>
```

- [ ] **Step 3: Verify both are valid, well-formed SVG**

Run: `node -e "require('fs').readFileSync('favicon.svg','utf8').includes('</svg>') && require('fs').readFileSync('icon-mark.svg','utf8').includes('</svg>') || process.exit(1)"`
Expected: exits with code 0, no output (both files parse as complete tags).

- [ ] **Step 4: Commit**

```bash
git add favicon.svg icon-mark.svg
git commit -m "Add circuit-chip brand mark assets (favicon + CSS mask icon)"
```

---

### Task 2: Shared `styles.css`

**Files:**
- Create: `styles.css`

**Interfaces:**
- Consumes: `icon-mark.svg` (Task 1, via `mask-image` url) for the `.card-title` icon and `.empty-state-icon`.
- Produces: all shared CSS custom properties and component classes listed below, to be linked via `<link rel="stylesheet" href="styles.css">` in every page (Tasks 4, 6–16). Selector list later tasks depend on: `:root` tokens, `body`, `nav`, `.nav-right`, `.logo`/`.logo span`, `.menu-btn`, `.sidebar-overlay`, `.sidebar` (+ `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`), `.card`, `.card-title`, `.card-sub`, `.fields`/`.field`, `label`, `input`/`select`/`textarea`, `.btn-primary`/`.btn-ghost`/`.btn-accent`, `.spinner`, `.result-card`/`.result-header`/`.result-label`/`.result-actions`/`.output-text`, `.error-box`, `.divider`, `.tabs`/`.tab`, `.pills`/`.pill`, `.toast`, `.empty-state`/`.empty-state-icon`/`.empty-state-title`/`.empty-state-sub`.

This is extracted from `index.html`'s current inline `<style>` block (lines 8–476), which is byte-identical (for these selectors) to the inline styles in every other page. Two existing internal duplications are deduped here (index.html currently defines `nav {}` twice and `.toast` twice — both instances are identical, so only one copy is kept). The dead `.nav-links`/`.nav-link` rules are dropped entirely (verified via `grep -rn 'class="nav-link' *.html` — zero matches across all 12 pages; the sidebar pattern replaced top-nav links and this CSS was never cleaned up). `.card-title`/`.card-sub` are upgraded with the approved icon + spacing treatment. `.empty-state` is upgraded from plain centered text to icon + title + subtitle, matching the approved mockup.

- [ ] **Step 1: Write `styles.css`**

```css
/* KIT — Polar Night Design System (shared across all pages) */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg:         #0d1117;
  --surface:    #161b22;
  --surface2:   #1c2128;
  --border:     #21262d;
  --border2:    #30363d;
  --accent:     #4A7FB5;
  --accent-dim: rgba(74,127,181,0.1);
  --accent-mid: rgba(74,127,181,0.3);
  --text:       #E6EDF3;
  --muted:      #7d8590;
  --muted2:     #484f58;
  --radius:     8px;
  --danger:     #f85149;
  --success:    #3fb950;
  --warning:    #d29922;
}

body {
  background: var(--bg);
  color: var(--text);
  font-family: 'Inter', sans-serif;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 36px 16px 60px;
}

/* Nav */
nav {
  width: 100%;
  max-width: 700px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 36px;
}
.nav-right { display: flex; align-items: center; gap: 8px; }

.logo {
  font-family: 'IBM Plex Mono', monospace;
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text);
  letter-spacing: 0.02em;
  text-decoration: none;
}
.logo span { color: var(--accent); }

.menu-btn {
  background: transparent;
  border: 1px solid var(--border2);
  border-radius: 6px;
  color: var(--muted);
  padding: 6px 10px;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  transition: all 0.15s;
}
.menu-btn:hover { border-color: var(--accent); color: var(--accent); }

/* Sidebar */
.sidebar-overlay {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 98;
}
.sidebar-overlay.open { display: block; }

.sidebar {
  position: fixed;
  top: 0; right: -280px;
  width: 260px;
  height: 100vh;
  background: var(--surface);
  border-left: 1px solid var(--border2);
  z-index: 99;
  display: flex;
  flex-direction: column;
  transition: right 0.25s ease;
  overflow-y: auto;
}
.sidebar.open { right: 0; }

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px;
  border-bottom: 1px solid var(--border);
}
.sidebar-logo {
  font-family: 'IBM Plex Mono', monospace;
  font-weight: 600;
  font-size: 1rem;
  color: var(--text);
  text-decoration: none;
}
.sidebar-logo span { color: var(--accent); }
.close-btn {
  background: transparent;
  border: none;
  color: var(--muted);
  font-size: 1.2rem;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  line-height: 1;
  transition: color 0.15s;
}
.close-btn:hover { color: var(--text); }

.sidebar-links { padding: 12px 0; flex: 1; }
.sidebar-link {
  display: block;
  padding: 10px 20px;
  font-size: 0.875rem;
  color: var(--muted);
  text-decoration: none;
  transition: all 0.15s;
  border-left: 2px solid transparent;
}
.sidebar-link:hover { color: var(--text); background: var(--surface2); }
.sidebar-link.active {
  color: var(--accent);
  border-left-color: var(--accent);
  background: var(--accent-dim);
  font-weight: 500;
}
.sidebar-section {
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--muted2);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 14px 20px 6px;
}
.sidebar-footer {
  padding: 16px 20px;
  border-top: 1px solid var(--border);
  font-size: 0.75rem;
  color: var(--muted2);
}

/* Card */
.card {
  width: 100%;
  max-width: 700px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 28px;
  margin-bottom: 16px;
}

/* Card header: icon + title + subtitle, locked spacing rhythm */
.card-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 6px;
}
.card-title::before {
  content: "";
  display: inline-block;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  background-color: var(--accent);
  -webkit-mask: url('icon-mark.svg') center / contain no-repeat;
  mask: url('icon-mark.svg') center / contain no-repeat;
}
.card-sub {
  font-size: 0.82rem;
  color: var(--muted);
  padding-left: 30px;
  margin-bottom: 24px;
}

/* Fields */
.fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-bottom: 14px;
}
.field { display: flex; flex-direction: column; gap: 5px; }
.field.full { grid-column: 1 / -1; }

label {
  font-size: 0.72rem;
  font-weight: 500;
  color: var(--muted);
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

input, select, textarea {
  background: var(--bg);
  border: 1px solid var(--border2);
  border-radius: var(--radius);
  color: var(--text);
  font-family: 'Inter', sans-serif;
  font-size: 0.88rem;
  padding: 9px 12px;
  outline: none;
  transition: border-color 0.15s;
  width: 100%;
}
input:focus, select:focus, textarea:focus { border-color: var(--accent); }
input::placeholder, textarea::placeholder { color: var(--muted2); }
select option { background: var(--surface2); }
textarea { resize: vertical; }

/* Buttons */
.btn-primary {
  width: 100%;
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: var(--radius);
  font-family: 'Inter', sans-serif;
  font-size: 0.88rem;
  font-weight: 600;
  padding: 11px;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.1s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.btn-primary:hover { opacity: 0.88; }
.btn-primary:active { transform: scale(0.99); }
.btn-primary:disabled { opacity: 0.35; cursor: not-allowed; }

.btn-ghost {
  background: transparent;
  border: 1px solid var(--border2);
  color: var(--muted);
  border-radius: var(--radius);
  font-family: 'Inter', sans-serif;
  font-size: 0.82rem;
  font-weight: 500;
  padding: 7px 14px;
  cursor: pointer;
  transition: all 0.15s;
  width: auto;
}
.btn-ghost:hover { border-color: var(--accent); color: var(--text); }

.btn-accent {
  background: var(--accent-dim);
  border: 1px solid var(--accent-mid);
  color: var(--accent);
  border-radius: var(--radius);
  font-family: 'Inter', sans-serif;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 6px 14px;
  cursor: pointer;
  transition: background 0.15s;
  width: auto;
}
.btn-accent:hover { background: var(--accent-mid); }

/* Spinner */
.spinner {
  width: 14px; height: 14px;
  border: 2px solid rgba(255,255,255,0.2);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  display: none;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* Result */
.result-card {
  width: 100%;
  max-width: 700px;
  background: var(--surface);
  border: 1px solid var(--border2);
  border-radius: 12px;
  padding: 24px 28px;
  display: none;
}
.result-card.visible { display: block; }

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
}
.result-label {
  font-size: 0.72rem;
  font-weight: 500;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.result-actions { display: flex; gap: 8px; }

.output-text {
  font-family: 'Inter', sans-serif;
  font-size: 0.88rem;
  line-height: 1.8;
  color: var(--text);
  white-space: pre-wrap;
  word-break: break-word;
}

/* Error */
.error-box {
  background: rgba(248,81,73,0.08);
  border: 1px solid rgba(248,81,73,0.2);
  color: var(--danger);
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 0.82rem;
  margin-top: 12px;
  display: none;
}
.error-box.visible { display: block; }

/* Divider */
.divider { height: 1px; background: var(--border); margin: 22px 0; }

/* Tabs */
.tabs { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 16px; }
.tab {
  background: transparent;
  border: 1px solid var(--border2);
  border-radius: 6px;
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 500;
  padding: 5px 11px;
  cursor: pointer;
  transition: all 0.15s;
}
.tab:hover { color: var(--text); border-color: var(--border2); background: var(--surface2); }
.tab.active { background: var(--accent-dim); border-color: var(--accent-mid); color: var(--accent); font-weight: 600; }

/* Tone pills */
.pills { display: flex; gap: 6px; flex-wrap: wrap; }
.pill {
  background: transparent;
  border: 1px solid var(--border2);
  border-radius: 20px;
  color: var(--muted);
  font-size: 0.76rem;
  padding: 4px 12px;
  cursor: pointer;
  transition: all 0.15s;
}
.pill:hover { color: var(--text); }
.pill.active { background: var(--accent-dim); border-color: var(--accent-mid); color: var(--accent); }

/* Toast */
.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%) translateY(20px);
  background: var(--surface);
  border: 1px solid var(--border2);
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--text);
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
  pointer-events: none;
  z-index: 999;
  white-space: nowrap;
}
.toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
.toast.success { border-color: rgba(63,185,80,0.4); color: #3fb950; }
.toast.error   { border-color: rgba(248,81,73,0.4);  color: #f85149; }

/* Empty states */
.empty-state {
  text-align: center;
  padding: 44px 20px;
  border: 1px dashed var(--border2);
  border-radius: 12px;
  background: var(--surface);
}
.empty-state-icon {
  width: 40px;
  height: 40px;
  margin: 0 auto 14px;
  background-color: var(--accent);
  -webkit-mask: url('icon-mark.svg') center / contain no-repeat;
  mask: url('icon-mark.svg') center / contain no-repeat;
}
.empty-state-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 4px;
}
.empty-state-sub {
  font-size: 0.82rem;
  color: var(--muted);
  margin-bottom: 18px;
}

@media (max-width: 480px) {
  .fields { grid-template-columns: 1fr; }
  .card, .result-card { padding: 18px; }
  nav { flex-direction: column; gap: 12px; align-items: flex-start; }
}

@media (max-width: 600px) {
  body { padding: 16px 12px 48px; }
  nav { flex-wrap: wrap; gap: 8px; }
  .card { padding: 16px; border-radius: 10px; }
  .result-card { padding: 16px; border-radius: 10px; }
  .fields { grid-template-columns: 1fr; gap: 10px; }
  .btn-primary { padding: 12px; font-size: 0.9rem; }
  .card-title { font-size: 1rem; }
  .tabs { gap: 4px; }
  .tab { font-size: 0.72rem; padding: 4px 9px; }
  .pills { gap: 5px; }
  .pill { font-size: 0.72rem; padding: 3px 10px; }
  .result-header { flex-direction: column; align-items: flex-start; gap: 10px; }
  .result-actions { width: 100%; justify-content: flex-end; }
}
```

- [ ] **Step 2: Verify the file is valid CSS (balanced braces, no stray tokens)**

Run: `node -e "var c=require('fs').readFileSync('styles.css','utf8'); var open=(c.match(/\{/g)||[]).length; var close=(c.match(/\}/g)||[]).length; if(open!==close){console.error('brace mismatch',open,close);process.exit(1)}"`
Expected: exits with code 0, no output.

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "Add shared styles.css design system, extracted from index.html"
```

---

### Task 3: Shared `app.js`

**Files:**
- Create: `app.js`

**Interfaces:**
- Consumes: `localStorage` key `kit_theme` (unchanged from current behavior); DOM elements with ids `themeIcon`, `sidebar`, `sidebarOverlay`, `kitToast` (created on demand) — same ids every page already uses.
- Produces: global functions `applyTheme(theme)`, `toggleTheme()`, `openSidebar()`, `closeSidebar()`, `showToast(msg, type)` — called via inline `onclick="..."` handlers already present in every page's HTML (unchanged) and by each page's own script (e.g. Offer Builder's `pickItem()` calls `showToast(...)`).

This is the canonical, most-complete version of the shared behavior — sourced from `inventory.html`'s copy, which (unlike `about.html`'s and `offer-builder.html`'s copies) already correctly themes `--danger`, `--success`, and `--warning` for both light and dark mode. Consolidating onto this version fixes a real inconsistency: pages using the `about.html`/`offer-builder.html` variant currently show the dark-mode danger/success/warning colors even in light theme.

- [ ] **Step 1: Write `app.js`**

```js
// KIT — shared behavior (theme, sidebar, toast) across all pages

var THEME_KEY = "kit_theme";

function applyTheme(theme) {
  var icon = document.getElementById("themeIcon");
  if (icon) icon.textContent = theme === "light" ? "☾" : "☀";
  var r = document.documentElement.style;
  if (theme === "light") {
    r.setProperty("--bg",         "#f4f6f8");
    r.setProperty("--surface",    "#ffffff");
    r.setProperty("--surface2",   "#f0f2f5");
    r.setProperty("--border",     "#d0d7de");
    r.setProperty("--border2",    "#c8d0da");
    r.setProperty("--text",       "#1c2128");
    r.setProperty("--muted",      "#656d76");
    r.setProperty("--muted2",     "#9198a1");
    r.setProperty("--accent",     "#0969da");
    r.setProperty("--accent-dim", "rgba(9,105,218,0.1)");
    r.setProperty("--accent-mid", "rgba(9,105,218,0.3)");
    r.setProperty("--danger",     "#cf222e");
    r.setProperty("--success",    "#1a7f37");
    r.setProperty("--warning",    "#9a6700");
  } else {
    r.setProperty("--bg",         "#0d1117");
    r.setProperty("--surface",    "#161b22");
    r.setProperty("--surface2",   "#1c2128");
    r.setProperty("--border",     "#21262d");
    r.setProperty("--border2",    "#30363d");
    r.setProperty("--text",       "#E6EDF3");
    r.setProperty("--muted",      "#7d8590");
    r.setProperty("--muted2",     "#484f58");
    r.setProperty("--accent",     "#4A7FB5");
    r.setProperty("--accent-dim", "rgba(74,127,181,0.1)");
    r.setProperty("--accent-mid", "rgba(74,127,181,0.3)");
    r.setProperty("--danger",     "#f85149");
    r.setProperty("--success",    "#3fb950");
    r.setProperty("--warning",    "#d29922");
  }
}

function toggleTheme() {
  var current = localStorage.getItem(THEME_KEY) || "dark";
  var next = current === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
}

(function() {
  applyTheme(localStorage.getItem(THEME_KEY) || "dark");
})();

function openSidebar() {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebarOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").classList.remove("open");
  document.body.style.overflow = "";
}
document.addEventListener("DOMContentLoaded", function() {
  var overlay = document.getElementById("sidebarOverlay");
  if (overlay) overlay.addEventListener("click", closeSidebar);
});
document.addEventListener("keydown", function(e) { if (e.key === "Escape") closeSidebar(); });

var _toastTimer = null;
function showToast(msg, type) {
  var t = document.getElementById("kitToast");
  if (!t) {
    t = document.createElement("div");
    t.id = "kitToast";
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = "toast " + (type || "");
  clearTimeout(_toastTimer);
  setTimeout(function() { t.classList.add("show"); }, 10);
  _toastTimer = setTimeout(function() { t.classList.remove("show"); }, 2500);
}
```

Note: the sidebar-overlay click listener is wrapped in `DOMContentLoaded` here (the original inline versions ran inline at the bottom of `<body>`, after the overlay element already existed in the DOM — since `app.js` will now be loaded via `<script src="app.js">` placed in `<head>` or before the sidebar markup in some pages, `DOMContentLoaded` makes the listener attachment robust regardless of where the `<script>` tag ends up).

- [ ] **Step 2: Verify syntax**

Run: `node --check app.js`
Expected: no output, exit code 0.

- [ ] **Step 3: Commit**

```bash
git add app.js
git commit -m "Add shared app.js (theme toggle, sidebar, toast), fixes light-theme danger/success/warning colors on pages that lacked them"
```

---

### Task 4: Migrate `index.html` to shared files + brand mark (Phase 1 reference page)

**Files:**
- Modify: `index.html`

**Interfaces:**
- Consumes: `styles.css`, `app.js`, `favicon.svg` (Tasks 1–3).
- Produces: nothing new — `index.html` keeps its own dashboard-specific inline `<style>` (hero, api-section, search, tools-grid, tool-card, recent-row, cat-block, kit-footer, and their `@media (max-width: 600px)` overrides) and its own inline `<script>` (search filtering, API key storage, recent-tools tracking) exactly as before.

- [ ] **Step 1: Replace the `<head>` stylesheet block**

In `index.html`, the `<head>` currently contains (from the Google Fonts link through the closing `</style>` of the giant inline block, roughly lines 7–647):

```html
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet"/>
  <style>/* KIT — Polar Night Design System */
  ... [~640 lines] ...
  </style>
```

Replace it with:

```html
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet"/>
  <link rel="icon" type="image/svg+xml" href="favicon.svg"/>
  <link rel="stylesheet" href="styles.css"/>
  <style>
    /* index.html-only styles: hero, API key section, search, tools grid, cards, recent chips, footer */
    /* Hero */
    .hero { width: 100%; max-width: 700px; padding: 8px 0 28px; }
    .hero-eyebrow { font-size: 0.72rem; font-weight: 600; color: var(--accent); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 10px; }
    .hero-title { font-family: 'IBM Plex Mono', monospace; font-size: 2.6rem; font-weight: 600; color: var(--text); letter-spacing: -0.02em; line-height: 1.1; margin-bottom: 10px; }
    .hero-title span { color: var(--accent); }
    .hero-sub { font-size: 0.9rem; color: var(--muted); max-width: 480px; line-height: 1.6; margin-bottom: 20px; }
    .hero-stats { display: flex; gap: 20px; flex-wrap: wrap; }
    .hero-stat { display: flex; align-items: baseline; gap: 6px; }
    .hero-stat-num { font-family: 'IBM Plex Mono', monospace; font-size: 1.1rem; font-weight: 600; color: var(--text); }
    .hero-stat-label { font-size: 0.78rem; color: var(--muted); }

    /* API key */
    .api-section { width: 100%; max-width: 700px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 18px 22px; margin-bottom: 20px; }
    .api-section-title { font-size: 0.72rem; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 10px; }
    .api-row { display: flex; gap: 10px; align-items: center; }
    .api-row input { flex: 1; background: var(--bg); border: 1px solid var(--border2); border-radius: var(--radius); color: var(--text); font-family: 'IBM Plex Mono', monospace; font-size: 0.85rem; padding: 9px 12px; outline: none; transition: border-color 0.15s; }
    .api-row input:focus { border-color: var(--accent); }
    .api-status { font-size: 0.75rem; color: var(--muted); margin-top: 8px; }
    .api-status.saved { color: #3fb950; }

    /* Search */
    .search-wrap { width: 100%; max-width: 700px; margin-bottom: 20px; position: relative; }
    .search-wrap input { width: 100%; background: var(--surface); border: 1px solid var(--border2); border-radius: 10px; color: var(--text); font-family: 'Inter', sans-serif; font-size: 0.9rem; padding: 10px 16px 10px 40px; outline: none; transition: border-color 0.15s; }
    .search-wrap input:focus { border-color: var(--accent); }
    .search-wrap input::placeholder { color: var(--muted2); }
    .search-icon { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); color: var(--muted); font-size: 1rem; pointer-events: none; }
    .no-results { text-align: center; padding: 32px; color: var(--muted); font-size: 0.85rem; display: none; width: 100%; max-width: 700px; }

    /* Recent tools */
    .section-label { width: 100%; max-width: 700px; font-size: 0.72rem; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 10px; }
    .recent-row { width: 100%; max-width: 700px; display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 24px; }
    .recent-chip { background: var(--surface); border: 1px solid var(--border2); border-radius: 8px; padding: 7px 14px; font-size: 0.82rem; color: var(--text); text-decoration: none; transition: border-color 0.15s, color 0.15s; display: flex; align-items: center; gap: 6px; }
    .recent-chip:hover { border-color: var(--accent); color: var(--accent); }
    .recent-chip .chip-icon { font-size: 0.9rem; }

    /* Category groups */
    .cat-block { width: 100%; max-width: 700px; margin-bottom: 28px; }
    .cat-label { font-size: 0.72rem; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid var(--border); }
    .tools-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

    /* Tool cards */
    .tool-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 18px 20px; text-decoration: none; color: var(--text); transition: border-color 0.15s, background 0.15s, transform 0.1s; display: flex; flex-direction: column; gap: 5px; position: relative; overflow: hidden; }
    .tool-card:hover { border-color: var(--accent-mid); background: var(--surface2); transform: translateY(-1px); }
    .tool-card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
    .tool-icon { font-size: 1.2rem; }
    .tool-arrow { font-size: 0.9rem; color: var(--muted2); transition: color 0.15s, transform 0.15s; }
    .tool-card:hover .tool-arrow { color: var(--accent); transform: translateX(2px); }
    .tool-name { font-size: 0.92rem; font-weight: 600; color: var(--text); }
    .tool-desc { font-size: 0.78rem; color: var(--muted); line-height: 1.5; }
    .tool-tag { display: inline-block; font-size: 0.66rem; font-weight: 500; padding: 2px 8px; border-radius: 20px; margin-top: 6px; width: fit-content; }
    .tag-js   { background: rgba(74,127,181,0.1);  color: var(--accent);  border: 1px solid rgba(74,127,181,0.2); }
    .tag-ai   { background: rgba(63,185,80,0.08);  color: #3fb950;        border: 1px solid rgba(63,185,80,0.2); }
    .tag-live { background: rgba(210,153,34,0.08); color: #d29922;        border: 1px solid rgba(210,153,34,0.2); }
    .tag-portfolio { background: rgba(74,127,181,0.06); color: var(--muted); border: 1px solid var(--border2); }

    /* Shortcut badge */
    .shortcut-badge { position: absolute; top: 10px; right: 10px; font-family: 'IBM Plex Mono', monospace; font-size: 0.65rem; color: var(--muted2); background: var(--bg); border: 1px solid var(--border); border-radius: 4px; padding: 1px 5px; }

    /* Footer */
    .kit-footer { width: 100%; max-width: 700px; text-align: center; font-size: 0.75rem; color: var(--muted2); padding: 8px 0 0; }

    @media (max-width: 600px) {
      .hero-title { font-size: 1.8rem; }
      .tools-grid { grid-template-columns: 1fr; }
      .shortcut-badge { display: none; }
      .api-row { flex-wrap: wrap; }
      .api-row input { min-width: 0; }
    }
  </style>
```

(This drops the dead `.nav-links`/`.nav-link` rules, the duplicate second `nav {}` block, and the duplicate second `.toast` block that existed in the original inline style — all now live once, correctly, in `styles.css`. The `body { padding: 16px 12px 48px; }` and `nav { flex-wrap: wrap; gap: 8px; }` mobile overrides are also dropped here since they're already in `styles.css`'s shared `@media (max-width: 600px)` block.)

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`**

Near the end of `<body>`, `index.html` currently has three inline `<script>` blocks for sidebar open/close, theme toggle, and toast (identifiable by `function openSidebar()`, `var THEME_KEY`, and `function showToast(`). Delete those three blocks and add a single script tag in `<head>`, right after the `styles.css` link:

```html
  <link rel="stylesheet" href="styles.css"/>
  <script src="app.js" defer></script>
```

Leave index.html's own remaining inline `<script>` (search filtering, API key save/load, recent-tools tracking, tool-card click tracking) exactly where it is and unchanged — it already calls `showToast()`/`toggleTheme()` by name, which will now come from `app.js`.

- [ ] **Step 3: Verify the page's own remaining inline script still parses**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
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
Expected: `OK, 1 inline block(s) checked` (only the page-specific script remains inline).

- [ ] **Step 4: Start the local server and verify in browser**

Run: `node serve.js` (background)

Then, using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/index.html`.
2. Check console messages at `error` level — expect zero errors.
3. Confirm the favicon request succeeds (no 404 for `favicon.svg` in console/network).
4. Click the theme toggle button; confirm the page visibly switches to light colors and back.
5. Click the hamburger menu button; confirm the sidebar slides in; click the overlay; confirm it closes.
6. Confirm at least one `.card-title` (if present on this page) shows the small accent-colored icon before its text — if `index.html`'s dashboard doesn't use `.card-title` (it uses its own `.hero`/`.cat-label` instead), skip this check for this task and rely on Task 6+ pages instead.
7. Confirm the dashboard's tool-card grid, hero section, and search box still render and look the same as before the migration (visual regression check).

Stop the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add index.html
git commit -m "Migrate index.html to shared styles.css/app.js and add favicon"
```

---

### Task 5: Phase 1 checkpoint — user review gate

**Files:** none (manual review task, no code changes)

- [ ] **Step 1: Start the server** — `node serve.js`, open `http://localhost:5173/index.html` in a real browser (not just automation).
- [ ] **Step 2: Ask the user to confirm the dashboard looks right** — favicon in the browser tab, nav wordmark, sidebar, theme toggle, overall spacing — before proceeding to Phase 2. This is the explicit checkpoint from the design spec ("you look at that one finished page and approve or adjust the direction").
- [ ] **Step 3: Do not proceed to Task 6 until the user explicitly approves.** If they request changes, make them against `styles.css`/`app.js`/`index.html` and re-verify (Task 4, Step 4) before asking again.

---

## Phase 2: Rollout (remaining 11 pages)

Every page currently duplicates the exact same shared boilerplate that Tasks 2–3 extracted into `styles.css`/`app.js` (verified byte-identical across `index.html`, `about.html`, `offer-builder.html`, `inventory.html` during planning). Each task below is fully self-contained (repeats the same shared-selector list and verification steps deliberately, since implementer subagents receive only their own task's text, not the surrounding plan prose). Because the procedure is identical and mechanical, and each page is independently revertible/testable, these 11 tasks are well suited to parallel dispatch (one subagent per page) under `subagent-driven-development`.

**The shared selectors being removed from each page's inline `<style>` in every task below** (all now live once in `styles.css`, Task 2): the `*,*::before,*::after` reset; `:root` (all custom properties); `body`; `nav`, `.nav-right`, `.logo`, `.logo span`, `.menu-btn`; `.sidebar-overlay`, `.sidebar`, `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`; `.card`, `.card-title`, `.card-title::before`, `.card-sub`; `.fields`, `.field`, `label`; `input`, `select`, `textarea`; `.btn-primary`, `.btn-ghost`, `.btn-accent`; `.spinner`, `@keyframes spin`; `.result-card`, `.result-header`, `.result-label`, `.result-actions`, `.output-text`; `.error-box`; `.divider`; `.tabs`, `.tab`; `.pills`, `.pill`; `.toast`; `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-sub`; and the `@media (max-width: 480px)` / `@media (max-width: 600px)` blocks that reference any of those selectors. Any rule in the page's current inline `<style>` that is NOT in this list is page-specific — keep it, in a `<style>` block that stays in `<head>`.

**The shared inline `<script>` content being removed from each page in every task below**: the block(s) containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, and `function showToast(` (pages vary in whether these are one combined `<script>` tag or split across two or three — delete all inline script content matching these names, regardless of how many `<script>` tags it spans). The page's own remaining inline `<script>` (its actual feature logic — untouched) stays exactly where it is.

### Task 6: Migrate `inventory.html` + upgrade its empty state

**Files:** Modify: `inventory.html`

**Interfaces:** Consumes `styles.css`/`app.js`/`favicon.svg` (Tasks 1–3). `loadItems()`/`saveItems()`/`render()` and all inventory CRUD logic (verified in the earlier bugfix session: reads/writes `localStorage` key `kit_inventory`) are unchanged.

- [ ] **Step 1: Replace the inline `<style>` block.** In `inventory.html`'s `<head>`, remove these shared selectors from the inline `<style>` block (all now live once in `styles.css`, Task 2): the `*,*::before,*::after` reset; `:root` (all custom properties); `body`; `nav`, `.nav-right`, `.logo`, `.logo span`, `.menu-btn`; `.sidebar-overlay`, `.sidebar`, `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`; `.card`, `.card-title`, `.card-title::before`, `.card-sub`; `.fields`, `.field`, `label`; `input`, `select`, `textarea`; `.btn-primary`, `.btn-ghost`, `.btn-accent`; `.spinner`, `@keyframes spin`; `.result-card`, `.result-header`, `.result-label`, `.result-actions`, `.output-text`; `.error-box`; `.divider`; `.tabs`, `.tab`; `.pills`, `.pill`; `.toast`; `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-sub`; and the `@media (max-width: 480px)` / `@media (max-width: 600px)` blocks that reference any of those selectors; keep every other rule (`inventory.html`'s own unique classes, e.g. `.invTable`/table styles, status pills, the add/edit modal) in a `<style>` block that remains in `<head>`. Add these two lines immediately before that remaining `<style>` block:

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg"/>
<link rel="stylesheet" href="styles.css"/>
```

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`.** Delete the inline script content containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, `function showToast(`. Add, once, right after the `styles.css` link:

```html
<script src="app.js" defer></script>
```

Leave `inventory.html`'s own remaining inline `<script>` (`loadItems`, `saveItems`, `render`, `openModal`, `saveItem`, `editItem`, `deleteItem`, etc.) exactly where it is and unchanged.

- [ ] **Step 3: Verify the page's own remaining inline script still parses.**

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
Expected: exit code 0, prints `OK, N inline block(s) checked` with no errors.

- [ ] **Step 4: Upgrade the empty state.** Currently (confirmed at the time of planning):

```html
<div class="empty-state" id="emptyState" style="display:none">No items yet — click "+ Add Item" to start tracking your stock.</div>
```

Replace with:

```html
<div class="empty-state" id="emptyState" style="display:none">
  <div class="empty-state-icon"></div>
  <div class="empty-state-title">No items yet</div>
  <div class="empty-state-sub">Start tracking stock to see it here.</div>
  <button class="btn-accent" onclick="openModal()">+ Add Item</button>
</div>
```

This reuses the existing `id="emptyState"` and the `render()` function's existing `empty.style.display = "block"/"none"` toggling — no JS changes needed, only the inner markup changes.

- [ ] **Step 5: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/inventory.html`.
2. Check console messages at `error` level — expect zero errors, and no 404s for `favicon.svg`, `styles.css`, or `app.js`.
3. Click the theme toggle; confirm colors switch and back. Open/close the sidebar via the hamburger button and the overlay.
4. Confirm the "Inventory Tracker" `.card-title` shows the small accent-colored icon before its text.
5. With an empty inventory (clear `localStorage` key `kit_inventory`, or use a fresh browser context), confirm the new empty state renders with icon/title/subtitle/button.
6. Click "+ Add Item" from the empty state; confirm it opens the add-item modal, and adding an item still works (saves via `saveItems`, table re-renders, empty state hides).
Stop the server after verifying.

- [ ] **Step 6: Commit**

```bash
git add inventory.html
git commit -m "Migrate inventory.html to shared design system, upgrade empty state"
```

---

### Task 7: Migrate `offer-builder.html` + upgrade its picker empty state

**Files:** Modify: `offer-builder.html`

**Interfaces:** Consumes `styles.css`/`app.js`/`favicon.svg` (Tasks 1–3). `renderPicker()`, `pickItem()`, `addLine()`, PDF export, and all offer-line logic (verified working in the earlier bugfix session) are unchanged.

- [ ] **Step 1: Replace the inline `<style>` block.** In `offer-builder.html`'s `<head>`, remove these shared selectors from the inline `<style>` block (all now live once in `styles.css`, Task 2): the `*,*::before,*::after` reset; `:root` (all custom properties); `body`; `nav`, `.nav-right`, `.logo`, `.logo span`, `.menu-btn`; `.sidebar-overlay`, `.sidebar`, `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`; `.card`, `.card-title`, `.card-title::before`, `.card-sub`; `.fields`, `.field`, `label`; `input`, `select`, `textarea`; `.btn-primary`, `.btn-ghost`, `.btn-accent`; `.spinner`, `@keyframes spin`; `.result-card`, `.result-header`, `.result-label`, `.result-actions`, `.output-text`; `.error-box`; `.divider`; `.tabs`, `.tab`; `.pills`, `.pill`; `.toast`; `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-sub`; and the `@media (max-width: 480px)` / `@media (max-width: 600px)` blocks that reference any of those selectors; keep every other rule (`offer-builder.html`'s own unique classes, e.g. line-items table, PDF preview layout, `.picker-overlay`/`.picker-item`/`.picker-empty`) in a `<style>` block that remains in `<head>`. Add these two lines immediately before that remaining `<style>` block:

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg"/>
<link rel="stylesheet" href="styles.css"/>
```

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`.** Delete the inline script content containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, `function showToast(`. Add, once, right after the `styles.css` link:

```html
<script src="app.js" defer></script>
```

Leave `offer-builder.html`'s own remaining inline `<script>` (`renderPicker`, `pickItem`, `addLine`, `addManual`, PDF export, totals/VAT calculation, etc. — the code fixed in the earlier bugfix session) exactly where it is and unchanged.

- [ ] **Step 3: Verify the page's own remaining inline script still parses.**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('offer-builder.html', 'utf8');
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
Expected: exit code 0, prints `OK, N inline block(s) checked` with no errors.

- [ ] **Step 4: Upgrade the inventory-picker empty state.** In `renderPicker()`, currently (confirmed at planning time, around the function's `items.length === 0` branch):

```js
if (items.length === 0) {
  body.innerHTML =
    "<div class='picker-empty'>" +
    "No items in your Inventory Tracker yet.<br>" +
    "<a href='inventory.html' style='color:var(--accent);text-decoration:none;font-weight:500'>Open Inventory</a>" +
    " to add stock, then come back." +
    "</div>";
  return;
}
```

Replace with:

```js
if (items.length === 0) {
  body.innerHTML =
    "<div class='empty-state'>" +
    "<div class='empty-state-icon'></div>" +
    "<div class='empty-state-title'>No inventory items yet</div>" +
    "<div class='empty-state-sub'>Add stock in the Inventory Tracker, then come back.</div>" +
    "<a class='btn-accent' href='inventory.html' style='text-decoration:none;display:inline-block'>Open Inventory</a>" +
    "</div>";
  return;
}
```

Remove the now-unused `.picker-empty` CSS rule from this page's remaining page-specific `<style>` block (it's superseded by the shared `.empty-state` classes).

- [ ] **Step 5: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/offer-builder.html`.
2. Check console messages at `error` level — expect zero errors, and no 404s for `favicon.svg`, `styles.css`, or `app.js`.
3. Click the theme toggle; confirm colors switch and back. Open/close the sidebar via the hamburger button and the overlay.
4. Confirm the "Offer Builder" `.card-title` shows the small accent-colored icon before its text.
5. With `localStorage` key `kit_inventory` empty/absent, click "+ Add item" and confirm the new empty state renders with a working "Open Inventory" link.
6. Seed one inventory item via `localStorage.setItem("kit_inventory", JSON.stringify([{id:"item_test1",name:"iPhone 12 Pro",condition:"Grade A",qty:3,buyPrice:250.5,status:"instock"}]))` (same technique used in the earlier bugfix session), reload, reopen the picker, confirm the item appears, and click it to confirm it's still added as an offer line correctly.
Stop the server after verifying.

- [ ] **Step 6: Commit**

```bash
git add offer-builder.html
git commit -m "Migrate offer-builder.html to shared design system, upgrade picker empty state"
```

---

### Task 8: Migrate `margin-calc.html`

**Files:** Modify: `margin-calc.html`

**Interfaces:** Consumes `styles.css`/`app.js`/`favicon.svg` (Tasks 1–3). This page's own margin-calculation logic is unchanged.

- [ ] **Step 1: Replace the inline `<style>` block.** In `margin-calc.html`'s `<head>`, remove the shared-selector rules listed in the Phase 2 intro above (reset, `:root`, `body`, `nav`/`.nav-right`/`.logo`/`.menu-btn`, `.sidebar*`, `.card`/`.card-title`/`.card-sub`, `.fields`/`.field`/`label`, `input`/`select`/`textarea`, `.btn-*`, `.spinner`, `.result-*`, `.error-box`, `.divider`, `.tabs`/`.tab`, `.pills`/`.pill`, `.toast`, `.empty-state*`, the two shared `@media` blocks) from the inline `<style>` block; keep every other rule (this page's own unique CSS, if any) in a `<style>` block that remains in `<head>`. Add these two lines immediately before that remaining `<style>` block:

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg"/>
<link rel="stylesheet" href="styles.css"/>
```

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`.** Delete the inline script content containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, `function showToast(`. Add, once, right after the `styles.css` link:

```html
<script src="app.js" defer></script>
```

Leave `margin-calc.html`'s own remaining inline `<script>` (buy price / fees / VAT / target margin calculation logic) exactly where it is and unchanged.

- [ ] **Step 3: Verify the page's own remaining inline script still parses.**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('margin-calc.html', 'utf8');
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
Expected: exit code 0, prints `OK, N inline block(s) checked` with no errors.

- [ ] **Step 4: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/margin-calc.html`.
2. Check console messages at `error` level — expect zero errors, and no 404s for `favicon.svg`, `styles.css`, or `app.js`.
3. Click the theme toggle; confirm colors switch and back. Open/close the sidebar via the hamburger button and the overlay.
4. Confirm the page's `.card-title` shows the small accent-colored icon before its text.
5. Fill in buy price, fees, VAT %, and target margin fields; submit; confirm the result card renders profit, gross margin %, and suggested sell price exactly as it did before this migration.
Stop the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add margin-calc.html
git commit -m "Migrate margin-calc.html to shared design system"
```

---

### Task 9: Migrate `bulk-calc.html`

**Files:** Modify: `bulk-calc.html`

**Interfaces:** Consumes `styles.css`/`app.js`/`favicon.svg` (Tasks 1–3). `addRow()`, `recalcRow()`, `deleteRow()`, and all bulk-calculation logic (including the `recalcRow`/`deleteRow` unescaped-quote fix from the earlier bugfix session) are unchanged.

- [ ] **Step 1: Replace the inline `<style>` block.** In `bulk-calc.html`'s `<head>`, remove these shared selectors from the inline `<style>` block (all now live once in `styles.css`, Task 2): the `*,*::before,*::after` reset; `:root` (all custom properties); `body`; `nav`, `.nav-right`, `.logo`, `.logo span`, `.menu-btn`; `.sidebar-overlay`, `.sidebar`, `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`; `.card`, `.card-title`, `.card-title::before`, `.card-sub`; `.fields`, `.field`, `label`; `input`, `select`, `textarea`; `.btn-primary`, `.btn-ghost`, `.btn-accent`; `.spinner`, `@keyframes spin`; `.result-card`, `.result-header`, `.result-label`, `.result-actions`, `.output-text`; `.error-box`; `.divider`; `.tabs`, `.tab`; `.pills`, `.pill`; `.toast`; `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-sub`; and the `@media (max-width: 480px)` / `@media (max-width: 600px)` blocks that reference any of those selectors; keep every other rule (this page's own unique CSS, e.g. `#bulkBody` table styles) in a `<style>` block that remains in `<head>`. Add these two lines immediately before that remaining `<style>` block:

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg"/>
<link rel="stylesheet" href="styles.css"/>
```

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`.** Delete the inline script content containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, `function showToast(`. Add, once, right after the `styles.css` link:

```html
<script src="app.js" defer></script>
```

Leave `bulk-calc.html`'s own remaining inline `<script>` (`addRow`, `recalcRow`, `deleteRow`, `getRowInputs`, CSV export, etc.) exactly where it is and unchanged.

- [ ] **Step 3: Verify the page's own remaining inline script still parses.**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('bulk-calc.html', 'utf8');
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
Expected: exit code 0, prints `OK, N inline block(s) checked` with no errors.

- [ ] **Step 4: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/bulk-calc.html`.
2. Check console messages at `error` level — expect zero errors, and no 404s for `favicon.svg`, `styles.css`, or `app.js`.
3. Click the theme toggle; confirm colors switch and back. Open/close the sidebar via the hamburger button and the overlay.
4. Confirm the page's `.card-title` shows the small accent-colored icon before its text.
5. Re-run the exact regression check from the earlier bugfix session: click "+ Add product", then in the new row set buy price to `100` and sell price to `150` (dispatch `input` events), and confirm `recalcRow` still fires — cost/profit/margin/suggested cells update (expect cost `120.00 лв`, profit `30.00 лв`, margin `20.0%` at default 20% VAT/0 fees, matching the bugfix session's verified output).
Stop the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add bulk-calc.html
git commit -m "Migrate bulk-calc.html to shared design system"
```

---

### Task 10: Migrate `deal-scorer.html`

**Files:** Modify: `deal-scorer.html`

**Interfaces:** Consumes `styles.css`/`app.js`/`favicon.svg` (Tasks 1–3). This page's own scoring logic is unchanged.

- [ ] **Step 1: Replace the inline `<style>` block.** In `deal-scorer.html`'s `<head>`, remove these shared selectors from the inline `<style>` block (all now live once in `styles.css`, Task 2): the `*,*::before,*::after` reset; `:root` (all custom properties); `body`; `nav`, `.nav-right`, `.logo`, `.logo span`, `.menu-btn`; `.sidebar-overlay`, `.sidebar`, `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`; `.card`, `.card-title`, `.card-title::before`, `.card-sub`; `.fields`, `.field`, `label`; `input`, `select`, `textarea`; `.btn-primary`, `.btn-ghost`, `.btn-accent`; `.spinner`, `@keyframes spin`; `.result-card`, `.result-header`, `.result-label`, `.result-actions`, `.output-text`; `.error-box`; `.divider`; `.tabs`, `.tab`; `.pills`, `.pill`; `.toast`; `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-sub`; and the `@media (max-width: 480px)` / `@media (max-width: 600px)` blocks that reference any of those selectors; keep every other rule (this page's own unique CSS, if any) in a `<style>` block that remains in `<head>`. Add these two lines immediately before that remaining `<style>` block:

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg"/>
<link rel="stylesheet" href="styles.css"/>
```

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`.** Delete the inline script content containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, `function showToast(`. Add, once, right after the `styles.css` link:

```html
<script src="app.js" defer></script>
```

Leave `deal-scorer.html`'s own remaining inline `<script>` (scoring calculation logic) exactly where it is and unchanged.

- [ ] **Step 3: Verify the page's own remaining inline script still parses.**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('deal-scorer.html', 'utf8');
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
Expected: exit code 0, prints `OK, N inline block(s) checked` with no errors.

- [ ] **Step 4: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/deal-scorer.html`.
2. Check console messages at `error` level — expect zero errors, and no 404s for `favicon.svg`, `styles.css`, or `app.js`.
3. Click the theme toggle; confirm colors switch and back. Open/close the sidebar via the hamburger button and the overlay.
4. Confirm the page's `.card-title` shows the small accent-colored icon before its text.
5. Fill in the deal-scoring fields (margin, demand, condition, supplier trust, liquidity) and submit; confirm the score result renders exactly as it did before this migration.
Stop the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add deal-scorer.html
git commit -m "Migrate deal-scorer.html to shared design system"
```

---

### Task 11: Migrate `currency.html`

**Files:** Modify: `currency.html`

**Interfaces:** Consumes `styles.css`/`app.js`/`favicon.svg` (Tasks 1–3). This page's own Frankfurter API conversion logic is unchanged.

- [ ] **Step 1: Replace the inline `<style>` block.** In `currency.html`'s `<head>`, remove these shared selectors from the inline `<style>` block (all now live once in `styles.css`, Task 2): the `*,*::before,*::after` reset; `:root` (all custom properties); `body`; `nav`, `.nav-right`, `.logo`, `.logo span`, `.menu-btn`; `.sidebar-overlay`, `.sidebar`, `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`; `.card`, `.card-title`, `.card-title::before`, `.card-sub`; `.fields`, `.field`, `label`; `input`, `select`, `textarea`; `.btn-primary`, `.btn-ghost`, `.btn-accent`; `.spinner`, `@keyframes spin`; `.result-card`, `.result-header`, `.result-label`, `.result-actions`, `.output-text`; `.error-box`; `.divider`; `.tabs`, `.tab`; `.pills`, `.pill`; `.toast`; `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-sub`; and the `@media (max-width: 480px)` / `@media (max-width: 600px)` blocks that reference any of those selectors; keep every other rule (this page's own unique CSS, if any) in a `<style>` block that remains in `<head>`. Add these two lines immediately before that remaining `<style>` block:

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg"/>
<link rel="stylesheet" href="styles.css"/>
```

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`.** Delete the inline script content containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, `function showToast(`. Add, once, right after the `styles.css` link:

```html
<script src="app.js" defer></script>
```

Leave `currency.html`'s own remaining inline `<script>` (Frankfurter API fetch/conversion logic) exactly where it is and unchanged.

- [ ] **Step 3: Verify the page's own remaining inline script still parses.**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('currency.html', 'utf8');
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
Expected: exit code 0, prints `OK, N inline block(s) checked` with no errors.

- [ ] **Step 4: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/currency.html`.
2. Check console messages at `error` level — expect zero errors, and no 404s for `favicon.svg`, `styles.css`, or `app.js`.
3. Click the theme toggle; confirm colors switch and back. Open/close the sidebar via the hamburger button and the overlay.
4. Confirm the page's `.card-title` shows the small accent-colored icon before its text.
5. Enter an amount, pick source/target currencies, and confirm a conversion still renders a result (network access to the Frankfurter API is required for this specific check — if unavailable in the verification environment, confirm instead that submitting shows the expected loading/error state without a JS exception).
Stop the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add currency.html
git commit -m "Migrate currency.html to shared design system"
```

---

### Task 12: Migrate `email-gen-general.html`

**Files:** Modify: `email-gen-general.html`

**Interfaces:** Consumes `styles.css`/`app.js`/`favicon.svg` (Tasks 1–3). This page's own Gemini API call logic is unchanged.

- [ ] **Step 1: Replace the inline `<style>` block.** In `email-gen-general.html`'s `<head>`, remove these shared selectors from the inline `<style>` block (all now live once in `styles.css`, Task 2): the `*,*::before,*::after` reset; `:root` (all custom properties); `body`; `nav`, `.nav-right`, `.logo`, `.logo span`, `.menu-btn`; `.sidebar-overlay`, `.sidebar`, `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`; `.card`, `.card-title`, `.card-title::before`, `.card-sub`; `.fields`, `.field`, `label`; `input`, `select`, `textarea`; `.btn-primary`, `.btn-ghost`, `.btn-accent`; `.spinner`, `@keyframes spin`; `.result-card`, `.result-header`, `.result-label`, `.result-actions`, `.output-text`; `.error-box`; `.divider`; `.tabs`, `.tab`; `.pills`, `.pill`; `.toast`; `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-sub`; and the `@media (max-width: 480px)` / `@media (max-width: 600px)` blocks that reference any of those selectors; keep every other rule (this page's own unique CSS, if any) in a `<style>` block that remains in `<head>`. Add these two lines immediately before that remaining `<style>` block:

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg"/>
<link rel="stylesheet" href="styles.css"/>
```

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`.** Delete the inline script content containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, `function showToast(`. Add, once, right after the `styles.css` link:

```html
<script src="app.js" defer></script>
```

Leave `email-gen-general.html`'s own remaining inline `<script>` (tone/language `.tabs`/`.pills` selection state, Gemini API call, output rendering) exactly where it is and unchanged.

- [ ] **Step 3: Verify the page's own remaining inline script still parses.**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('email-gen-general.html', 'utf8');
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
Expected: exit code 0, prints `OK, N inline block(s) checked` with no errors.

- [ ] **Step 4: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/email-gen-general.html`.
2. Check console messages at `error` level — expect zero errors, and no 404s for `favicon.svg`, `styles.css`, or `app.js`.
3. Click the theme toggle; confirm colors switch and back. Open/close the sidebar via the hamburger button and the overlay.
4. Confirm the page's `.card-title` shows the small accent-colored icon before its text.
5. Click through the `.tabs` and `.pills` (tone/language selectors); confirm the `active` state still toggles correctly on click. Actual Gemini API generation requires a real API key and is out of scope for this check — confirm only that submitting without a key still shows the existing error state (`.error-box`) without a JS exception.
Stop the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add email-gen-general.html
git commit -m "Migrate email-gen-general.html to shared design system"
```

---

### Task 13: Migrate `email-gen-gemini.html`

**Files:** Modify: `email-gen-gemini.html`

**Interfaces:** Consumes `styles.css`/`app.js`/`favicon.svg` (Tasks 1–3). This page's own Gemini API call logic is unchanged.

- [ ] **Step 1: Replace the inline `<style>` block.** In `email-gen-gemini.html`'s `<head>`, remove these shared selectors from the inline `<style>` block (all now live once in `styles.css`, Task 2): the `*,*::before,*::after` reset; `:root` (all custom properties); `body`; `nav`, `.nav-right`, `.logo`, `.logo span`, `.menu-btn`; `.sidebar-overlay`, `.sidebar`, `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`; `.card`, `.card-title`, `.card-title::before`, `.card-sub`; `.fields`, `.field`, `label`; `input`, `select`, `textarea`; `.btn-primary`, `.btn-ghost`, `.btn-accent`; `.spinner`, `@keyframes spin`; `.result-card`, `.result-header`, `.result-label`, `.result-actions`, `.output-text`; `.error-box`; `.divider`; `.tabs`, `.tab`; `.pills`, `.pill`; `.toast`; `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-sub`; and the `@media (max-width: 480px)` / `@media (max-width: 600px)` blocks that reference any of those selectors; keep every other rule (this page's own unique CSS, if any) in a `<style>` block that remains in `<head>`. Add these two lines immediately before that remaining `<style>` block:

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg"/>
<link rel="stylesheet" href="styles.css"/>
```

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`.** Delete the inline script content containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, `function showToast(`. Add, once, right after the `styles.css` link:

```html
<script src="app.js" defer></script>
```

Leave `email-gen-gemini.html`'s own remaining inline `<script>` (supplier-email fields, Gemini API call, output rendering) exactly where it is and unchanged.

- [ ] **Step 3: Verify the page's own remaining inline script still parses.**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('email-gen-gemini.html', 'utf8');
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
Expected: exit code 0, prints `OK, N inline block(s) checked` with no errors.

- [ ] **Step 4: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/email-gen-gemini.html`.
2. Check console messages at `error` level — expect zero errors, and no 404s for `favicon.svg`, `styles.css`, or `app.js`.
3. Click the theme toggle; confirm colors switch and back. Open/close the sidebar via the hamburger button and the overlay.
4. Confirm the page's `.card-title` shows the small accent-colored icon before its text.
5. Fill in the supplier-email form fields; confirm the form still accepts input and any `.tabs`/`.pills` selectors present still toggle correctly. Actual Gemini API generation requires a real API key and is out of scope for this check.
Stop the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add email-gen-gemini.html
git commit -m "Migrate email-gen-gemini.html to shared design system"
```

---

### Task 14: Migrate `email-gen-groq.html`

**Files:** Modify: `email-gen-groq.html`

**Interfaces:** Consumes `styles.css`/`app.js`/`favicon.svg` (Tasks 1–3). This page's own Groq API call logic is unchanged.

- [ ] **Step 1: Replace the inline `<style>` block.** In `email-gen-groq.html`'s `<head>`, remove these shared selectors from the inline `<style>` block (all now live once in `styles.css`, Task 2): the `*,*::before,*::after` reset; `:root` (all custom properties); `body`; `nav`, `.nav-right`, `.logo`, `.logo span`, `.menu-btn`; `.sidebar-overlay`, `.sidebar`, `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`; `.card`, `.card-title`, `.card-title::before`, `.card-sub`; `.fields`, `.field`, `label`; `input`, `select`, `textarea`; `.btn-primary`, `.btn-ghost`, `.btn-accent`; `.spinner`, `@keyframes spin`; `.result-card`, `.result-header`, `.result-label`, `.result-actions`, `.output-text`; `.error-box`; `.divider`; `.tabs`, `.tab`; `.pills`, `.pill`; `.toast`; `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-sub`; and the `@media (max-width: 480px)` / `@media (max-width: 600px)` blocks that reference any of those selectors; keep every other rule (this page's own unique CSS, if any) in a `<style>` block that remains in `<head>`. Add these two lines immediately before that remaining `<style>` block:

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg"/>
<link rel="stylesheet" href="styles.css"/>
```

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`.** Delete the inline script content containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, `function showToast(`. Add, once, right after the `styles.css` link:

```html
<script src="app.js" defer></script>
```

Leave `email-gen-groq.html`'s own remaining inline `<script>` (supplier-email fields, Groq API call, output rendering) exactly where it is and unchanged.

- [ ] **Step 3: Verify the page's own remaining inline script still parses.**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('email-gen-groq.html', 'utf8');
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
Expected: exit code 0, prints `OK, N inline block(s) checked` with no errors.

- [ ] **Step 4: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/email-gen-groq.html`.
2. Check console messages at `error` level — expect zero errors, and no 404s for `favicon.svg`, `styles.css`, or `app.js`.
3. Click the theme toggle; confirm colors switch and back. Open/close the sidebar via the hamburger button and the overlay.
4. Confirm the page's `.card-title` shows the small accent-colored icon before its text.
5. Fill in the supplier-email form fields; confirm the form still accepts input and any `.tabs`/`.pills` selectors present still toggle correctly. Actual Groq API generation requires a real API key and is out of scope for this check.
Stop the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add email-gen-groq.html
git commit -m "Migrate email-gen-groq.html to shared design system"
```

---

### Task 15: Migrate `product-desc.html`

**Files:** Modify: `product-desc.html`

**Interfaces:** Consumes `styles.css`/`app.js`/`favicon.svg` (Tasks 1–3). This page's own Gemini API call logic is unchanged.

- [ ] **Step 1: Replace the inline `<style>` block.** In `product-desc.html`'s `<head>`, remove these shared selectors from the inline `<style>` block (all now live once in `styles.css`, Task 2): the `*,*::before,*::after` reset; `:root` (all custom properties); `body`; `nav`, `.nav-right`, `.logo`, `.logo span`, `.menu-btn`; `.sidebar-overlay`, `.sidebar`, `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`; `.card`, `.card-title`, `.card-title::before`, `.card-sub`; `.fields`, `.field`, `label`; `input`, `select`, `textarea`; `.btn-primary`, `.btn-ghost`, `.btn-accent`; `.spinner`, `@keyframes spin`; `.result-card`, `.result-header`, `.result-label`, `.result-actions`, `.output-text`; `.error-box`; `.divider`; `.tabs`, `.tab`; `.pills`, `.pill`; `.toast`; `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-sub`; and the `@media (max-width: 480px)` / `@media (max-width: 600px)` blocks that reference any of those selectors; keep every other rule (this page's own unique CSS, if any) in a `<style>` block that remains in `<head>`. Add these two lines immediately before that remaining `<style>` block:

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg"/>
<link rel="stylesheet" href="styles.css"/>
```

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`.** Delete the inline script content containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, `function showToast(`. Add, once, right after the `styles.css` link:

```html
<script src="app.js" defer></script>
```

Leave `product-desc.html`'s own remaining inline `<script>` (device/condition/platform fields, Gemini API call, output rendering) exactly where it is and unchanged.

- [ ] **Step 3: Verify the page's own remaining inline script still parses.**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('product-desc.html', 'utf8');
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
Expected: exit code 0, prints `OK, N inline block(s) checked` with no errors.

- [ ] **Step 4: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/product-desc.html`.
2. Check console messages at `error` level — expect zero errors, and no 404s for `favicon.svg`, `styles.css`, or `app.js`.
3. Click the theme toggle; confirm colors switch and back. Open/close the sidebar via the hamburger button and the overlay.
4. Confirm the page's `.card-title` shows the small accent-colored icon before its text.
5. Fill in the product description form fields; confirm the form still accepts input and any `.tabs`/`.pills` selectors present still toggle correctly. Actual Gemini API generation requires a real API key and is out of scope for this check.
Stop the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add product-desc.html
git commit -m "Migrate product-desc.html to shared design system"
```

---

### Task 16: Migrate `about.html`

**Files:** Modify: `about.html`

**Interfaces:** Consumes `styles.css`/`app.js`/`favicon.svg` (Tasks 1–3). This page is static content (no data logic).

- [ ] **Step 1: Replace the inline `<style>` block.** In `about.html`'s `<head>`, remove these shared selectors from the inline `<style>` block (all now live once in `styles.css`, Task 2): the `*,*::before,*::after` reset; `:root` (all custom properties); `body`; `nav`, `.nav-right`, `.logo`, `.logo span`, `.menu-btn`; `.sidebar-overlay`, `.sidebar`, `.sidebar-header`, `.sidebar-logo`, `.close-btn`, `.sidebar-links`, `.sidebar-link`, `.sidebar-section`, `.sidebar-footer`; `.card`, `.card-title`, `.card-title::before`, `.card-sub`; `.fields`, `.field`, `label`; `input`, `select`, `textarea`; `.btn-primary`, `.btn-ghost`, `.btn-accent`; `.spinner`, `@keyframes spin`; `.result-card`, `.result-header`, `.result-label`, `.result-actions`, `.output-text`; `.error-box`; `.divider`; `.tabs`, `.tab`; `.pills`, `.pill`; `.toast`; `.empty-state`, `.empty-state-icon`, `.empty-state-title`, `.empty-state-sub`; and the `@media (max-width: 480px)` / `@media (max-width: 600px)` blocks that reference any of those selectors; keep every other rule (this page's own unique CSS, if any) in a `<style>` block that remains in `<head>`. Add these two lines immediately before that remaining `<style>` block:

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg"/>
<link rel="stylesheet" href="styles.css"/>
```

- [ ] **Step 2: Replace the shared inline `<script>` blocks with `app.js`.** `about.html` was read verbatim during planning: its theme/sidebar/toast scripts closely match the canonical version but its `applyTheme()` does not set `--danger`/`--success`/`--warning` at all (they were left at their dark-mode defaults even in light theme — a real, verifiable inconsistency this migration fixes). Delete the inline script content containing `var THEME_KEY`, `function applyTheme(`, `function toggleTheme(`, `function openSidebar()`, `function closeSidebar()`, `function showToast(`. Add, once, right after the `styles.css` link:

```html
<script src="app.js" defer></script>
```

Leave `about.html`'s own remaining inline `<script>` (sidebar toggle helpers already covered above — if none remain beyond the shared behavior, this page may end up with no page-specific inline `<script>` at all, which is fine) exactly where it is and unchanged.

- [ ] **Step 3: Verify the page's own remaining inline script still parses (if any remains).**

Run (from project root):
```bash
node -e "
const fs = require('fs');
const html = fs.readFileSync('about.html', 'utf8');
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
Expected: exit code 0 (0 or more blocks, none failing).

- [ ] **Step 4: Verify in browser.** Run: `node serve.js` (background). Using the Playwright MCP tools:
1. Navigate to `http://localhost:5173/about.html`.
2. Check console messages at `error` level — expect zero errors, and no 404s for `favicon.svg`, `styles.css`, or `app.js`.
3. Click the theme toggle; confirm colors switch to light theme correctly — specifically confirm any danger/success/warning-colored text or elements on this page now show the light-theme colors (`#cf222e`/`#1a7f37`/`#9a6700`) instead of staying on the dark-theme colors, verifying the inconsistency fix.
4. Open/close the sidebar via the hamburger button and the overlay.
5. Confirm the page's content renders correctly (no layout breakage from the CSS extraction).
Stop the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add about.html
git commit -m "Migrate about.html to shared design system, fix light-theme danger/success/warning colors"
```

---

## Phase 3: Final verification

### Task 17: Cross-page audit

**Files:** none (verification only; fix forward in whichever file(s) fail a check)

- [ ] **Step 1: Confirm no page still has an inline copy of the shared boilerplate.**

Run:
```bash
node -e "
const fs = require('fs');
const files = fs.readdirSync('.').filter(f => f.endsWith('.html'));
let bad = [];
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  if (/var THEME_KEY/.test(html) || /function openSidebar\(\)/.test(html) || /function showToast\(/.test(html)) bad.push(f);
}
if (bad.length) { console.error('Still has inline shared boilerplate:', bad); process.exit(1); }
console.log('OK — no page has leftover inline shared boilerplate');
"
```
Expected: `OK — no page has leftover inline shared boilerplate`.

- [ ] **Step 2: Confirm every page links the favicon and shared files.**

Run:
```bash
node -e "
const fs = require('fs');
const files = fs.readdirSync('.').filter(f => f.endsWith('.html'));
let bad = [];
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  if (!html.includes('href=\"styles.css\"') || !html.includes('href=\"favicon.svg\"') || !html.includes('src=\"app.js\"')) bad.push(f);
}
if (bad.length) { console.error('Missing shared file references:', bad); process.exit(1); }
console.log('OK — all ' + files.length + ' pages reference styles.css, app.js, and favicon.svg');
"
```
Expected: `OK — all 12 pages reference styles.css, app.js, and favicon.svg`.

- [ ] **Step 3: Full-project syntax sweep** (same technique used in the earlier bugfix session — extracts every non-external `<script>` block from every `.html` file and runs `node --check` on each).

Run:
```bash
node -e "
const fs = require('fs');
const path = require('path');
const os = require('os');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-check-'));
const files = fs.readdirSync('.').filter(f => f.endsWith('.html'));
let manifest = [];
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, i = 0;
  while ((m = re.exec(html))) {
    i++;
    if (/src=/i.test(m[1])) continue;
    const out = path.join(scratch, f.replace(/\.html$/, '') + '_block' + i + '.js');
    fs.writeFileSync(out, m[2]);
    manifest.push(out);
  }
}
console.log(manifest.join('\n'));
console.log('SCRATCH=' + scratch);
"
```
Then for each printed path, run `node --check <path>` and confirm no output/exit 0 for all of them.

- [ ] **Step 4: Mobile spot-check.** Using Playwright MCP's `browser_resize` (e.g. 375×812, iPhone-sized) on `index.html`, `inventory.html`, and `offer-builder.html`: confirm the sidebar menu button is reachable and opens/closes correctly, forms/tables don't overflow horizontally, and empty states render legibly.

- [ ] **Step 5: Commit any fixes found** during this audit as their own small commit(s), referencing which check caught the issue.

---

## Phase 4: Deployment

### Task 18: Push to GitHub

**Files:** none (git/hosting operations)

- [ ] **Step 1 (user-run): Authenticate the GitHub CLI**, if not already: `gh auth login` (interactive — the user completes this, not the agent).
- [ ] **Step 2: Create the GitHub repository and push.**

```bash
gh repo create kit-toolkit --public --source=. --remote=origin --push
```

(If the user prefers a different repo name/visibility, or already created the repo manually on github.com, use `git remote add origin <url>` then `git push -u origin master` instead.)

- [ ] **Step 3: Verify** — `git remote -v` shows `origin` pointing at the new GitHub repo, and the repo's GitHub page shows all files including the latest commit from Task 17.

---

### Task 19: Deploy to Cloudflare Pages + update README

**Files:** Modify: `README.md`

- [ ] **Step 1 (user-run): Connect Cloudflare Pages to the GitHub repo.** In the Cloudflare dashboard: Workers & Pages → Create → Pages → Connect to Git → select the `kit-toolkit` repo. Build settings: no build command (static site), output directory `/` (project root, since there's no build step).
- [ ] **Step 2 (user-run): Deploy** and note the resulting `*.pages.dev` URL (or custom domain, if configured).
- [ ] **Step 3: Update the README's placeholder demo link.**

In `README.md`, find:
```markdown
> [**kit-app.pages.dev**](https://kit-app.pages.dev) *(deploy link — update after Cloudflare Pages setup)*
```

Replace `kit-app.pages.dev` (both the link text and href) with the real URL from Step 2, and drop the `*(deploy link — update after Cloudflare Pages setup)*` note since it's now live.

- [ ] **Step 4: Verify** — open the real deployed URL in a browser, click through to at least Inventory and Offer Builder, confirm the favicon shows in the browser tab and the pages look identical to the local `serve.js` version verified in Task 17.

- [ ] **Step 5: Commit**

```bash
git add README.md
git commit -m "Update README with live deploy URL"
git push
```
