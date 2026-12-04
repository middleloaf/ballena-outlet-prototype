# Changelog — Ballena Outlet site & bot

Progress record of what was built, when, and in what order. Standalone: nothing here depends on other docs.

**Reconstructed:** 2026-12-02, from the repository's git history (84 commits, 2026-11-02 → 2026-12-02) and the project's thread index (5 threads).

**Caveat:** the repository has no git tags, so version boundaries below are *inferred* from commit clusters and the version labels written into the site itself (`v3`, `v4`). Each boundary cites its commits so it can be checked. Dates are commit timestamps.

---

## Timeline

| Version | Window | Commits | Focus |
|---|---|---|---|
| v1 | 2026-11-02 → 11-12 | 12 | Static bilingual storefront |
| v2 | 2026-11-13 → 11-14 | 22 | Spreadsheet-backed inventory catalog |
| v3 | 2026-11-17 → 11-21 | 9 | Cloudflare Worker, public API, admin panel |
| v4 | 2026-11-27 → 12-02 | 41 | Contact/visit redesign, exports, WhatsApp buy cards, SEO |
| Bot | 2026-11-16 → 11-30 | — | Kapso WhatsApp workflow (outside this repo) |

---

## v1 — Static bilingual storefront

**2026-11-02 → 2026-11-12** · 12 commits · `6209d18` → `8137358`

Shipped:

- Spanish (`index.html`) and English (`en.html`) storefront with a flag-based language switch.
- Brand assets: supplied logo rasterized, then vectorized as SVG (`4310b85`), dolphin logo variant (`3bdade4`).
- Store content: address, hours, WhatsApp `6313 2925`, email, Facebook/Instagram/TikTok links.
- Social feeds embedded and repaired: TikTok/Facebook embeds (`1f0d11a`), feed order and Instagram reel (`8852f3a`).
- Prototype notices from the start (`3bdade4`, `54d62dd`).
- Layout scaling for 1080p/1440p (`c880a26`, `6f27098`, `8137358`).

Not present: any inventory. Product content was static copy only.

---

## v2 — Spreadsheet-backed inventory catalog

**2026-11-13 → 2026-11-14** · 22 commits · `3253fa8` → `8093e80`

Shipped:

- Inventory section on both home pages backed by a generated `data/inventory.json` (`3253fa8`), then populated from the store's control workbook (`fef2d3e`).
- Photo/flyer import pipeline: content-addressed filenames (`5c2d395`), matching by product code in metadata (`59f7dcc`, `0875dc3`), `photos/` and `flyers/` drop folders (`3786044`), unmatched-file reporting (`539c6bc`), filename-only matching after dropping `map.csv` (`339869f`).
- First flyer batch attached: BO-00317, BO-00339, BO-00717, BO-00803, BO-00920, BO-01286 (`dc2b3ed`).
- Source consolidation under `data/source` (`5aa08a7`); workbook untracked later in v3.
- `Makefile` and off-T3 run/deploy instructions (`db21567`).
- Policy documented: register discount stays off the site (`7acdb18`).
- Catalog features: price filter and sorting (`09f3fdf`), Home Improvement category and cache-busting (`c2c8466`), WhatsApp category cards removed (`aea2de0`).
- Split into compact home preview plus full catalog pages (`ebba658`).
- Prototype became a dismissible second-version popup (`7178d41`).
- Visual scaling passes: 75% client preview (`0fe2e50`), accessibility/copy/assets cleanup (`8cbd704`), +25% global scale (`3665786`), English sizing matched (`8093e80`).

Not present: server, database, admin UI, API. Inventory was a static JSON file regenerated locally.

---

## v3 — Cloudflare Worker, public API, admin panel

**2026-11-17 → 2026-11-21** · 9 commits · `95cb4a5` → `5769927`

Shipped:

- TRD written and merged (`95cb4a5`, `88ea373`).
- Workbook untracked; local-only sources documented (`4c90f93`).
- Deployed as a Cloudflare Worker with an inventory API for the Kapso bot — PR #1 (`43e7fae`).
- Store hours and SINPE Móvil number published on site and API — PR #3 (`e1a78e6`).
- Admin panel and admin API on the free plan: D1, KV, password login — PR #4 (`f4d5626`).
- Sample inventory shipped in-repo; real data lives in production — PR #5 (`4855682`).
- Site and admin panel labeled prototype v3 — PR #6 (`0b07531`).
- Hidden Spanish search aliases and undo for accidental removals (`5769927`).

Resulting surface: `/api/inventory/{id}`, `/api/inventory/search`, `/api/categories`, `/api/store`, `/api/openapi.json`; D1 schema `migrations/0001_init.sql`; admin auth (PBKDF2-SHA256, HMAC session, lockout), draft/review/publish with version history, 2 MB payload cap, CAS on revision.

Not present: Ganaova OS sync, Messenger bot.

---

## Bot — Kapso WhatsApp workflow

**2026-11-16 → 2026-11-30** · runs outside this repo · threads: "Connect Kapso Bot to Inventory Sheet", "Inventory API for Kapso Bot"

Built in the Kapso dashboard, so it leaves no commits here. What was specified and connected:

