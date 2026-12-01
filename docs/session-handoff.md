# Session handoff — spacelift.online

**Written:** 2026-09-10 · **Updated:** 2026-12-01 (launch-finishing pass; §0 is current, §1–§2 are the 2026-09-10 record).
**State:** `main` is deployed. The branch `launch/finish-unfinished` holds fixes that are **not merged, not pushed and not deployed**.

Read this first, then [`../STATUS.md`](../STATUS.md) for the checklist and open
decisions, then [`modernization-results.md`](./modernization-results.md) for
what changed in the modernization and why.

---

## 0. Where everything stands — 2026-12-01

|                    |                                                                                              |
| ------------------ | -------------------------------------------------------------------------------------------- |
| `main`             | `f3b0c2e` (2026-10-30), in sync with `origin/main` as of the local refs                      |
| `gh-pages`         | `e9a273e` = "Deploy f3b0c2e" (2026-10-30) — the live site is `main`                          |
| Unreleased work    | `launch/finish-unfinished`, local only, branched from `main`                                 |
| Working tree       | `.missions/clients.md` carries an uncommitted edit that predates this pass; left untouched   |
| CI                 | Not re-checked on 2026-12-01. The deploy job is gated off and **skipped**, see `deploy.md`   |
| Lighthouse numbers | Last measured 2026-09-10 / 09-13 (§1, `perf-ceiling.md`). Not re-run since                   |

### What `launch/finish-unfinished` changes

- **Mobile booking path.** The hero shows "Book Your Estimate" on phones
  (it was hidden below `md`), and `#contact` now has a scroll margin at every
  width so the "Start Your Spacelift" heading is not cut off on arrival.
- **Hero and square-gallery sharpness.** `sizes` declared the slot width, but
  both are 3:2 photographs `object-cover`ed into taller slots, so the bitmap
  is drawn at 1.5x the slot height/width. See the `sizes` note in §3 and the
  comments in `src/sizes.ts`. Quality is unchanged at 50.
- **Lead tracking.** `submit_form` (fired before the request, so it counted
  failures) is now `form_submit_attempt`; `generate_lead` fires only when
  formcarry accepts the submission. `click-image-arrow` is
  `image_arrow_clicked`. **Any GA4 report, audience or key event keyed on the
  old names has to be re-pointed**, and `generate_lead` should be marked as a
  key event in GA4 — neither can be done from the repository.
- **Enquiry source.** `utm_*` parameters and `document.referrer` are captured
  at page load (`src/utils/attribution.ts`) and sent with the form, so the
  enquiry email shows where the visitor came from. `referrer` reads `(none)`
  for direct visits.
- **Honeypot.** The form sends formcarry's `_gotcha` field from an off-screen,
  `aria-hidden` input. This replaces the "spam protection: out of scope" line
  that used to sit in §5; anything stronger (CAPTCHA, rate limiting) is still
  a product decision.
- **Process carousel.** Step buttons select on click and focus only. They
  used to select on hover, which made the carousel jump as the cursor crossed
  them while scrolling.
- **Housekeeping.** Manifest description matches the meta description, the
  gtag comment in `index.html` is accurate, `sitemap.xml` has a `lastmod`.

### The cost of the sharper hero

Correctly sized candidates are larger files. Hero AVIF bytes, before → after:

| Viewport         | Before             | After               |
| ---------------- | ------------------ | ------------------- |
| 1440x900, DPR 1  | 960w, 20.5 kB      | 1280w, 33.5 kB      |
| 1440x900, DPR 2  | 1920w, 70.5 kB     | 2560w, 119.5 kB     |
| 390x844, DPR 2   | 960w, 20.5 kB      | 1920w, 70.5 kB      |
| 390x844, DPR 3   | 1280w, 33.5 kB     | 2560w, 119.5 kB     |

On the `tools/measure-perf.ts` profile (Pixel 5, Slow-4G, 4x CPU, analytics
blocked) total transfer went from 312 kB to 363 kB and LCP from roughly 1.4–1.7 s to
1.6–2.1 s across repeated runs on a local preview — inside the 2.5 s budget,
but a real cost, because the preloaded hero shares the link with the bundle.
Dropping the hero to quality 40 recovers most of the bytes (1920w: 45 kB) but
is visibly softer on a DPR-1 desktop, which is why it was not done. If that
LCP margin matters more than phone sharpness, the lever is a separate,
lower-quality mobile source via `Picture`'s `media` prop — the preload plugin
would need a matching `media` attribute.

