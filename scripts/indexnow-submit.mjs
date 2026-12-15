/**
 * Post-deploy step: submit the URLs a deploy changed to IndexNow.
 *
 * Run by .github/workflows/indexnow.yml when Vercel reports a Production
 * deployment as live, with DEPLOYMENT_URL set to that deployment's own URL.
 * Reads https://fwdpod.com/indexnow-changes.json (written by the build), waits
 * until fwdpod.com is serving that deployment, then posts the URLs to
 * https://api.indexnow.org/indexnow.
 *
 *   node scripts/indexnow-submit.mjs            # submit
 *   node scripts/indexnow-submit.mjs --dry-run  # print what would be sent
 *   node scripts/indexnow-submit.mjs --dry-run --manifest http://localhost:4173/indexnow-changes.json
 *
 * Only https://fwdpod.com URLs are sent: the deployment URL is used to match
 * the deploy, never submitted.
 */
import {
  CHANGES_FILE,
  INDEXNOW_ENDPOINT,
  INDEXNOW_KEY,
  KEY_LOCATION,
  SITE_HOST,
  SITE_ORIGIN,
  isSiteUrl,
} from './indexnow.mjs';

const dryRun = process.argv.includes('--dry-run');
// Testing only: read the change list from another address (a local build).
// Allowed with --dry-run alone, so it can never cause a submission.
const manifestArg = process.argv.indexOf('--manifest');
const manifestUrl = manifestArg > -1 ? process.argv[manifestArg + 1] : `${SITE_ORIGIN}/${CHANGES_FILE}`;
if (manifestArg > -1 && !dryRun) {
  console.error('indexnow: --manifest is for testing and only works with --dry-run');
  process.exit(1);
}
const expectedHost = hostOf(process.env.DEPLOYMENT_URL);
const WAIT_MS = 20_000;
const ATTEMPTS = 15; // about 5 minutes for fwdpod.com to switch to the deploy
const BATCH = 10_000; // IndexNow's limit per request

function hostOf(url) {
  if (!url) return '';
  try {
    return new URL(url.includes('://') ? url : `https://${url}`).host;
  } catch {
    return '';
  }
}

async function getJson(url) {
  const response = await fetch(`${url}?t=${Date.now()}`, {
    headers: { 'cache-control': 'no-cache' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}

async function liveManifest() {
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    const manifest = await getJson(manifestUrl).catch(error => ({ error }));
    if (!manifest.error && (!expectedHost || hostOf(manifest.deployment) === expectedHost)) return manifest;
    const why = manifest.error ? manifest.error.message : `fwdpod.com still serves ${manifest.deployment}`;
    console.log(`indexnow: waiting for ${expectedHost || 'the deploy'} on fwdpod.com (${why})`);
    if (attempt < ATTEMPTS) await new Promise(resolve => setTimeout(resolve, WAIT_MS));
  }
  return null;
}

const manifest = await liveManifest();
if (!manifest) {
  // A later deploy may have replaced this one; its own run submits its changes.
  console.log(`indexnow: fwdpod.com is not serving ${expectedHost}; nothing submitted`);
  process.exit(0);
}

const urls = (manifest.urls ?? []).filter(isSiteUrl);
const skipped = (manifest.urls ?? []).length - urls.length;
if (skipped) console.warn(`indexnow: ${skipped} URL(s) not on ${SITE_ORIGIN} left out`);
if (manifest.note) console.log(`indexnow: build note: ${manifest.note}`);
if (urls.length === 0) {
  console.log('indexnow: no changed URLs in this deploy; nothing submitted');
  process.exit(0);
}

// IndexNow fetches the key file to verify ownership; check it first
const keyResponse = await fetch(KEY_LOCATION, { signal: AbortSignal.timeout(15000) });
const keyText = keyResponse.ok ? (await keyResponse.text()).trim() : '';
if (keyText !== INDEXNOW_KEY) {
  console.error(`indexnow: ${KEY_LOCATION} does not serve the key (HTTP ${keyResponse.status})`);
  if (!dryRun) process.exit(1);
}

for (let start = 0; start < urls.length; start += BATCH) {
  const urlList = urls.slice(start, start + BATCH);
  const body = { host: SITE_HOST, key: INDEXNOW_KEY, keyLocation: KEY_LOCATION, urlList };
  if (dryRun) {
    console.log(`indexnow: dry run, would POST to ${INDEXNOW_ENDPOINT}:\n${JSON.stringify(body, null, 2)}`);
    continue;
  }
  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  // 200 OK and 202 Accepted both mean received
  if (response.status !== 200 && response.status !== 202) {
    console.error(`indexnow: HTTP ${response.status} ${await response.text().catch(() => '')}`);
    process.exit(1);
  }
  console.log(`indexnow: submitted ${urlList.length} URL(s), HTTP ${response.status}`);
  for (const url of urlList) console.log(`  ${url}`);
}