- Inbound WhatsApp message → Kapso Function node (plain JS, `async function handler(request, env)`) → Send Text. No agent node, no LLM in the request path.
- Lookup against the public API: `/api/inventory/{id}` for codes, `/api/inventory/search?q=&category=&min_price=&max_price=&limit=&lang=` for text queries. Category is a query parameter, not a separate endpoint.
- Reply format: `{name} ({id})`, published price in ₡ with dot thousands, published quantity, plus "confirm with the store before coming or paying".
- Failure handling: unknown code → not found; API/network failure → "could not check the inventory right now"; never reports "out of stock" on a failed lookup.
- Guardrails: no `otros` slug sent; empty category result treated as empty, not as an API failure; `sample: true` never shown as real stock.
- The API side shipped in PR #1 (`43e7fae`), so the bot had a stable surface to call.

Not built: Messenger bot (separate channel, later phase).

---

## v4 — Contact/visit redesign, exports, WhatsApp buy cards, SEO

**2026-11-27 → 2026-12-02** · 41 commits · `2fb31eb` → `13011e4`

Shipped:

- Availability CTAs pointed at the catalog (`2fb31eb`); layaway policy added, shipping messaging kept (`9b36f66`); "why people come back" removed (`a064ec9`).
- Navigation and policy copy: FAQ/transparency links (`3104145`), WhatsApp buttons emptied and made green (`f87c732`), separate inventory button (`dc97ef2`, `8a95e95`), FAQ consolidation (`8bbfc25`), API hours/availability wording (`a9ce6bb`).
- Contact/visit section rebuilt: store and contact merged (`5ce65c8`), single-panel redesign (`6fcf7b7`), Waze directions replacing Maps (`58ac5ee`), Waze pin (`2d4fcc8`), Maps listing link (`db03cda`), Maps embed plus Waze/WhatsApp icons (`bfc8a14`, `b1d66d8`), actual "OUTLET BALLENA Uvita" place embed (`20e6bf8`).
- Store photos: moved into and out of the visit panel (`2b78cf9`, `3885a45`, `3f92db9`), uncropped with click-to-enlarge lightbox (`8f764cb`), layout passes (`bc14e85`, `47b0b48`, `ca113fd`), mobile Waze button parity (`74ed186`), blurred storefront hero (`bef1740`).
- Prototype presentation: transparency label renamed (`a03e809`), corner badge (`50aff59`), header-edge button (`6f394ca`, `4152681`, `14aa006`), pallet-manifest hero card removed (`e784d6d`), flyers no longer called provisional (`ed5db7b`), nav label changed to Contact (`249ecaf`).
- Admin exports: published inventory CSV (`816a12f`) and Excel (`8ef8bdd`).
- Inventory cards buy on WhatsApp with logo (`b6db5ef`).
- Site labeled v4 prototype (`4570667`); domain-change note (`246b2b1`); live link in README (`4d8adb8`).
- SEO scaffolding: canonical URLs, `hreflang`, Open Graph/Twitter cards, geo meta, Store/WebSite/WebPage JSON-LD, `robots.txt`, `sitemap.xml` (`13011e4`).

Not present: public launch (`noindex` still on), Ganaova sync, Messenger bot, ownership transfer.

---

## Current state at HEAD (`13011e4`)

- Public pages: `index.html`, `en.html`, `inventario.html`, `inventory.html` — all `noindex, follow`; admin panel `noindex` by meta and by Worker header.
- Published inventory: 1,320 items, 2,220 units, ₡47.2M tag value; 7 categories (juguetes 541, hogar 414, textiles 153, electrodomesticos 140, mejoras_hogar 47, electronica 24, belleza 1); `version: 3` in `data/inventory.json`.
- Worker: route gate on `/api/*`, `/admin*`, `/data/inventory.json`, `/assets/inventory/*`; admin session auth; publish invariants (CAS on rev, publish-once versions, 2 MB cap).
- Data: D1 `ballena-inventory` (`state`, `versions`, `login_failures`, `admins`); KV `MEDIA` for photos.
- API: read-only, no per-caller quota; unknown category returns an empty list rather than an error; `sample: true` items are repo fixtures, not real stock.
- Bot: Kapso workflow reading the public API; deterministic JS, no LLM in the request path.

---

## Beyond v4 (planned, not built)

- Ganaova OS sync into the draft with a review gate on large diffs.
- Messenger bot (separate channel, reuses lookup logic).
- Public launch: `noindex` removal from the four public pages only, GBP claim, Waze place.
- Ownership transfer: repo, Cloudflare account, domain, admin accounts, secrets.

---

## Recorded activity

Not a timesheet — this is what the repository and thread logs can prove.

- **Code activity:** commit clusters span 9.5 hours across 11 days (2026-11-02 → 2026-12-02). This is hands-on-keyboard time around commits, not total project time; reading, testing and talking to the owner aren't captured.
- **Bot threads:** 10 runs between 11-16 and 11-30, plus 50 runs on 12-02 (≈58 minutes of agent runtime). Agent runtime is not human hours.
- **Unmeasured:** time in the Kapso dashboard, workbook clean-up, photo shoots, and owner conversations.

---

## Maintenance note

Because there are no tags, this changelog had to be inferred. Tag the boundaries going forward (`git tag v4 13011e4`) so the next entry is a `git log v4..HEAD` instead of a reconstruction.
