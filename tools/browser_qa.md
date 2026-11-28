# Browser visual QA

## 2026-11-29 — WhatsApp visibility and no-auth badge change

Per the latest instruction, only 化驗所優惠站 / 醫家健康 plans show WhatsApp branding. Since the 醫家 plan has been removed, this means the 5 featured plans (`e01`–`e05`) keep the WhatsApp logo and button; the 48 standard plans no longer show either. The exact badge text `無授權本平台代訂` is no longer displayed anywhere.

- `assets/js/app.js`: added `showWhatsApp(p)` (true only for `category === "featured"`), removed the `無授權本平台代訂` badge branch, made the card and detail WhatsApp buttons conditional, and replaced non-featured WhatsApp enquiry wording with centre-enquiry wording.
- About, plans, centres and plan-detail copy updated so nothing claims every plan has a WhatsApp button; site-wide platform contact, hero, header and footer links remain.
- All 7 pages now load `app.js?v=20261129a`.
- Local QA: `plans.html` keeps exactly 5 plan-card WhatsApp buttons plus header/footer; `plan-detail.html?id=e01` keeps its detail button; `plan-detail.html?id=a01` has only header/footer buttons and neutral enquiry wording; `centres.html` has no per-centre WhatsApp button; 0 console errors; `無授權本平台代訂` appears on none of the checked pages.
- `tools/validate_site.py`: `pages=7 plans=48 featured=5 images=53`, `errors=0 warnings=0`.

## 2026-11-27 — post-deploy comprehensive audit

Checked the deployed site again with cache-busting queries after the text-link arrow fix. No files were changed by this audit.

| Page | Images | Broken | Console errors | Banned wording | Bad WhatsApp links |
| --- | ---: | ---: | ---: | ---: | ---: |
| `/index.html` | 12 | 0 | 0 | 0 | 0 |
| `/plans.html` | 54 | 0 | 0 | 0 | 0 |
| `/plan-detail.html?id=e01` | 2 | 0 | 0 | 0 | 0 |
| `/centres.html` | 31 | 0 | 0 | 0 | 0 |
| `/items.html` | 1 | 0 | 0 | 0 | 0 |
| `/about.html` | 1 | 0 | 0 | 0 | 0 |
| `/partner.html` | 1 | 0 | 0 | 0 | 0 |

- All 7 pages load `style.css?v=20261127a`; all `.text-link svg` elements measure 16px; no console errors.
- All pages carry 4 versioned icon links; contact details, slogan `回饋社會．全民體檢`, 5 featured cards and 30 centres remain correct.
- Re-checked all 53 detail pages (`a01`–`a12`, `c01`–`c12`, `e01`–`e05`, `g01`–`g12`, `w01`–`w12`): every page has a title, substantial detail content, no `找不到此計劃` fallback, no broken images and no console errors.
- `tools/validate_site.py`: `pages=7 plans=48 featured=5 images=53`, `errors=0 warnings=0`.
- `tools/verify_live.py`: `errors=0 image_failures=0 ssl_ok=True`; 87 live images checked, no failures.

## 2026-11-27 — text-link arrow sizing fix

A follow-up 320px layout audit found that the inline arrow SVG inside `.text-link` had no CSS size, so the browser rendered it at about 297×297px on every page that used those links. Deployed in `8487be8`.

- `assets/css/style.css`: `.text-link svg` is fixed at 16×16 with `flex: 0 0 auto`; `.text-link` now wraps long labels instead of forcing `nowrap` overflow.
- All 7 pages now load `style.css?v=20261127a` so cached copies cannot keep the oversized icons.
- Live check after deployment: every `.text-link svg` measures 16px wide and each link sits inside its container; 0 horizontal overflow on all 7 pages at simulated 320px, 0 console errors.
- `tools/validate_site.py`: `pages=7 plans=48 featured=5 images=53`, `errors=0 warnings=0`.
- `tools/verify_live.py`: `errors=0 image_failures=0 ssl_ok=True`; 87 live images checked, no failures.

## 2026-11-27 — final live audit

Checked all 7 live pages with cache-busting queries. All lazy images were forced to load before counting.

