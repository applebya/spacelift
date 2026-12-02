# Spacelift

Marketing site for **[spacelift.online](https://spacelift.online)** — Spacelift
transforms indoor and outdoor spaces on southern Vancouver Island: decluttering,
organizing, painting, cleaning, staging and merchandising for homes, businesses
and real estate.

A single static page. React renders it, Vite builds it, GitHub Pages serves it.

---

## Getting started

Requires Node (see `.nvmrc`) and pnpm (see `packageManager` in `package.json`).

```sh
pnpm install
pnpm dev          # http://localhost:5173
```

| Script                       | What it does                                                                  |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `pnpm dev`                   | Dev server with HMR                                                           |
| `pnpm build`                 | Typecheck, then build to `dist/`                                              |
| `pnpm serve`                 | Preview the production build                                                  |
| `pnpm typecheck`             | `tsc --noEmit`                                                                |
| `pnpm test`                  | Vitest in watch mode                                                          |
| `pnpm test:run`              | Vitest once                                                                   |
| `pnpm lint`                  | ESLint (flat config), zero warnings allowed                                   |
| `pnpm format:check`          | Prettier, check only (`pnpm format` writes)                                   |
| `pnpm verify`                | typecheck + tests + build, then the a11y and perf gates against a preview     |
| `pnpm a11y`                  | axe-core scan and keyboard sweep of a running preview (default `:4173`)       |
| `pnpm perf`                  | LCP / CLS / transfer budget on a throttled Pixel 5 against a running preview  |
| `pnpm check:links`           | Verify every reference in `dist/` resolves                                    |
| `pnpm generate:brand-assets` | Regenerate `public/og-image.jpg` and `public/wordmark.png`                    |
| `pnpm run deploy`            | Build, then publish `dist/` to the `gh-pages` branch — see `docs/deploy.md`   |
| `pnpm run indexnow`          | After a deploy: submit the live sitemap's URLs to IndexNow                    |

**`pnpm verify` is not what CI runs**, and neither is a superset of the other.
`verify` does not lint or check formatting; CI (`.github/workflows/deploy.yml`)
runs typecheck, lint, format check, tests, a production dependency audit, the
build and the link check, but not the a11y or perf gates. Before pushing, run
`pnpm lint && pnpm format:check && pnpm verify`.

`verify` starts its own preview server on port 4173. `a11y` and `perf` do not:
run `pnpm build && pnpm serve` first, or pass a URL.

### Browser prerequisite

`verify`, `a11y` and `perf` drive Chromium through Playwright, and
`pnpm install` does not download a browser. Once per machine, and again
whenever the `playwright` version in `pnpm-lock.yaml` changes:

```sh
pnpm exec playwright install chromium
```

Without it they fail at launch with "Executable doesn't exist".

**A first build takes about 50 seconds** because it encodes every image variant
in AVIF, WebP and JPEG. After that `vite-imagetools` caches by content hash in
`node_modules/.cache/imagetools` and rebuilds take about a second.

---

## How it is put together

```
index.html                  document shell; the build injects preload tags into it
src/
  index.tsx                 mounts the app
  images.ts                 every image asset, declared once, with its display widths
  sizes.ts                  the `sizes` attribute for each image group
  components/
    App.tsx                 composition root
    Picture.tsx             <picture> renderer, and the CSS image-set() helper
    analytics.ts            thin gtag wrapper
    sections/               one file per section of the page
    ui/                     shared class strings, links, the carousel scroll helper
  styles/fonts.css          self-hosted @font-face plus metric-matched fallbacks
  types/                    ambient declarations for the image pipeline
  utils/                    class-name helper; campaign/referrer capture for the form
  assets/                   original photographs and fonts
tools/
  vite-plugin-preload-critical.ts   emits <link rel=preload> for the LCP image and fonts
  generate-social-image.mjs         regenerates the two un-hashed brand assets
  vite-plugin-sitemap.ts            writes sitemap.xml with the build date as lastmod
  check-links.mjs                   post-build reference checker
  indexnow.mjs                      submits the live sitemap's URLs to IndexNow
  verify.ts                         runs the a11y and perf gates against its own preview
  audit-a11y.ts                     axe-core scan plus keyboard sweep
  measure-perf.ts                   throttled-mobile LCP / CLS / transfer budget
  deploy.mjs                        publishes dist/ to the gh-pages branch
public/                     files copied verbatim: icons, robots, 404, the IndexNow key
infra/cloudflare/           edge configuration — staged, not live
docs/                       handoff, deploy notes, modernization records — see Documentation
STATUS.md                   what is done, what is done-done, and the open decisions
```

### Images

This is the part worth understanding before changing anything.

Every photograph is declared once in **`src/images.ts`**, with the widths it is
actually displayed at and the formats to generate. `vite-imagetools` resizes and
re-encodes at build time from the originals in `src/assets/` — nothing is
committed pre-optimized and nothing is hand-edited, so the output is
reproducible from the sources.

`<Picture>` renders a `<picture>` offering AVIF, then WebP, then the original
format, with **width descriptors** and a `sizes` attribute so the browser can
choose a candidate that suits both the viewport and the device pixel ratio. It
always emits intrinsic `width`/`height`, which is what keeps layout shift at
essentially zero.

Two rules when you touch this:

1. **`sizes` and the generated widths have to agree.** The widths are in
   `src/images.ts` and the `sizes` strings in `src/sizes.ts` (a separate,
   import-free module so `vite.config.ts` can read the hero value for the
   preload tag). If a section's layout changes, both change. `sizes` must state
   the width the bitmap is _drawn_ at, which for an `object-cover` image
   cropped into a narrower slot is wider than the slot — the hero and the
   square galleries are both sized this way.
2. **Exactly one image is `priority`** — the hero, which is the Largest
   Contentful Paint element. Everything else lazy-loads.

The originals are large (up to 42 megapixels). That is deliberate: they are
archival masters, and the build downsizes from them. Do not commit pre-resized
replacements.

### Fonts

Besley and Lato are **self-hosted** from `src/assets/fonts/`, latin subset only,
only the weights the site renders. `src/styles/fonts.css` also defines
`Besley Fallback` and `Lato Fallback` — local system faces with `size-adjust`
and metric overrides measured against the real fonts, so the swap from fallback
to webfont barely moves anything. Removing those fallback faces reintroduces a
0.13 layout shift on its own.

---

## Deployment

`.github/workflows/deploy.yml` runs typecheck, lint, format check, tests and a
production dependency audit on every push and pull request; then builds and
verifies no reference in `dist/` is broken.

Manual releases go out with `pnpm run deploy`, which builds and then runs
`tools/deploy.mjs`. That wrapper exists rather than a bare `gh-pages -d dist`
because the CLI never deletes dot-prefixed files from the branch — see the
comment at the top of the file. It also refuses to publish an empty `dist/` or
one missing `CNAME`, and exits non-zero when the push fails.

**Publishing is not yet automated.** `actions/deploy-pages` needs the
repository's Pages source set to *GitHub Actions*, and the repository is still on
the legacy `gh-pages`-branch build. Until both of the following are done
together, the release path remains `pnpm run deploy` from a workstation — and the
deploy job is gated off so it cannot red-X `main` in the meantime:

1. **Settings → Pages → Source:** GitHub Actions
2. **Settings → Variables → Actions:** `PAGES_DEPLOY_ENABLED = true`

The domain is registered at **GoDaddy** and stays there. See
`docs/hosting-architecture-decision.md` for why GitHub Pages remains the origin,
and `infra/cloudflare/` for the edge configuration that is staged but not yet
live.

> **Before touching DNS**, read `infra/cloudflare/dns-inventory.md`. The zone
> carries the business's Microsoft 365 email as well as the website.

---

## Documentation

| Document                                                                         |                                                         |
| -------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [`STATUS.md`](STATUS.md)                                                         | Done / done-done checklist and the open decisions       |
| [`docs/session-handoff.md`](docs/session-handoff.md)                             | **Start here** — current state, gotchas, next steps     |
| [`docs/deploy.md`](docs/deploy.md)                                               | How the site is published, and why pushing does not     |
| [`docs/showcase-todo.md`](docs/showcase-todo.md)                                 | Follow-ups before the site is showcased                 |
| [`docs/perf-ceiling.md`](docs/perf-ceiling.md)                                   | Why Lighthouse performance stops at 99                  |
| [`docs/modernization-baseline.md`](docs/modernization-baseline.md)               | Measured state before the 2026 modernization            |
| [`docs/modernization-plan.md`](docs/modernization-plan.md)                       | Findings, classified P0–P3                              |
| [`docs/hosting-architecture-decision.md`](docs/hosting-architecture-decision.md) | Why GitHub Pages + Cloudflare, and not Pages or Workers |
| [`docs/modernization-results.md`](docs/modernization-results.md)                 | What changed, and the before/after numbers              |
| [`docs/worklog-2026-modernization.md`](docs/worklog-2026-modernization.md)       | Engineering work log                                    |

---

## Licence

MIT — see [`LICENSE`](LICENSE). Photographs and the Spacelift wordmark are not
covered by it and remain the property of the owner.
