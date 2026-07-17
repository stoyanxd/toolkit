# KIT

**A browser-based productivity toolkit for electronics resellers.**

Built out of a real need — I work as a consultant at a B2B refurbished electronics company (procurement, supplier outreach, pricing, order management) and found myself doing the same repetitive tasks every day: calculating margins, drafting supplier emails, writing product listings. KIT replaces all of that with fast, focused tools that live entirely in the browser.

---

## Tools

| Tool | Description | API |
|---|---|---|
| **Margin Calculator** | Buy price, fees, VAT, target margin → profit, gross margin %, suggested sell price | None |
| **Bulk Calculator** | Calculate margins for multiple products at once — paste a list or edit inline, export CSV | None |
| **Deal Scorer** | Rate any deal across margin, demand, condition, supplier trust, and liquidity | None |
| **Grading Helper** | Check off condition flaws, get a standardized grade and a copy-ready listing description | None |
| **Currency Converter** | Live BGN / EUR / USD / GBP / RON / CHF rates for cross-border deals | Frankfurter |
| **Email Generator** | Any professional email — business, HR, follow-up, complaint — with tone and language control | Gemini |
| **Supplier Email Generator** | B2B procurement emails — orders, inquiries, negotiations, complaints | Gemini |
| **Product Description Generator** | Marketplace-ready listings for any device, condition, and platform | Gemini |
| **Inventory Tracker** | Full CRUD stock tracker — add items, track condition, cost basis, and sell status | None |
| **Offer Builder** | B2B purchase offers with line items, VAT, totals, and an inventory picker — export directly to PDF | None |

---

## Live demo

> [**toolkit.stoyan-g-georgiev02.workers.dev**](https://toolkit.stoyan-g-georgiev02.workers.dev/)

---

## Stack

- **Vanilla JavaScript** — no frameworks, no build step, no dependencies
- **HTML + CSS** — single-file tools, fully self-contained
- **Google Gemini API** — AI features (free tier, works directly from the browser)
- **Frankfurter API** — live exchange rates (free, no key needed)
- **localStorage** — API key and theme preference persist across sessions

---

## Why these technical choices

**No framework.** This was a deliberate choice to keep every file self-contained and portable. A reseller should be able to download a single `.html` file and use it offline. No `npm install`, no build pipeline, no breakage.

**Gemini over Claude for AI features.** Gemini passes its API key as a URL query parameter (`?key=`), which means it works from `file://` without hitting CORS restrictions. Claude uses `Authorization` headers which browsers block in local file context. This was a real debugging challenge that led to a deeper understanding of browser security models.

**Frankfurter for currency.** Completely free, no authentication, no rate limits for reasonable use, and maintained by the community. For a tool used daily by one person, it's the right call over paid FX APIs.

**localStorage for state.** No backend means no user accounts or auth infrastructure. For a single-user personal tool this is the right tradeoff — instant persistence, zero server costs, works offline.

---

## Getting started

1. Clone the repo or download the `KIT/` folder
2. Open `index.html` in your browser
3. Paste your [Gemini API key](https://aistudio.google.com/apikey) once on the dashboard — it's saved automatically
4. Use any tool from the nav or the dashboard cards

No server required. No install. Just open and use.

**Recommended: run it via a local server instead of double-clicking files.** Opening pages directly as `file://` works for most tools, but some browsers isolate `localStorage` per file rather than sharing it across pages in the same folder — which can make data added in one tool (e.g. Inventory Tracker) invisible to another (e.g. Offer Builder). To avoid this, serve the folder locally with the included zero-dependency script (requires only Node.js, no `npm install`):

```
node serve.js
```

Then open `http://localhost:5173` in your browser. All pages share one real origin, so `localStorage` works reliably everywhere.

---

## Project structure

```
KIT/
├── index.html              # Dashboard — links all tools, API key storage
├── styles.css              # Shared design system (theme, layout, components)
├── app.js                  # Shared behavior — sidebar, theme toggle, API key helpers
├── favicon.svg             # Site favicon
├── icon-mark.svg           # Brand mark used across pages
├── serve.js                # Zero-dependency local static server (fixes file:// localStorage isolation)
├── margin-calc.html        # Margin Calculator
├── bulk-calc.html          # Bulk Calculator
├── deal-scorer.html        # Deal Scorer
├── grading-helper.html     # Grading Helper (condition grading + description generator)
├── currency.html           # Currency Converter
├── email-gen-general.html  # General Email Generator (Gemini)
├── email-gen-gemini.html   # Supplier Email Generator (Gemini)
├── product-desc.html       # Product Description Generator (Gemini)
├── inventory.html          # Inventory Tracker
├── offer-builder.html      # Offer Builder (PDF export)
└── about.html              # About / architecture page
```

---

## Features

- **Polar Night design system** — consistent dark/light theme across all tools, toggle in the nav
- **Shared API key** — paste your Gemini key once on the dashboard, all tools read it from `localStorage`
- **Theme persistence** — light/dark preference saved across sessions
- **Inventory persistence** — stock data survives page refreshes and browser restarts
- **Responsive** — works on mobile and desktop
- **Keyboard shortcuts** — `Enter` or `Ctrl+Enter` to submit forms

---

## Background

I studied Economic Informatics at Plovdiv University "Paisii Hilendarski" and completed the JavaScript path at SoftUni. KIT is the project where those two worlds — business operations and web development — came together. Every tool in it solves a problem I actually face at work.

---

## Roadmap

- [x] Offer Builder with PDF export
- [ ] Generation history (save past emails and descriptions)
- [x] Deal Scorer (rate a deal across margin, demand, condition, supplier trust, liquidity)
- [ ] Micro-interactions and loading skeletons

---

## License

MIT