The `max()`/`calc()` syntax in `SIZES.hero` was verified in Chromium only. A
browser that cannot parse it falls back to `100vw`, which is the old behaviour
on phones and an over-fetch on desktop — never a broken image.

---

## 1. Where everything stood on 2026-09-10

> Historical. The table below is the state after the SEO + Lighthouse block;
> §0 has the current refs.

|                                        |                                                                |
| -------------------------------------- | -------------------------------------------------------------- |
| `main`                                 | `48bba1e` — local and origin in sync, working tree clean       |
| `gh-pages`                             | `78bf860` = "Deploy e7a2408"                                   |
| Deployed tree vs fresh build of `main` | **all 661 files byte-identical**                               |
| Pending site changes                   | **none** (`main` is 1 commit ahead; docs only)                 |
| CI on `main`                           | green                                                          |
| `pnpm audit`                           | clean, including `--prod`                                      |
| Production                             | apex 200, `http`→301→https, `www`→301→apex, cert to 2026-10-27 |

**Live Lighthouse against production, 2026-09-10 (post-polish):**

|         | Perf       | A11y    | Best practices | SEO     |
| ------- | ---------- | ------- | -------------- | ------- |
| Mobile  | **99**     | **100** | **100**        | **100** |
| Desktop | **100**    | **100** | **100**        | **100** |

Mobile is the median of 5 runs; desktop the median of 3. Mobile performance
samples were `[84, 99, 82, 99, 99]` — the two low readings had a
`server-response-time` of 96–101 ms against 10–19 ms on the others, with
byte-identical payloads, so the variance is GitHub Pages origin latency rather
than the page. It is also exactly what the held Cloudflare edge would smooth out.
**Always take a median of several runs here; a single sample will mislead you.**

Mobile metrics (median of 5): FCP 1.45 s · **LCP 2.04 s** · TBT 48 ms ·
**CLS 0** · SI 1.51 s. Total byte weight 1,003 KiB, down from 1,090 KiB.

Earlier in the same session, before the wordmark work, this read mobile
98/100/100/100 and desktop 97/100/100/100.

Reproduce with:

```sh
npx lighthouse@13.4.1 https://spacelift.online/ --output=json \
  --output-path=/tmp/lh-mobile.json --chrome-flags="--headless=new" --quiet
npx lighthouse@13.4.1 https://spacelift.online/ --preset=desktop --output=json \
  --output-path=/tmp/lh-desktop.json --chrome-flags="--headless=new" --quiet
```

Lighthouse _does_ run in this environment, contrary to what the baseline document
assumed back in August. The baseline's LCP/CLS figures came from a hand-rolled
Playwright harness instead; both are legitimate, but Lighthouse is the right
tool now that the target is a score.

---

## 2. The SEO + Lighthouse block — completed 2026-09-10

Kept in full because the reasoning matters more than the outcome: it records what
was deliberately *not* done and why, which is the part a future session is most
likely to undo by accident.

### Read this before planning SEO work

**Lighthouse SEO is already 100/100 — 10 of 10 audits passing, 0 failing.**
There is no Lighthouse SEO work left to do. Anything further is real-world SEO,
not score-chasing, and the honest list is short:

- **Structured data. ✅ PARTIALLY DONE 2026-09-10.** A safe subset now ships in
  `index.html` — in the HTML shell rather than the React tree, so crawlers see
  it without executing JS. `ProfessionalService` + `WebSite`, carrying name,
  URL, logo, description, `areaServed`, founder, services, hourly rate and
  `sameAs`. Every value is already stated publicly on the page. Note Lighthouse
  scores `structured-data` as a _manual_ audit, so this does not move the number
  and was never going to.

  **Deliberately omitted — decisions, not oversights:**
  - **No `address`, `telephone` or `geo`.** Spacelift is run from the owner's
    home and none of those appears anywhere on the site. A service-area business
    should not publish a residential address; Google's guidance is to express
    coverage with `areaServed`. `src/structured-data.test.ts` asserts they never
    appear, because every `LocalBusiness` example on the web includes a street
    address and pasting one in later would be an easy mistake.
  - **No `aggregateRating`.** The nine testimonials carry no numeric ratings and
    the five-star graphic is a marketing claim, not an aggregation. Inventing a
    `ratingValue`/`reviewCount` would be fabricated data and risks a manual
    action.
  - **No `review`.** Google does not permit a business to mark up reviews about
    itself on its own site.

  Both rating items need a real review source to be done honestly, which is
  exactly what a Google Business Profile provides — see below.
