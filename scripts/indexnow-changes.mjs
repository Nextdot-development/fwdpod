/**
 * Build step: list the URLs this build changes, for IndexNow (see indexnow.mjs).
 *
 * Runs after prerender.mjs. Compares the new dist/sitemap.xml with the one
 * live on fwdpod.com, which is still the previous deploy while this build
 * runs, and writes dist/indexnow-changes.json. The post-deploy step submits it.
 *
 * Never fails the build: if the live sitemap can't be read, the file records
 * no URLs and why, and nothing is submitted for this deploy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHANGES_FILE, INDEXNOW_KEY, SITE_ORIGIN, changedUrls } from './indexnow.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

// The key file has to ship with every deploy, or IndexNow rejects submissions
const keyFile = path.join(dist, `${INDEXNOW_KEY}.txt`);
if (!fs.existsSync(keyFile) || fs.readFileSync(keyFile, 'utf8').trim() !== INDEXNOW_KEY) {
  throw new Error(`dist/${INDEXNOW_KEY}.txt is missing or does not hold the IndexNow key (public/${INDEXNOW_KEY}.txt)`);
}

const newSitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');

let urls = [];
let note = '';
try {
  const response = await fetch(`${SITE_ORIGIN}/sitemap.xml`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  urls = changedUrls(await response.text(), newSitemap);
} catch (error) {
  note = `live sitemap not read (${error.message}); nothing will be submitted for this deploy`;
}

const manifest = {
  // The deployment's own host on Vercel; the submit step checks fwdpod.com is
  // serving this deployment before it sends anything.
  deployment: process.env.VERCEL_URL || 'local',
  builtAt: new Date().toISOString(),
  urls,
  ...(note ? { note } : {}),
};
fs.writeFileSync(path.join(dist, CHANGES_FILE), `${JSON.stringify(manifest, null, 2)}\n`);

console.log(
  note
    ? `indexnow-changes: ${note}`
    : `indexnow-changes: ${urls.length} URL(s) changed since the live sitemap, written to dist/${CHANGES_FILE}`
);
