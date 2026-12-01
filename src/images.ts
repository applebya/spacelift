/**
 * Central image manifest.
 *
 * Every photographic asset in the site is declared here once, with the widths it
 * will actually be displayed at. `vite-imagetools` resizes and re-encodes at
 * build time; nothing is committed pre-optimized and nothing is hand-edited, so
 * regenerating from the originals is deterministic.
 *
 * ## Conventions
 *
 * - `format=avif;webp;<original>` — AVIF is offered first because at the quality
 *   used here it is both the smallest and the most faithful of the three (see
 *   `docs/modernization-results.md`). The original format survives as a fallback.
 * - `quality=50` for photographs. Measured against the source across several
 *   images, this is the point where AVIF stays smaller than WebP *and* has the
 *   lowest reconstruction error; pushing higher inverts that ordering and would
 *   make the AVIF candidate the most expensive one.
 * - `quality=88`, WebP only, for the logo and signature. These are flat line art
 *   with hard edges and a large transparent area: AVIF's alpha handling makes it
 *   *larger* than WebP here (81 kB vs 12 kB for the wordmark), so it is not
 *   offered for them.
 * - Widths are chosen from the width the image is really drawn at across the
 *   supported viewport range, doubled once for high-DPR screens. They are not a
 *   combinatorial ladder. For an `object-cover` image cropped into a narrower
 *   slot, the drawn width is larger than the slot width.
 * - EXIF/ICC metadata is dropped by the encoder, which is the default and is
 *   what we want: the originals carry full camera metadata.
 *
 * The matching `sizes` attribute for each group lives in `src/sizes.ts`, which is
 * kept import-free so the build can read the hero value too. If the widths here
 * change, the `sizes` there must change with them.
 */

import type { PictureData } from 'types/images'

// `sizes` values live in their own module so vite.config.ts can import the hero
// one for the preload tag it injects. Re-exported here so callers have a single
// import for everything image-related.
export { SIZES } from 'sizes'

/* -------------------------------------------------------------------------- */
/* directive presets                                                           */
/* -------------------------------------------------------------------------- */

// Kept as literal strings rather than composed at runtime: imagetools parses the
// import specifier statically, so the query must be visible in the import.

/* -------------------------------------------------------------------------- */
/* hero                                                                        */
/* -------------------------------------------------------------------------- */

// The widths follow the *drawn* width, not the slot: this 3:2 photograph is
// cropped into a portrait slot, so it is drawn at 1.5x the slot's height (see
// `SIZES.hero`). That is ~1240px at 1440x900 and ~870px on a 390x844 phone,
// before device pixel ratio — hence the 2560w rung for 2x laptops and 3x phones.
export { default as hero } from 'assets/hero-1.jpg?format=avif;webp;jpg&w=640;960;1280;1920;2560&quality=50&as=picture'

/* -------------------------------------------------------------------------- */
/* brand marks and line art                                                    */
/* -------------------------------------------------------------------------- */

// The 560w rung matters: the mobile wordmark displays at 177 CSS px, so phones
// at DPR 2.75-3 (Pixel 5 and most modern Android) need ~490-530px. Without it
// they jumped straight to 840w — 61.4 kB for a 177 px element. Quality stays at
// 88 deliberately; dropping to 75 saves only 4 kB and this is the brand mark
// rendered 1:1 at 420 px on desktop.
export { default as logo } from 'assets/spacelift-logo-transparent.png?format=webp;png&w=240;420;560;840&quality=88&as=picture'
// The header watermark is drawn at 1200 px wide but grayscaled and at 7.5%
// opacity, so fidelity is irrelevant — it was already being upscaled on retina
// desktops and nobody noticed. Generating it at 600w, pre-grayscaled (which
// drops two colour channels), took it from 88.0 kB to 28.0 kB. Composited as
// the visitor actually sees it, the mean channel delta against the old asset is
// 0.35/255. It is also no longer rendered at all below `md`, where it was
// permanently `opacity: 0` — see Header.tsx.
export { default as logoWatermark } from 'assets/spacelift-logo-transparent.png?format=webp;png&w=600&quality=50&grayscale&as=picture'
export { default as signature } from 'assets/rosemarie-root.png?format=webp;png&w=456;912&quality=88&as=picture'

export { default as check } from 'assets/icons/check.png'
export { default as facebook } from 'assets/icons/facebook.svg'
export { default as instagram } from 'assets/icons/instagram.svg'
export { default as arrowDown } from 'assets/icons/arrow-down.svg'
export { default as star } from 'assets/icons/star.svg'

