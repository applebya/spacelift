/**
 * Where a visitor came from, read once when the page loads.
 *
 * The enquiry email is the only record the business owner sees, and Google
 * Analytics cannot be joined to it. Sending the campaign tags and the referrer
 * along with the form is what lets an individual enquiry be traced back to the
 * ad, post or listing that produced it.
 */

const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content'
] as const

export type Attribution = Record<string, string>

/**
 * `utm_*` values present in the query string, plus the referrer. The referrer
 * is always included — as `(none)` when the browser did not send one — so its
 * absence in an email means "direct", not "not captured".
 */
export const readAttribution = (
  search: string,
  referrer: string
): Attribution => {
  const params = new URLSearchParams(search)

  const utm = UTM_KEYS.flatMap((key) => {
    const value = params.get(key)?.trim()
    return value ? [[key, value] as const] : []
  })

  return { ...Object.fromEntries(utm), referrer: referrer || '(none)' }
}

/**
 * Captured at module evaluation, i.e. as the bundle first runs. Reading it at
 * submit time instead would miss tags that an in-page navigation has since
 * dropped from the URL.
 */
export const attribution: Attribution =
  typeof window === 'undefined'
    ? {}
    : readAttribution(window.location.search, document.referrer)