- **Google Business Profile** is almost certainly worth more to this business
  than anything in the codebase. Out of our scope, worth saying once to the owner.
  **2026-09-12 (Andrew, via Concierge):** skipping this — not pursuing setup with Rose.
- Nothing else. The metadata, canonical, OG/Twitter, sitemap, robots and
  crawlability work is done and verified.

If the ask is "improve SEO", the useful answer is likely "SEO is done
technically; here is the one thing that needs your input, and here is where the
real remaining lever is (Google Business Profile)."

### Performance: the remaining 2 points, and what actually blocks them

Lighthouse mobile lists five imperfect audits. Ranked by real value, with the
investigation already done:

**① `cache-insight` — 820 KiB. Blocked on the held DNS decision.**
Every asset is served with `cacheLifetimeMs=600000` — GitHub Pages' fixed
`max-age=600`, applied even to content-hashed immutable files. This is the
single largest Lighthouse item and **it cannot be fixed in the repository.** It
is exactly what the staged Cloudflare cache rules address
(`infra/cloudflare/cache-rules.md`, 1-year immutable on `/assets/*`). The owner
held the nameserver change on 2026-08-27 because the zone also carries the
business's Microsoft 365 email. Say so plainly rather than attempting a
workaround; there isn't one on GitHub Pages.

**② The wordmark is ~17% of the mobile payload. ✅ DONE 2026-09-10.**
Was two findings; both fixed. Kept here for the reasoning:

- `logoWatermark` (1200w, **88.0 kB**) loads on mobile and is **invisible**
  there. Confirmed in a real browser: `opacity: 0`, and it can never become
  visible because `watermarkOpacity` interpolates from `isMobile ? 0 : 0.075`
  to `0`. That is 88 kB — **9.8% of the 0.88 MB page** — for nothing. It should
  not render below `md` at all. Note it is also only ever 7.5% opaque _and_
  grayscaled on desktop, so its quality setting is far higher than it needs.
- The logo width ladder is `240 / 420 / 840`, and the jump from 420w (24.6 kB)
  to 840w (**61.4 kB**) is 2.5× the bytes. The mobile wordmark displays at
  **177 CSS px**; at DPR 2.75–3 (Pixel 5, most modern Android) the browser
  correctly picks 840w. Verified:

  | DPR  | chosen variant     |
  | ---- | ------------------ |
  | 2    | 420w (24.6 kB)     |
  | 2.75 | **840w (61.4 kB)** |
  | 3    | **840w (61.4 kB)** |

  A ~560–600w rung would serve those devices properly. Also revisit
  `quality=88` — it was chosen for line-art crispness, but 177 px display
  probably does not need it.

  Together these two were roughly **150 kB of an 880 kB page**.

  **Fixed:** the watermark is no longer rendered below `md` at all, and is
  generated at 600w pre-grayscaled (88.0 → 28.0 kB) since it is drawn at 7.5%
  opacity — composited as the visitor sees it, the mean channel delta against
  the old asset is 0.35/255, and a desktop header screenshot diff showed 0.000%
  of pixels differing by more than 8/255. A 560w rung was added, and
  `SIZES.logo` was corrected from a rounded `200px` to the measured
  `177 / 207 / 420px` — that rounding alone was pushing DPR-3 phones onto 840w.

  | device | wordmark bytes before | after |
  |---|---|---|
  | mobile DPR 1 | 112.6 kB | **11.6 kB** |
  | mobile DPR 2 | 112.6 kB | **24.6 kB** |
  | mobile DPR 2.75 | 149.4 kB | **36.3 kB** |
  | mobile DPR 3 | 149.4 kB | **36.3 kB** |
  | desktop DPR 1 | 112.6 kB | **52.6 kB** |
  | desktop DPR 2 | 149.4 kB | **89.4 kB** |

  Whole-page transfer at DPR 2: **0.878 → 0.792 MB (−9.8%)**.

**③ `image-delivery-insight` — 290 KiB. Investigated 2026-09-10: mostly a false
positive. Do not chase it.**
Lighthouse's own reasoning, read out of the audit details, is e.g. _"This image
file is larger than it needs to be (800x449) for its displayed dimensions
(412x350)"_. It compares served pixels against **CSS** pixels while the emulated
device is DPR 1.75 — so serving 800w into a 412 px slot is exactly what a
correct `srcset` is supposed to do, and the audit credits DPR only partially.
Satisfying it would mean shipping visibly soft images to every high-DPR phone,
which is the definition of gaming the score.