/* -------------------------------------------------------------------------- */
/* about section                                                               */
/* -------------------------------------------------------------------------- */

export { default as couch } from 'assets/couch.png?format=avif;webp;png&w=400;640;900&quality=45&as=picture'
// Two decorative backgrounds stay as CSS backgrounds: a 5px gradient strip that
// stretches across the section, and a fixed-attachment island watermark.
export { default as couchBg } from 'assets/couch-bg.png'
// Displayed at a fixed 450px height (about 1060px wide) as a background, so
// it is generated once at 2x that width — backgrounds cannot use `sizes`.
export { default as vanIsle } from 'assets/van-isle.png?format=avif;webp;png&w=2120&quality=60&as=picture'

/* -------------------------------------------------------------------------- */
/* process                                                                     */
/* -------------------------------------------------------------------------- */

export { default as clean } from 'assets/process/clean.png?format=webp;png&w=160&quality=90&as=picture'
export { default as declutter } from 'assets/process/declutter.png?format=webp;png&w=160&quality=90&as=picture'
export { default as paint } from 'assets/process/paint.png?format=webp;png&w=160&quality=90&as=picture'
export { default as merchandise } from 'assets/process/merchandise.png?format=webp;png&w=160&quality=90&as=picture'
export { default as stage } from 'assets/process/stage.png?format=webp;png&w=160&quality=90&as=picture'
export { default as organize } from 'assets/process/organize.png?format=webp;png&w=160&quality=90&as=picture'

export { default as cleanBg } from 'assets/process/clean-bg.jpg?format=avif;webp;jpg&w=640;1024;1600;2048&quality=50&as=picture'
export { default as declutterBg } from 'assets/process/declutter-bg.jpg?format=avif;webp;jpg&w=640;1024;1600;2048&quality=50&as=picture'
export { default as paintBg } from 'assets/process/paint-bg.jpg?format=avif;webp;jpg&w=640;1024;1600;2048&quality=50&as=picture'
export { default as merchandiseBg } from 'assets/process/merchandise-bg.jpg?format=avif;webp;jpg&w=640;1024;1600;2048&quality=50&as=picture'
export { default as stageBg } from 'assets/process/stage-bg.jpg?format=avif;webp;jpg&w=640;1024;1600;2048&quality=50&as=picture'
export { default as organizeBg } from 'assets/process/organize-bg.jpg?format=avif;webp;jpg&w=640;1024;1600;2048&quality=50&as=picture'

/* -------------------------------------------------------------------------- */
/* other section backgrounds                                                   */
/* -------------------------------------------------------------------------- */

export { default as ctaBg } from 'assets/cta-bg.jpg?format=avif;webp;jpg&w=640;1024;1600&quality=50&as=picture'
export { default as biographyBg } from 'assets/biography-bg.jpg?format=avif;webp;jpg&w=1024;1600;2048&quality=50&as=picture'
export { default as biographyBgMobile } from 'assets/biography-bg-mobile.jpg?format=avif;webp;jpg&w=480;768;1024&quality=50&as=picture'
export { default as contactBg } from 'assets/contact-bg.jpg?format=avif;webp;jpg&w=400;640;900&quality=50&as=picture'

/* -------------------------------------------------------------------------- */
/* galleries                                                                   */
/* -------------------------------------------------------------------------- */

// From `md` these sit in square slots and are drawn at 720px wide (see
// `SIZES.gallery`), so a 2x laptop wants 1440w. The 1200w rung is for 3x
// phones, which draw them at ~390 CSS px: without it they would step up to
// 1440w for no visible gain. Two originals are narrower than 1440px
// (real-estate-1 at 1286px, real-estate-3 at 1280px) and stop at 1200w rather
// than being enlarged.
import homeSpace1 from 'assets/spaces/home-1.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import homeSpace2 from 'assets/spaces/home-2.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import homeSpace3 from 'assets/spaces/home-3.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import homeSpace4 from 'assets/spaces/home-4.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import homeSpace5 from 'assets/spaces/home-5.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import homeSpace6 from 'assets/spaces/home-6.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import homeSpace7 from 'assets/spaces/home-7.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import homeSpace8 from 'assets/spaces/home-8.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'

