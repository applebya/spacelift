# Status — spacelift.online

**As of 2026-12-01.** Levels follow `~/dev/.claude/reference/definition-of-done.md`.

**Where it stands: Done.** The site is live and has been since before the 2026
modernization. It is not yet Done-Done: several go-to-market items cannot be
confirmed from the repository, and the decisions at the bottom are open.

`main` (`f3b0c2e`) is what is deployed. The branch `launch/finish-unfinished`
is local only — not merged, not pushed, not deployed. Items that depend on it
say so.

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
- [x] Favicon and web manifest
- [x] `robots.txt` allows indexing
- [x] `sitemap.xml`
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
- [ ] Google Search Console verified and sitemap submitted — not confirmable
      from the repository
- [ ] Bing Webmaster Tools verified — not confirmable from the repository
- [ ] Real project photographs in place of stock imagery — see open decisions
- [ ] Privacy note — see open decisions
- [ ] Launch promotion on at least two channels — not recorded anywhere in
      the repository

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