| Page | Images | Broken | Console errors | Unwanted wording | Bad WhatsApp links |
| --- | ---: | ---: | ---: | ---: | ---: |
| `/index.html` | 12 | 0 | 0 | 0 | 0 |
| `/plans.html` | 54 | 0 | 0 | 0 | 0 |
| `/plan-detail.html?id=e01` | 2 | 0 | 0 | 0 | 0 |
| `/centres.html` | 31 | 0 | 0 | 0 | 0 |
| `/items.html` | 1 | 0 | 0 | 0 | 0 |
| `/about.html` | 1 | 0 | 0 | 0 | 0 |
| `/partner.html` | 1 | 0 | 0 | 0 | 0 |

- All pages use 4 versioned meta/icon links and show the required contact details.
- All WhatsApp links start with `https://wa.me/85246151993`.
- Homepage shows 5 featured cards; centre list shows 30 centres; no `E06` or removed centre remains.
- `tools/validate_site.py`: `pages=7 plans=48 featured=5 images=53`, `errors=0 warnings=0`.
- `tools/verify_live.py`: `errors=0 image_failures=0 ssl_ok=True`; 87 live images checked.
- All 53 detail pages (`e01`–`e05` plus all 48 standard plans) rendered their plan content, with 0 missing-plan fallbacks, 0 broken images and 0 console errors.

## 2026-11-25 — E06 plan removed

Removed `e06` / 醫家 EPH2.0 升級檢查計劃（58項）from `data/featured.js`, together with `assets/images/e06.webp` and its build-tool references. Featured plans are now `e01`–`e05`; image references total 53. Validators no longer check E06 phone or addresses. With no remaining plan, 醫家健康體檢中心 no longer appears in the centre list.

- All 7 pages now load `data/featured.js?v=20261125d`, `data/plans.js?v=20261125d` and `data/items.js?v=20261125d` where used, so cached copies cannot restore the removed plan.
- `tools/validate_site.py`: `pages=7 plans=48 featured=5 images=53`, `errors=0 warnings=0`.

## 2026-11-25 — wording update

Replaced all second-person singular and plural wording in site copy with `大家`, including WhatsApp prefill text and the DNS setup note. A full repository search now returns 0 matches for the old second-person forms.

## 2026-11-25 — mobile header WhatsApp alignment

The top-right WhatsApp button was overflowing on narrow screens because the inline SVG had no fixed size and the header kept desktop gaps while showing the full label.

- `assets/js/app.js`: the header CTA label is wrapped in `.header-cta-label` and the link has `aria-label="WhatsApp 查詢"`.
- `assets/css/style.css`: header SVG is fixed at 18×18 with `line-height: 1`; at `max-width: 760px` the header gap is 10px, the label is hidden and the CTA becomes a 36×36 green circle pinned to the right edge.
- All 7 pages now load `style.css?v=20261125b` and `app.js?v=20261125c` so cached copies cannot keep the old header layout.
- Simulated 375px and 320px layout: brand, menu toggle and WhatsApp circle all stay inside the header container; WhatsApp sits at the far right with no horizontal overflow.
- `tools/validate_site.py`: `pages=7 plans=48 featured=6 images=54`, `errors=0 warnings=0`; 0 console errors.

## 2026-11-25 — browser/meta icon replacement

Deployed in `bce1853` with a follow-up root `favicon.ico` fallback. The browser/meta icon was rebuilt from `assets/images/logo-mrlab.png`. All 7 pages now link to versioned `favicon.ico?v=20261125`, `favicon.svg?v=20261125`, `favicon.png?v=20261125` and `apple-touch-icon`.

- Local QA: 7/7 pages returned all four icon links with status 200, matching MIME types and valid ICO/PNG headers; 0 console errors.
- `tools/validate_site.py`: `pages=7 plans=48 featured=6 images=54`, `errors=0 warnings=0`.
- Live QA used `fetch` with `cache: 'no-store'` to bypass the CDN HTML cache: 7/7 pages returned the new versioned icon links and all icon assets returned status 200.
- Live `favicon.svg` contains the embedded MR Lab logo data and no longer contains the previous heartbeat mark; live `favicon.png` is 17,170 bytes with valid PNG header bytes.
- Live root `favicon.ico` now returns `image/x-icon` at 12,045 bytes; before this follow-up it returned 404.
- `tools/verify_live.py` now recognises ICO magic bytes; final run: `errors=0 image_failures=0 ssl_ok=True`; 88 live images checked, no failures.
- The host sends `Cache-Control: max-age=600` for HTML. A hard refresh or a fresh tab may be needed once before an old cached tab shows the new browser icon.

