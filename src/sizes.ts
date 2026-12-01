/**
 * `sizes` attributes for every responsive image on the page.
 *
 * These live in their own module, free of image imports, because
 * `vite.config.ts` needs `hero` too: the preload tag the build injects carries
 * an `imagesizes` attribute that **must** match the one the rendered `<img>`
 * uses, or the browser preloads one candidate and then requests a different
 * one. Duplicating the string in two files was an invitation to let them drift.
 *
 * Each value has to agree with the widths generated for it in `src/images.ts`
 * and with the actual Tailwind layout in `src/components/sections/`. Getting it
 * wrong is silent: the page still renders, it just downloads the wrong file.
 * The values below were verified by measuring the rendered element across
 * viewports rather than read off the class names.
 *
 * What has to be declared is the width the **bitmap is drawn at**, which is
 * only the slot width when the slot is no taller, proportionally, than the
 * photograph. An `object-cover` image in a slot narrower than its own aspect
 * ratio is drawn wider than the slot — see `hero` and `gallery`.
 */

export const SIZES = {
  /**
   * Hero photograph.
   *
   * This is **not** the width of the slot. The source is 3:2 landscape and it
   * is `object-cover`ed into a slot that is portrait at every common viewport,
   * so the slot's *height* decides how large the bitmap is drawn: it is scaled
   * to `slot height x 1.5` wide and the overflow is cropped. Declaring the slot
   * width made the browser fetch a candidate 1.7x too small at 1440x900 and
   * 2.5x too small on a 390x844 phone, which it then upscaled.
   *
   * The slot height is the viewport height less what sits around it:
   *
   * - From `md`: a 72px header offset, and the section has a 49em (784px)
   *   minimum height. Drawn width = `max(100vh, 784px) - 72px`, times 1.5 —
   *   that is `150vh - 108px`, floored at 1068px. The `50vw` term only wins on
   *   windows wider than ~2.1x their height, where the slot stops being
   *   portrait and its width governs again.
   * - Below `md`: the audience list and the two stacked buttons take 266px
   *   under the photograph (272px from `sm`), so `(100vh - 266px) x 1.5`.
   *
   * Measured at 320x568, 375x667, 390x844, 430x932, 768x1024, 1024x768,
   * 1280x800, 1440x900 and 1920x1080: the declared width is within 1% of the
   * drawn width at each. If the hero's layout changes, re-measure.
   */
  hero: '(min-width: 768px) max(50vw, calc(150vh - 108px), 1068px), max(100vw, calc(150vh - 399px))',

  /**
   * The four captioned galleries sit in a `max-w-6xl` (1152px) two-column grid
   * with a 96px gutter and 48px of page padding from `sm` up.
   *
   * From `md` each slot is **square** while the photographs are 3:2, so —
   * as with the hero — `object-cover` draws them at 1.5x the slot width and
   * crops the sides. The first two entries are the slot width (480px, then
   * `(100vw - 192px) / 2`) multiplied by that 1.5. Below `md` the slot is
   * 16:9, wider than the photographs, so the slot width is the drawn width.
   */
  gallery:
    '(min-width: 1152px) 720px, (min-width: 768px) calc((100vw - 192px) * 0.75), (min-width: 640px) calc(100vw - 96px), 100vw',

  /** The "Any Space" gallery spans the full `max-w-6xl` container. */
  galleryWide: '(min-width: 1152px) 1152px, 100vw',

  /** Full-bleed section backgrounds. */
  fullBleed: '100vw',

  /** Contact form photograph: one third of the split, desktop only. */
  contact: '(min-width: 768px) 34vw, 0px',

  /** Cut-out couch illustration, sized by height in the About section. */
  couch: '(min-width: 768px) 640px, 526px',

  /** Founder signature, capped at 128px tall. */
  signature: '456px',

  /**
   * Wordmark. Measured rather than inferred, because the mobile copy is sized
   * by height (`h-24 sm:h-28`) so its width falls out of the aspect ratio:
   * 177px below `sm`, 207px from `sm`, and 420px at rest from `md` up.
   *
   * The footer mark is 236px and shares this value, which over-declares for it
   * — but the header has already fetched the same URL by then, so it is a cache
   * hit rather than a larger download. Splitting them would cost a request.
   *
   * The earlier value of a flat `200px` was close but rounded upward, which was
   * enough to push DPR-3 phones (200 x 3 = 600) past the 560w rung and onto
   * 840w — 61.4 kB instead of 36.3 kB for a 177px element.
   */
  logo: '(min-width: 768px) 420px, (min-width: 640px) 207px, 177px'
} as const
