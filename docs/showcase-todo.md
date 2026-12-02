# Showcase readiness — spacelift

Follow-ups before spacelift.online is highlighted on the corp site. The
cross-project list lives in `~/dev/.missions/showcase-readiness.md`; this is
the spacelift-specific slice.

Verified in a browser 2026-09-13: hero renders, all nine sections present, no
broken images, the process step buttons scroll the detail panel, the carousel
is keyboard-focusable, and the contact form posts to a live formcarry
endpoint. No console errors. Deployed scores: perf 99, accessibility 100,
best practices 100, SEO 100.

Updated 2026-12-01: items closed since are ticked below with the commit that
closed them. The contact form was **not** exercised against formcarry in that
pass either — it was tested against a mocked response only.

This is a **client-facing business site**, not a portfolio toy — a broken
contact form or a stale deploy costs Rosemarie real enquiries, so the deploy
item below matters more here than anywhere else in the set.

## Blocking

- [ ] **Decide how this deploys, and remove the other path.** `git push
      origin main` does not publish: Pages is `build_type: legacy` serving the
      `gh-pages` branch, while `.github/workflows/deploy.yml` uses
      `upload-pages-artifact`/`deploy-pages`, which only publish under
      `build_type: workflow`. The deploy job is gated on the
      `PAGES_DEPLOY_ENABLED` repository variable and is **skipped**, so the
      run goes green on verify + build alone and publishes nothing. The site
      was two days stale before this was noticed. Full detail and both fixes
      in `deploy.md`. Needs GitHub settings access, so it is still open.
      **Leaving both paths in place is the one option that should not
      persist** — a green check that does not mean "deployed" is worse than
      no check.

## Correctness

- [ ] **Test the contact form end to end at least once.** It posts to
      formcarry and the endpoint answers 200, but nothing here verifies a
      submission actually arrives. It was not exercised during verification
      because doing so sends a real enquiry to the business owner. Worth one
      deliberate test send, confirmed received.
- [x] **`index.html` carries a comment that is wrong.** _Fixed 2026-12-01 on
      `launch/finish-unfinished`; the comment now says what `async` does and
      does not buy._ It claimed analytics
      "loads after the document body so it never competes with the hero image
      or the fonts for bandwidth during first paint". `async` defers
      execution, not the download — the 171 KB `gtag.js` request starts
      alongside the app bundle. Deferring it properly was measured and
      changed nothing, so the code is fine; the comment is the problem.

## Accessibility

- [x] _Done in `3ff6e3c` (2026-09-15): the audit now also scans the open
      mobile menu, a selected process step and an expanded FAQ answer._
      `tools/audit-a11y.ts` scans the **initial view only**. It earned its
      keep immediately — it found `scrollable-region-focusable` on the process
      carousel, a serious WCAG 2.1.1 failure Lighthouse does not test for and
      had been scoring 100 — but "no violations" from it still means "clean on
      first paint". Drive it through the mobile menu and any expanded state
      before trusting the 100.

## Performance

**Retracted.** This section used to say the page requests 35 images totalling
582 KB at once and that the hero competes with them for bandwidth, with an
open item to "reduce image bytes during first paint". That diagnosis was wrong
and was corrected in `a5478e5`: measured in a real throttled browser, first
paint costs 5 images and 56 KB, the rest load only on scroll, and the LCP gap
Lighthouse reports comes from its simulated throttling model rather than from
anything a visitor experiences. There is no image-bytes action item.

`perf-ceiling.md` has the corrected analysis, plus three interventions that
were built, measured and reverted (deferring gtag, prerendering to static HTML
with hydration, inlining critical CSS) so nobody spends another evening on
them.

One thing did change on 2026-12-01: the hero and square-gallery `sizes` were
corrected so those images are no longer upscaled, which makes the hero file
larger (20.5 → 70.5 kB on a 390 px DPR-2 phone). `session-handoff.md` §0 has
the before/after numbers.