import businessSpace1 from 'assets/spaces/business-1.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import businessSpace2 from 'assets/spaces/business-2.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
// This original is stored rotated 90° from how it should be displayed.
import businessSpace3 from 'assets/spaces/business-3.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&rotate=90&as=picture'
import businessSpace4 from 'assets/spaces/business-4.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import businessSpace5 from 'assets/spaces/business-5.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import businessSpace6 from 'assets/spaces/business-6.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import businessSpace7 from 'assets/spaces/business-7.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import businessSpace8 from 'assets/spaces/business-8.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'

import realEstateSpace1 from 'assets/spaces/real-estate-1.png?format=avif;webp;jpg&w=400;560;800;1200&quality=50&as=picture'
import realEstateSpace2 from 'assets/spaces/real-estate-2.png?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import realEstateSpace3 from 'assets/spaces/real-estate-3.jpg?format=avif;webp;jpg&w=400;560;800;1200&quality=50&as=picture'
import realEstateSpace4 from 'assets/spaces/real-estate-4.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import realEstateSpace5 from 'assets/spaces/real-estate-5.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import realEstateSpace6 from 'assets/spaces/real-estate-6.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import realEstateSpace7 from 'assets/spaces/real-estate-7.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import realEstateSpace8 from 'assets/spaces/real-estate-8.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'

import storeDisplaysSpace1 from 'assets/spaces/store-displays-1.png?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import storeDisplaysSpace2 from 'assets/spaces/store-displays-2.png?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import storeDisplaysSpace3 from 'assets/spaces/store-displays-3.png?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import storeDisplaysSpace4 from 'assets/spaces/store-displays-4.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import storeDisplaysSpace5 from 'assets/spaces/store-displays-5.png?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import storeDisplaysSpace6 from 'assets/spaces/store-displays-6.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import storeDisplaysSpace7 from 'assets/spaces/store-displays-7.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'
import storeDisplaysSpace8 from 'assets/spaces/store-displays-8.jpg?format=avif;webp;jpg&w=400;560;800;1200;1440&quality=50&as=picture'

import anySpace1 from 'assets/spaces/any-space-1.jpg?format=avif;webp;jpg&w=640;960;1280;1920&quality=50&as=picture'
import anySpace2 from 'assets/spaces/any-space-2.png?format=avif;webp;jpg&w=640;960;1280;1920&quality=50&as=picture'
import anySpace3 from 'assets/spaces/any-space-3.png?format=avif;webp;jpg&w=640;960;1280;1920&quality=50&as=picture'
import anySpace4 from 'assets/spaces/any-space-4.jpg?format=avif;webp;jpg&w=640;960;1280;1920&quality=50&as=picture'
import anySpace5 from 'assets/spaces/any-space-5.png?format=avif;webp;jpg&w=640;960;1280;1920&quality=50&as=picture'
import anySpace6 from 'assets/spaces/any-space-6.jpg?format=avif;webp;jpg&w=640;960;1280;1920&quality=50&as=picture'
import anySpace7 from 'assets/spaces/any-space-7.jpg?format=avif;webp;jpg&w=640;960;1280;1920&quality=50&as=picture'
import anySpace8 from 'assets/spaces/any-space-8.jpg?format=avif;webp;jpg&w=640;960;1280;1920&quality=50&as=picture'

export const galleries: Record<string, PictureData[]> = {
  home: [
    homeSpace1,
    homeSpace2,
    homeSpace3,
    homeSpace4,
    homeSpace5,
    homeSpace6,
    homeSpace7,
    homeSpace8
  ],
  business: [
    businessSpace1,
    businessSpace2,
    businessSpace3,
    businessSpace4,
    businessSpace5,
    businessSpace6,
    businessSpace7,
    businessSpace8
  ],
  realEstate: [
    realEstateSpace1,
    realEstateSpace2,
    realEstateSpace3,
    realEstateSpace4,
    realEstateSpace5,
    realEstateSpace6,
    realEstateSpace7,
    realEstateSpace8
  ],
  storeDisplays: [
    storeDisplaysSpace1,
    storeDisplaysSpace2,
    storeDisplaysSpace3,
    storeDisplaysSpace4,
    storeDisplaysSpace5,
    storeDisplaysSpace6,
    storeDisplaysSpace7,
    storeDisplaysSpace8
  ],
  anySpace: [
    anySpace1,
    anySpace2,
    anySpace3,
    anySpace4,
    anySpace5,
    anySpace6,
    anySpace7,
    anySpace8
  ]
}
