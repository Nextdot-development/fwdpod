/**
 * IndexNow: tells Bing (and the other IndexNow engines) which fwdpod.com URLs
 * changed in a deploy, as soon as that deploy is live.
 *
 *   1. Build (scripts/indexnow-changes.mjs, end of `npm run build`): compares
 *      the new dist/sitemap.xml with the sitemap live on fwdpod.com, which is
 *      still the previous deploy, and writes the changed URLs to
 *      dist/indexnow-changes.json.
 *   2. After deploy (scripts/indexnow-submit.mjs, run by
 *      .github/workflows/indexnow.yml when Vercel reports a Production deploy
 *      as live): reads that file from fwdpod.com and submits the URLs.
 *
 * Only https://fwdpod.com URLs are ever submitted: never a *.vercel.app
 * deployment URL, a preview, staging or localhost.
 */

export const SITE_ORIGIN = 'https://fwdpod.com';
export const SITE_HOST = 'fwdpod.com';

/** Also served as public/<key>.txt, which holds the key and nothing else. */
export const INDEXNOW_KEY = '5e186f750261ed9a9d3415cd83ab7a60';
export const KEY_LOCATION = `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`;
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

/** Published next to the site's pages by the build. */
export const CHANGES_FILE = 'indexnow-changes.json';

/** <loc> -> <lastmod> ('' when absent) for every <url> in a sitemap. */
export function parseSitemap(xml) {
  const entries = new Map();
  for (const match of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = match[1].match(/<loc>\s*([^<]+?)\s*<\/loc>/)?.[1];
    if (!loc) continue;
    const lastmod = match[1].match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/)?.[1] ?? '';
    entries.set(loc.replace(/&amp;/g, '&'), lastmod);
  }
  return entries;
}

/** True for https://fwdpod.com/... and nothing else. */
export function isSiteUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.host === SITE_HOST;
  } catch {
    return false;
  }
}

/**
 * URLs to submit when the site moves from oldXml to newXml: pages that are
 * new, pages whose <lastmod> changed, and pages that left the sitemap (so the
 * engines recrawl them and see the 404 or redirect). Sorted, site URLs only.
 */
export function changedUrls(oldXml, newXml) {
  const before = parseSitemap(oldXml);
  const after = parseSitemap(newXml);
  const changed = new Set();
  for (const [loc, lastmod] of after) {
    if (!before.has(loc) || before.get(loc) !== lastmod) changed.add(loc);
  }
  for (const loc of before.keys()) {
    if (!after.has(loc)) changed.add(loc);
  }
  return [...changed].filter(isSiteUrl).sort();
}
