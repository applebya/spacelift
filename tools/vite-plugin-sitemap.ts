import type { Plugin } from 'rolldown'

type Options = {
  /** Canonical origin, no trailing slash, e.g. `https://spacelift.online`. */
  siteUrl: string
  /** Site-absolute paths to list. The site is one page, so this is `['/']`. */
  paths: string[]
}

/**
 * Emits `sitemap.xml` with `lastmod` set to the day of the build.
 *
 * The sitemap used to be a hand-edited file in `public/`, and its `lastmod`
 * was whatever someone last remembered to type. Search engines only trust
 * `lastmod` while it stays accurate, and they stop reading it once it is not.
 * The site is published by building it, so the build date is the date the
 * published page last changed.
 *
 * `robots.txt` points at the result, and `tools/indexnow.mjs` submits the
 * URLs it lists.
 */
export const sitemap = ({ siteUrl, paths }: Options): Plugin => ({
  name: 'sitemap',

  generateBundle() {
    const lastmod = new Date().toISOString().slice(0, 10)
    const urls = paths
      .map(
        (path) =>
          `  <url>\n    <loc>${siteUrl}${path}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`
      )
      .join('\n')

    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
    })
  }
})