The one genuine entry in that list was the wordmark ("Increasing the image
compression factor could improve this image's download size", 9.2 kB), addressed
via ②. The gallery entries were left alone deliberately.

**④ `unused-javascript` — 113 KiB, of which only 41 KiB is ours.**
75 KiB is `googletagmanager.com/gtag/js` (42% unused) — third-party, not
fixable short of dropping or self-proxying GA, which is the owner's call. The
remaining 41 KiB (39% of our bundle) is largely `motion`. Code-splitting it
behind the fold is the long-standing P2 item.

**⑤ `render-blocking-insight` — the CSS bundle, 5.8 kB.** Inlining it is
possible but it is 5.8 kB on a page that already paints at 1.5 s; low value,
real risk of breaking the preload ordering the build injects.

### An honest note on "near-perfect"

The report is already 98/100/100/100 mobile and 97/100/100/100 desktop. Three
categories are maxed. Reaching 100 on performance means shaving ~0.2 s off a
2.2 s LCP while the largest available lever (cache lifetimes) is deliberately
switched off. ② is genuinely worth doing on its own merits — 150 kB is 150 kB.
The rest is diminishing, and a 98 that is honestly measured is worth more than a
100 achieved by gaming the run. Set expectations accordingly rather than
promising 100.

---

## 3. Working in this repo — things that will bite you

These cost time this engagement. All verified.

**`NODE_OPTIONS` is poisoned in this shell.** It points at a preload script in a
temp dir that gets cleaned up between sessions, so _every_ `node`/`pnpm` command
dies with `Cannot find module '…/restore-node-options.cjs'`. It looks exactly
like a code failure and is not. Start with:

```sh
unset NODE_OPTIONS
```

**Prettier will silently break block comments containing globs.** A `/* … */`
comment containing `.*/**` has a `*/` in it, which terminates the comment early
and produces a syntax error _after formatting_. `tools/deploy.mjs` uses `//`
line comments throughout for exactly this reason. If you write glob patterns in
comments, use `//`.

**A cold build takes ~50 s; warm is ~1 s.** `vite-imagetools` caches by content
hash in `node_modules/.cache/imagetools` (26 MB). Deleting `node_modules` costs
you a full re-encode of 645 image variants. CI caches this directory explicitly.

**`sizes` values must be _measured_, not read off Tailwind classes.** The hero
was declared `50vw` and was actually 33 vw between 768–1279 px, because its
column sits beside a `md:flex-[2] xl:flex-1` sibling. Load the page and measure
`getBoundingClientRect().width` across viewports before trusting any `sizes`
string. **And the slot width is not always the answer**: what `sizes` has to
state is the width the bitmap is drawn at. A 3:2 photograph `object-cover`ed
into a portrait or square slot is scaled to the slot's _height_ and cropped at
the sides, so it is drawn 1.5x wider than a naive width measurement suggests.
The hero and the square galleries were both under-declared this way until
2026-12-01 — measure `max(width, height x aspect)`, not `width`. `SIZES` lives
in `src/sizes.ts`, imported by _both_ `src/images.ts` and
`vite.config.ts` — the preload's `imagesizes` and the element's `sizes` must be
identical or the browser preloads one candidate and requests another.

**Exactly one image may be `priority`.** `Picture` has `priority` (the LCP
element: eager + `fetchpriority=high` + sync decode) and `eager` (above the
fold, browser's own priority). Two tests enforce that only one image is
high-priority; don't "fix" them by relaxing the assertion.

**`pnpm run deploy` is a script, not the CLI.** `tools/deploy.mjs` exists
because `gh-pages -d dist` never deletes dot-prefixed files from the branch (its
removal glob runs with globby's `dot: false`). It guards against an empty
`dist/`, a missing `dist/CNAME` (which would drop the custom domain), a dirty
tree, and a failed push. Read its header comment before changing it.

**Full-page screenshot diffs are ~1-in-3 flaky at 768 px.** A scripted scroll can
land one of the six scroll-snap carousels on a different slide, producing a
consistent-looking **13.650%** pixel difference. Verified as harness noise by
diffing production against *itself* and reproducing the identical figure. Run any
visual comparison at least twice before believing it.

**Deploy verification that actually proves something:**

```sh
TMP=$(mktemp -d); git archive origin/gh-pages | tar -x -C "$TMP"
diff -rq "$TMP" dist && echo identical; rm -rf "$TMP"
```

---

## 4. Commands

```sh
unset NODE_OPTIONS         # first, always
pnpm install
pnpm exec playwright install chromium   # once per machine; verify/a11y/perf need it
pnpm lint && pnpm format:check          # CI runs these; `verify` does not
pnpm verify                # typecheck + tests + build, then a11y + perf against its own preview
pnpm a11y                  # axe + keyboard sweep; needs `pnpm serve` running (or pass a URL)
pnpm perf                  # throttled-mobile LCP/CLS/transfer; needs `pnpm serve` running
pnpm build                 # ~50 s cold, ~1 s warm
pnpm serve                 # preview the production build
pnpm check:links           # verify every reference in dist/ resolves
pnpm deploy                # build, then publish dist/ to gh-pages
pnpm generate:brand-assets # regenerate og-image.jpg + wordmark.png
```

---

## 5. Held by owner decision — do not change without asking

|                              | Status                                                                                                                                                                                                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **DNS / nameservers**        | **Held.** Zone carries the business's Microsoft 365 email (MX, SPF, autodiscover, Lync/Teams CNAMEs + SRVs). Config staged in `infra/cloudflare/`; runbook verifies mail with real messages _before_ the site. Read `infra/cloudflare/dns-inventory.md` before touching anything DNS. |
| **GitHub Pages source**      | **Held** on the legacy `gh-pages` branch. Publish job gated behind a `PAGES_DEPLOY_ENABLED` repo variable so it cannot fail `main`. Releases go out via `pnpm run deploy`.                                                                                                            |
| **Brand mark**               | Owner chose to keep the existing hairline gold swash after seeing three alternatives mocked at true tab size. Not a bug; do not "improve" it.                                                                                                                                         |
| **Repo visibility**          | Public, not private as the original brief assumed. Flagged; owner's call.                                                                                                                                                                                                             |
| Contact-form spam protection | A honeypot (`_gotcha`) is on `launch/finish-unfinished`. Anything stronger — CAPTCHA, rate limiting — remains a product decision.                                                                                                                                                     |
| DKIM / DMARC                 | Absent from the zone. Real gap, but an email decision, not a website one.                                                                                                                                                                                                             |

---

## 6. Time and billing

**4.2 h** measured across five sessions, itemised in
[`worklog-2026-modernization.md`](./worklog-2026-modernization.md) and
corroborated by commit timestamps. Rate CAD $150/h.

The log is deliberately not padded to the 14–16 h the engagement anticipated.
Scope is complete; throughput was high because the work was AI-assisted. How to
bill that is the owner's commercial decision and has been put to them; it should
not be pre-empted here.

Not yet performed, if approved later: DNS cutover incl. mail verification
(**1.0–1.5 h**), Pages source switch and first automated publish (**0.25 h**).

---

## 7. Suggested next-session order

> Updated 2026-12-01. Items 3–5 of the original list are closed: structured
> data shipped on 2026-09-10 deliberately without address, phone or hours (§2);
> the watermark and logo ladder were fixed the same day; and the gallery
> `sizes` were measured and corrected on 2026-12-01. A Google Business Profile
> was skipped on 2026-09-12 and is listed again as an open decision. What is actually
> next is in [`../STATUS.md`](../STATUS.md): review and merge
> `launch/finish-unfinished`, deploy it with `pnpm run deploy`, re-point the
> GA4 event names, and work through the open decisions. The original list is
> kept below for the reasoning.

1. `unset NODE_OPTIONS`, `pnpm install`, `pnpm verify` — confirm the baseline is green.
2. Re-run both Lighthouse profiles and diff against §1. Scores drift as
   dependencies and Chrome change; measure, don't assume.
3. **Ask the owner** for the `LocalBusiness` facts (service area, hours, phone,
   address) — it blocks the only real SEO item, so ask early.
4. Do ② — the invisible mobile watermark and the logo width ladder. Verified,
   unblocked, ~150 kB.
5. Investigate ③ by measuring the gallery elements before changing any `sizes`.
6. Re-measure, deploy, verify production with the `diff -rq` check above.
7. Report honestly on where the score landed, including what remains blocked by
   the held DNS decision.

Also worth raising, unprompted and small: there is **no scheduled dependency
check**. The audit drifted from 0 to 2 advisories within 13 days of release and
was only caught because `verify` happened to be re-run. Dependabot or a weekly
cron on the existing workflow is ~20 minutes.
