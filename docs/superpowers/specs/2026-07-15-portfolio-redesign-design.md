# KIT — Portfolio Redesign

**Date:** 2026-07-15
**Status:** Approved, ready for implementation planning

## Context

KIT is a 12-page vanilla HTML/CSS/JS toolkit for electronics resellers (margin calculator, inventory tracker, offer builder, email generators, etc). It already has a consistent dark "Polar Night" design system (GitHub Dark-inspired palette), light/dark theme toggle, and a shared sidebar nav pattern — copy-pasted inline into every page.

Two real bugs were just fixed (unescaped-newline and unescaped-quote JS syntax errors that silently broke the Offer Builder item picker and the Bulk Calculator's Add Row button). This spec covers the follow-up: preparing KIT to go into the user's portfolio as a live, clickable app.

## Goal

Make KIT look and feel professional enough to link directly from a portfolio, as a live deployed app people will actually click through — not just screenshots. Keep the existing dark dev-tool identity; refine and unify rather than rebrand.

## Non-goals

- No new product features or functional changes beyond the redesign itself.
- No framework/build-step adoption — stays zero-dependency vanilla HTML/CSS/JS, per the project's existing stated philosophy (see README "Why these technical choices").
- No new color identity — the existing palette (`#0d1117`/`#161b22`/`#21262d`, accent `#4A7FB5`) stays as-is.

## Design system

**Palette:** unchanged (see `index.html` `:root` tokens — bg/surface/surface2/border/border2/accent/text/muted/danger/success/warning). Both light and dark theme variants already exist and stay.

**Spacing:** lock to an 8px grid. Audit and fix current drift (e.g. card title→subtitle gaps vary between 2px/none/24px across pages for the same relationship; card padding varies 16px/18px/28px across pages without a clear reason).

**Typography:** Inter (body) + IBM Plex Mono (wordmark, code-like values) — unchanged. Tighten the type scale so heading/label/body sizes are drawn from a fixed set rather than ad-hoc rem values per page.

**Brand mark:** new circuit-chip SVG mark (approved via visual mockup) — a chip outline with circuit traces in accent blue, directly referencing the electronics-reseller domain. Used as:
- Favicon (all pages)
- Small icon next to the "KIT" wordmark in nav
- Icon prefix on card/section headers (replacing the current inconsistent ad-hoc emoji icons on the dashboard only)
- Base illustration for empty states (scaled down, muted)

**Empty states:** replace plain centered text (e.g. Inventory's `"No items yet — click..."` single line) with icon + heading + subtext + CTA button, using the circuit mark. Applied to every "no data yet" surface: Inventory table, Offer Builder's inventory picker, and any similar empty view.

**Section headers:** card title gets a small circuit-icon prefix; title→subtitle spacing locked to 6px, subtitle→content locked to 24px, applied uniformly (see approved mockup comparing Offer Builder's current header to the proposed one).

## Architecture change: shared CSS/JS

Currently each of the 12 HTML files inline-duplicates the entire design system (~200+ lines of CSS, theme toggle JS, sidebar JS, toast JS, each copy-pasted). This was originally a deliberate choice (README: "single-file tools, fully self-contained... download a single .html file and use it offline") but is now actively working against the redesign goal — any consistency fix has to be applied 12 times and will drift.

**Decision (confirmed with user):** extract to shared files, since the app will now be used as a hosted live site rather than distributed as standalone files.

- `styles.css` — all shared tokens, layout, component styles (buttons, cards, inputs, nav, sidebar, toasts, empty states, tool cards).
- `app.js` — shared behavior: theme toggle + persistence, sidebar open/close, toast helper, empty-state icon injection helper.
- Each page's `<script>` keeps only its own page-specific logic (calculator math, inventory CRUD, offer line items, etc.) — unchanged from current behavior, just no longer carrying duplicated shared code.
- Trade-off accepted: pages are no longer individually portable as single downloadable files. Given the "live app" portfolio format, this is the right call.

## Rollout plan (flagship-first)

1. **Phase 1 — Foundation on the dashboard.** Build `styles.css` / `app.js` against `index.html` as the live reference: new mark, spacing grid, section-header icons, favicon, updated nav. This is the checkpoint the user approves before wider rollout (already validated in principle via mockups; final review happens against the real working page).
2. **Phase 2 — Rollout**, in priority order:
   - Inventory Tracker
   - Offer Builder
   - Margin Calculator, Bulk Calculator
   - Deal Scorer
   - Currency Converter
   - Email Generator, Supplier Email (Gemini), Supplier Email (Groq)
   - Product Description Generator
   - About / Architecture
   Each page: swap inline styles/scripts for the shared files, apply empty-state/section-header patterns where relevant, verify responsive behavior at mobile widths, spot-check in browser (per this project's established practice of verifying UI changes live, not just visually reading the diff).
3. Existing `serve.js` (added in the earlier bugfix session) remains the local dev workflow for verification throughout.

## Deployment

- `git init` the project (currently not a git repo), commit history reflecting the redesign work.
- Push to a new GitHub repository — user runs `gh auth login` (or creates the repo manually) since this requires interactive auth not available to the agent.
- Connect Cloudflare Pages to the GitHub repo — user completes the one-time connect/OAuth step in the Cloudflare dashboard.
- Update README's placeholder live-demo link (`kit-app.pages.dev`) once the real URL is known.

## Testing / verification

- No automated test suite exists or is being introduced (matches project's zero-tooling philosophy). Verification is manual, in-browser, per page, using the existing `serve.js` local server — consistent with how the two recent bugs were caught and fixed (browser-driven verification, not just code reading).
- After Phase 1, the dashboard gets an explicit visual/functional check before Phase 2 rollout begins.
- After Phase 2, a final pass across all 12 pages checks: shared file references correct, no broken inline-style remnants, favicon present everywhere, empty states render correctly, mobile widths spot-checked on at least Inventory, Offer Builder, and the dashboard (most layout-complex pages).

## Decisions resolved during self-review

- **Favicon format:** SVG favicon (`<link rel="icon" type="image/svg+xml">`), matching the zero-build-step philosophy — no separate build/conversion step needed, and supported by all current browsers. No ICO fallback.
- **README scope:** the user's polish-priority selection (branding, micro-interactions, responsive, visual consistency) did not include a README/case-study rewrite. This spec updates only the live-demo link in the README (see Deployment) — no narrative rewrite. A README case study pass is a candidate for separate future work, not part of this implementation.
