# Status — spacelift.online

**As of 2026-12-02.** Levels follow `~/dev/.claude/reference/definition-of-done.md`.

**Where it stands: Done.** The site is live and has been since before the 2026
modernization. It is not yet Done-Done: several go-to-market items cannot be
confirmed from the repository, and the decisions at the bottom are open.

`main` (`f3b0c2e`) is what is deployed. Two branches are pushed and not yet
merged or deployed: `launch/finish-unfinished`, and `launch/seo-qa`, which is
built on top of it and is the one with an open pull request into `main`.
Merging that pull request brings in both. Items that depend on a branch say
so.

## Done

- [x] Core site implemented: hero, about, process, galleries, testimonials,
      FAQ, contact form
- [x] `pnpm build` passes with no TypeScript errors
- [x] Unit tests pass (Vitest); a11y and perf gates exist (`pnpm verify`)
- [x] Deployed to https://spacelift.online — `gh-pages` is "Deploy f3b0c2e"
- [x] Custom domain with HTTPS (last checked 2026-09-10, see
      `docs/session-handoff.md`)
- [x] `<title>` and meta description
- [x] Open Graph and Twitter card tags
- [x] Favicon, apple-touch-icon and web manifest: all return 200 with the
      right content types on production (checked 2026-12-02)
- [x] `robots.txt` allows indexing and points at the sitemap
- [x] `sitemap.xml`
- [x] `http://`, `www.` and `http://www.` all redirect (301) to
      `https://spacelift.online/` (checked 2026-12-02)
- [ ] CI/CD publishes on push to `main` — it does not; releases are
      `pnpm run deploy` from a workstation. See the first open decision
- [ ] `launch/finish-unfinished` reviewed, merged and deployed — on that
      branch only:
  - [x] "Book Your Estimate" shown in the mobile hero
  - [x] `#contact` lands with the heading visible on mobile
  - [x] Hero and square-gallery images sized by drawn width, no longer upscaled
  - [x] Process steps select on click/focus, not hover
  - [x] Honeypot (`_gotcha`) on the contact form
  - [x] Manifest description, gtag comment and sitemap `lastmod` corrected
- [ ] `launch/seo-qa` reviewed, merged and deployed. On that branch only,
      each checked in a headless browser at 1440, 820 and 390 wide against a
      production build:
  - [x] Title and description name the service and the area
  - [x] Robots meta, `lang="en-CA"`, `og:image:type`, `twitter:image:alt`
  - [x] `FAQPage` structured data, word for word from the FAQ section, with
        a test that fails if the two drift apart
  - [x] `sitemap.xml` written by the build with the build date as `lastmod`
  - [x] IndexNow key file in `public/` and `pnpm run indexnow`. The script
        has not been run: it needs the key file live first
  - [x] Nav links clickable at every width. Below about 1330px the wordmark
        sat over "About" and "The Process" and took their clicks. This is
        broken on the live site today
  - [x] Process step tiles fit from 768px to 1023px. On the live site the
        last tile runs off the right edge at tablet widths
  - [x] Mobile menu closes on Escape
  - [x] Anchor links do not smooth-scroll under `prefers-reduced-motion`
  - [x] A failed enquiry says what to do, not "Failed to fetch"
- [ ] No Playwright E2E suite in the repo; the browser checks for the branch
      above were run ad hoc and are not committed

## Done-Done

- [x] Analytics capturing pageviews (GA4, `G-TJLXHJRQYT`)
- [x] Key actions tracked as events (booking, learn more, social, FAQ,
      gallery arrows)
- [x] Clear value proposition and call to action above the fold
- [x] Support channel: the contact form
- [x] Copyright notice in the footer
- [ ] `generate_lead` fires only on a delivered enquiry — on
      `launch/finish-unfinished`; also needs marking as a key event in GA4,
      and any report keyed on `submit_form` or `click-image-arrow` re-pointed