## 2026-11-25 — centre logo rebuild, live verification

Deployed commit `9f99665` (includes the `00aea66` logo rebuild). Checked the live site with a cache-busting query. All lazy-loaded images were forced to load before counting.

| Page | Images | Broken | Centre thumbnails | Unwanted wording | Console errors |
| --- | ---: | ---: | ---: | ---: | ---: |
| `/index.html` | 13 | 0 | 6/6 at 640×240 | 0 | 0 |
| `/plans.html` | 55 | 0 | 0 | 0 | 0 |
| `/plan-detail.html?id=e06` | 2 | 0 | 0 | 0 | 0 |
| `/centres.html` | 32 | 0 | 31/31 at 640×240 | 0 | 0 |
| `/items.html` | 1 | 0 | 0 | 0 | 0 |
| `/about.html` | 1 | 0 | 0 | 0 | 0 |
| `/partner.html` | 1 | 0 | 0 | 0 | 0 |

Additional checks:

- `tools/verify_live.py`: `errors=0 image_failures=0 ssl_ok=True`; 85 live images checked, no failures.
- All 31 centre thumbnails are uniform 640×240 PNGs, fully inside the canvas with no clipping or edge contact.
- Logo identity was re-checked against each centre’s official website and recorded in `tools/logo_sources.json`; centres without a standalone centre-specific mark use an exact-name wordmark.
- Index 27 (`香港仁和體檢`) uses the darker official re:HEALTH asset so it remains legible on the light panel.
- Index 20 (`明德醫療中心`) uses an exact-name wordmark because no centre-specific mark is published; index 22 (`聯合醫務`) uses the corporate site’s transparent UMP logo.
- Final automated audit: 30 manifest entries, 31 valid PNGs, 31 mapping refs, 0 banned wording, and WhatsApp numbers limited to `85246151993`.
- Centre order is `香港生物醫學核心化驗所` → `醫家健康體檢中心` → `美邦醫學體檢中心`.
- Homepage slogan renders as `回饋社會．全民體檢`.
- Centre cards contain no authorisation / booking sentences; the required note remains on plan cards, plan detail and WhatsApp prefill.
- Every WhatsApp link uses `https://wa.me/85246151993` and renders in official green.
- Footer shows only `WhatsApp / 電話：4639 4019` and `電郵：info@welldonemarketinghk.com`; no old phone, Gmail or Facebook copy.
- E06 detail and centre pages retain phone `6661 8628`, all four addresses and the three opening-hour lines.
- Item glossary renders 102 `<details>` rows; clicking a row opens it, and category chips filter correctly.

## 2026-11-25 — centre logo rebuild, local pre-deploy QA

Checked the local build at `http://127.0.0.1:8765` with a cache-busting query. All lazy-loaded images were forced to load before counting.

| Page | Images | Broken | Centre thumbnails | Unwanted wording | Console errors |
| --- | ---: | ---: | ---: | ---: | ---: |
| `/index.html` | 13 | 0 | 6/6 at 640×240 | 0 | 0 |
| `/plans.html` | 55 | 0 | 0 | 0 | 0 |
| `/plan-detail.html?id=e06` | 2 | 0 | 0 | 0 | 0 |
| `/centres.html` | 32 | 0 | 31/31 at 640×240 | 0 | 0 |
| `/items.html` | 1 | 0 | 0 | 0 | 0 |
| `/about.html` | 1 | 0 | 0 | 0 | 0 |
| `/partner.html` | 1 | 0 | 0 | 0 | 0 |

## 2026-11-24 — previous live release

Checked the deployed site with a cache-busting query. All lazy-loaded images were forced to load before counting.

| Page | Images | Broken | Unwanted wording | Console errors |
| --- | ---: | ---: | ---: | ---: |
| `/index.html` | 13 | 0 | 0 | 0 |
| `/plans.html` | 55 | 0 | 0 | 0 |
| `/plan-detail.html?id=e06` | 2 | 0 | 0 | 0 |
| `/centres.html` | 32 | 0 | 0 | 0 |
| `/items.html` | 1 | 0 | 0 | 0 |
| `/about.html` | 1 | 0 | 0 | 0 |
| `/partner.html` | 1 | 0 | 0 | 0 |
