import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { INDEXNOW_KEY, changedUrls, isSiteUrl } from '../scripts/indexnow.mjs';

const sitemap = (entries: Record<string, string>) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  Object.entries(entries)
    .map(([loc, lastmod]) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
    .join('\n') +
  '\n</urlset>\n';

test('new pages, changed lastmod and removed pages are submitted; unchanged pages are not', () => {
  const before = sitemap({
    'https://fwdpod.com/': '2026-11-24',
    'https://fwdpod.com/insights/a': '2026-12-01',
    'https://fwdpod.com/insights/gone': '2026-10-01',
  });
  const after = sitemap({
    'https://fwdpod.com/': '2026-11-24',
    'https://fwdpod.com/insights/a': '2026-12-15',
    'https://fwdpod.com/insights/new': '2026-12-15',
  });
  assert.deepEqual(changedUrls(before, after), [
    'https://fwdpod.com/insights/a',
    'https://fwdpod.com/insights/gone',
    'https://fwdpod.com/insights/new',
  ]);
});

test('an identical sitemap submits nothing', () => {
  const same = sitemap({ 'https://fwdpod.com/': '2026-11-24' });
  assert.deepEqual(changedUrls(same, same), []);
});

test('only https://fwdpod.com URLs are ever submitted', () => {
  assert.equal(isSiteUrl('https://fwdpod.com/insights/a'), true);
  for (const url of [
    'https://www.fwdpod.com/',
    'http://fwdpod.com/',
    'https://fwdpod-abc123-nextdot-developments-projects.vercel.app/',
    'http://localhost:3000/',
    'https://staging.fwdpod.com/',
    'not a url',
  ]) {
    assert.equal(isSiteUrl(url), false, url);
  }
  const after = sitemap({ 'http://localhost:4173/x': '2026-12-15', 'https://fwdpod.com/x': '2026-12-15' });
  assert.deepEqual(changedUrls(sitemap({}), after), ['https://fwdpod.com/x']);
});

test('the key file in public/ holds the key the scripts submit', () => {
  const file = path.join(import.meta.dirname, '..', 'public', `${INDEXNOW_KEY}.txt`);
  assert.equal(fs.readFileSync(file, 'utf8').trim(), INDEXNOW_KEY);
  assert.match(INDEXNOW_KEY, /^[a-zA-Z0-9-]{8,128}$/);
});