- [ ] Referral source on each enquiry (`utm_*` + referrer in the form
      payload) — on `launch/finish-unfinished`
- [ ] Booking call to action obvious on mobile — on `launch/finish-unfinished`
- [ ] Contact form confirmed to deliver, end to end — see open decisions
- [ ] Google Search Console verified and sitemap submitted. DNS carries a
      `google-site-verification` TXT record (seen 2026-12-02), so ownership
      can be verified, but whether a property exists and has the sitemap is
      only visible inside Search Console. Steps below
- [ ] Bing Webmaster Tools verified. Nothing for Bing exists yet: no
      `msvalidate.01` meta tag, no `BingSiteAuth.xml` (404 on production),
      no Bing TXT or CNAME record. Steps below
- [ ] Real project photographs in place of stock imagery — see open decisions
- [ ] Privacy note — see open decisions
- [ ] Launch promotion on at least two channels — not recorded anywhere in
      the repository

## Search engines: what a person still has to do

None of this can be done from the repository. Do it after `launch/seo-qa`
is merged and deployed.

**Google Search Console**

1. Sign in at https://search.google.com/search-console with the Google
   account that created the `google-site-verification` TXT record.
2. If there is no `spacelift.online` property, add one as a **Domain**
   property. The TXT record is already in DNS, so it should verify at once.
   If Google shows a different TXT value, that record belongs to another
   account: add the new value at GoDaddy alongside the old one.
3. Sitemaps: submit `https://spacelift.online/sitemap.xml`.
4. URL inspection: inspect `https://spacelift.online/` and press "Request
   indexing", so the new title and description are picked up.

**Bing Webmaster Tools**

1. Sign in at https://www.bing.com/webmasters.
2. Easiest: "Import from Google Search Console", which copies the verified
   site and its sitemap across with no new tag or record.
3. Otherwise add the site by hand and verify with the CNAME or TXT record
   Bing gives you (at GoDaddy; read `infra/cloudflare/dns-inventory.md`
   first), or with the `msvalidate.01` meta tag, which needs a commit to
   `index.html` and another deploy. Then submit the sitemap.

**IndexNow** (Bing, Yandex and others; not Google)

After each deploy, once the new build is live, run `pnpm run indexnow`. It
submits every URL in the live sitemap. `pnpm run indexnow --dry-run` prints
the request without sending it. The key is the name of the `.txt` file in
`public/`.

## Open decisions

Each needs a person, not a commit.

- [ ] **Deploy path: Pages legacy vs workflow.** Pages serves the `gh-pages`
      branch (`build_type: legacy`) while the workflow's deploy job targets
      `build_type: workflow` and is gated off, so it is skipped. Either switch
      the Pages source to GitHub Actions and set `PAGES_DEPLOY_ENABLED`, or
      remove the deploy job and keep `pnpm run deploy`. Needs GitHub settings
      access. Detail in `docs/deploy.md`.
- [ ] **Confirm form delivery with the business owner.** The form posts to
      formcarry and has only ever been tested here against a mocked response.
      One deliberate test enquiry, confirmed received by the owner, is still
      outstanding — and worth repeating after the branch ships, to confirm
      the new source fields appear in the email and that the honeypot does
      not swallow a genuine submission.
- [ ] **Replace stock imagery with real job photos.** Needs photographs from
      the owner.
- [ ] **Verify the last three testimonials.** Confirm with the owner that
      they are genuine and may be published as shown.
- [ ] **Copy rewrite.** Whether to do one, and who writes it.
- [ ] **Direct contact option.** Whether to publish a phone number or email
      address alongside the form. None is published today, deliberately: the
      business is run from the owner's home.
- [ ] **Google Business Profile.** Skipped on 2026-09-12; listed here because
      it is still the largest local-search lever and the only honest source
      for review markup.
- [ ] **Privacy note.** The site runs Google Analytics and collects names,
      emails and phone numbers through the form, and says nothing about
      either.
