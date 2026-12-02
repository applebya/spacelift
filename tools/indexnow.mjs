/**
 * Tells IndexNow (Bing, Yandex, Seznam, Naver and others) that the site's
 * pages have changed, so they recrawl now instead of on their own schedule.
 * Google does not take part in IndexNow.
 *
 *   pnpm run indexnow            submit every URL in the live sitemap
 *   pnpm run indexnow --dry-run  print the request without sending it
 *
 * Run it after a deploy, once the new build is live. It reads the sitemap
 * from the live site, not from dist/, so it only ever submits URLs that are
 * published. It also refuses to submit until the key file is being served,
 * because IndexNow rejects a submission it cannot verify.
 *
 * The key is not a secret. It proves ownership by being served from the
 * site, and it lives in public/<key>.txt.
 */
import { readdirSync, readFileSync } from 'node:fs'

const HOST = 'spacelift.online'
const ORIGIN = `https://${HOST}`
const ENDPOINT = 'https://api.indexnow.org/indexnow'
const dryRun = process.argv.includes('--dry-run')

const fail = (message) => {
  console.error(`indexnow: ${message}`)
  process.exit(1)
}

// The key file is named after the key it contains: 8 to 128 characters of
// a-z, A-Z, 0-9 and dashes.
const keyFiles = readdirSync('public').filter((name) =>
  /^[A-Za-z0-9-]{8,128}\.txt$/.test(name)
)
const keyFile = keyFiles.find(
  (name) =>
    readFileSync(`public/${name}`, 'utf8').trim() === name.replace('.txt', '')
)
if (!keyFile) fail('no key file found in public/')

const key = keyFile.replace('.txt', '')
const keyLocation = `${ORIGIN}/${keyFile}`

const live = await fetch(keyLocation).catch(() => null)
if (!live?.ok || (await live.text()).trim() !== key)
  fail(`${keyLocation} is not live yet. Deploy first, then run this again.`)

const sitemap = await fetch(`${ORIGIN}/sitemap.xml`).catch(() => null)
if (!sitemap?.ok) fail(`could not read ${ORIGIN}/sitemap.xml`)

const urlList = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, loc]) => loc.trim())
  .filter((loc) => new URL(loc).host === HOST)
if (urlList.length === 0) fail('the live sitemap lists no URLs for this host')

const body = { host: HOST, key, keyLocation, urlList }

if (dryRun) {
  console.log(`indexnow: dry run, nothing sent. Would POST to ${ENDPOINT}:`)
  console.log(JSON.stringify(body, null, 2))
  process.exit(0)
}

const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body)
})

// 200 means accepted, 202 means accepted and the key is still being checked.
if (response.status !== 200 && response.status !== 202)
  fail(
    `${ENDPOINT} answered ${response.status} ${response.statusText}: ${await response.text()}`
  )

console.log(
  `indexnow: submitted ${urlList.length} URL(s), HTTP ${response.status}`
)
for (const url of urlList) console.log(`  ${url}`)
