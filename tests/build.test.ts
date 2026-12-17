/**
 * End-to-end: build the real site with fixture CMS posts and check what a
 * crawler gets. Covers the parts of the acceptance list that live in the
 * build: newest-first ordering across sources, SEO tags in the prerendered
 * HTML, the sitemap, markdown winning a slug clash, slug redirects, a real
 * 404, and no secret in any served file.
 *
 * Which rows are public (drafts, archived, future-scheduled) is decided by the
 * database policy; see deploy/CMS-SETUP.md for the SQL check of that part.
 *
 * Slow (a full production build). Leaves no dist/ behind, so a fixture build
 * can never be uploaded by mistake.
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { findPlaceholders } from './js-placeholders';
import { rowToPost, type CmsRow } from '../src/cms/cmsPost';
import { ABOUT_PAGE_SOURCE } from '../src/content/about-page-source';
import { HOME_GATED_SECTIONS } from '../src/content/home-gated-sections';
import { POD_PAGE_SOURCES } from '../src/content/pod-page-sources';
import { TRUST_PAGE_SOURCE } from '../src/content/trust-page-source';
import { CASES } from '../src/content/cases';
import { DEVS } from '../src/content/devs';
import { DROPPED_PATHS, SITE_REDIRECTS } from '../src/data/redirects';

const root = path.resolve(import.meta.dirname, '..');
const cmsFile = path.join(root, 'content', 'cms', 'posts.json');
const dist = path.join(root, 'dist');
const page = (route: string) => fs.readFileSync(path.join(dist, '_pages', `${route}.html`), 'utf8');

const base: Omit<CmsRow, 'id' | 'slug' | 'title'> = {
  status: 'published',
  time_zone: 'Asia/Kolkata',
  category: 'Agentic AI & LLM Engineering',
  excerpt: 'Excerpt.',
  content: [{ type: 'p', text: 'Body text.' }],
};

const rows: CmsRow[] = [
  {
    ...base,
    id: '1',
    slug: 'cms-fixture-newest',
    title: 'CMS Fixture Newest Post',
    seo_title: 'CMS Fixture: The Newest Post',
    meta_description: 'Learn how the CMS fixture post renders on fwdpod.com with tags, schema and an FAQ section in the prerendered HTML.',
    publish_at: '2099-01-02T04:30:00Z',
    featured_image: 'https://example.supabase.co/storage/v1/object/public/blog-images/fixture.png',
    image_alt: 'Fixture image',
    content: [
      { type: 'p', text: 'Read [Gartner](https://www.gartner.com/x) and [MCP](/insights/what-is-mcp).' },
      { type: 'image', src: 'https://example.supabase.co/storage/v1/object/public/blog-images/body.png', alt: 'Body image' },
    ],
    faq: [{ q: 'Does the fixture have an FAQ?', a: 'Yes, it does.' }],
    related_blogs: ['what-is-mcp'],
    redirect_from: ['cms-fixture-old-slug'],
  },
  {
    ...base,
    id: '2',
    slug: 'what-is-mcp', // clashes with content/blog/what-is-mcp.md
    title: 'CMS IMPOSTER TITLE',
    publish_at: '2099-01-01T00:00:00Z',
  },
  {
    ...base,
    id: '3',
    slug: 'cms-fixture-bad-category',
    title: 'Bad Category',
    category: 'Not A Category',
    publish_at: '2099-01-01T00:00:00Z',
  },
  {
    ...base,
    id: '4',
    slug: 'cms-fixture-older',
    title: 'CMS Fixture Older Post',
    publish_at: '2000-01-01T00:00:00Z',
  },
];

let savedCms: Buffer | null = null;

before(() => {
  savedCms = fs.existsSync(cmsFile) ? fs.readFileSync(cmsFile) : null;
  fs.mkdirSync(path.dirname(cmsFile), { recursive: true });
  fs.writeFileSync(cmsFile, JSON.stringify(rows.map((r) => rowToPost(r))));
  // The build without the Supabase fetch, so the fixture file is what it reads.
  execSync(
    'npx vite build --logLevel error && npx vite build --ssr src/entry-server.tsx --outDir dist-ssr --logLevel error && node scripts/prerender.mjs && node scripts/check-no-secrets.mjs',
    // A production build. The review switch is on here on purpose: a build must ignore it
    { cwd: root, stdio: 'pipe', env: { ...process.env, VERCEL_ENV: 'production', SHOW_UNPUBLISHED: '1' } }
  );
});

after(() => {
  if (savedCms) fs.writeFileSync(cmsFile, savedCms);
  else fs.rmSync(cmsFile, { force: true });
  fs.rmSync(dist, { recursive: true, force: true });
  fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
});

test('a CMS post is prerendered with its SEO tags in the initial HTML', () => {
  const html = page('insights/cms-fixture-newest');
  assert.match(html, /<title>CMS Fixture: The Newest Post \| Fwdpod<\/title>/);
  assert.match(html, /<meta name="description" content="Learn how the CMS fixture post renders/);
  assert.match(html, /<link rel="canonical" href="https:\/\/fwdpod\.com\/insights\/cms-fixture-newest"\/>/);
  assert.match(html, /<meta property="og:type" content="article"\/>/);
  assert.match(html, /<meta property="og:image" content="https:\/\/example\.supabase\.co\/storage\/v1\/object\/public\/blog-images\/fixture\.png"\/>/);
  assert.match(html, /twitter:card/);
  assert.match(html, /"@type":"Article"/);
  assert.match(html, /"@type":"FAQPage"/);
  assert.match(html, /Does the fixture have an FAQ\?/);
  assert.match(html, /<img src="https:\/\/example\.supabase\.co\/[^"]*body\.png" alt="Body image"/);
});

test('external links render as text, internal ones stay links', () => {
  const html = page('insights/cms-fixture-newest');
  assert.doesNotMatch(html, /href="https:\/\/www\.gartner\.com/);
  assert.match(html, /href="\/insights\/what-is-mcp"/);
});

test('the sitemap lists CMS posts from the same data', () => {
  const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /<loc>https:\/\/fwdpod\.com\/insights\/cms-fixture-newest<\/loc>\s*<lastmod>2099-01-02<\/lastmod>/);
  assert.match(sitemap, /insights\/cms-fixture-older/);
  assert.doesNotMatch(sitemap, /cms-fixture-bad-category/);
});

test('on a slug clash the markdown article wins', () => {
  const html = page('insights/what-is-mcp');
  assert.doesNotMatch(html, /CMS IMPOSTER TITLE/);
  const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
  assert.equal(sitemap.match(/insights\/what-is-mcp</g)?.length, 1);
});

test('posts are newest first by publish date across both sources', () => {
  // The listing's Blog schema names every post, in listing order.
  const listing = page('insights');
  const order = [...listing.matchAll(/"datePublished":"([0-9-]+)","url":"https:\/\/fwdpod\.com\/insights\/([a-z0-9-]+)"/g)].map(
    (m) => ({ date: m[1], slug: m[2] })
  );
  assert.equal(order[0].slug, 'cms-fixture-newest');
  assert.equal(order.at(-1)!.slug, 'cms-fixture-older');
  const dates = order.map((o) => o.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test('a renamed CMS post 301s from its old slug', () => {
  const htaccess = fs.readFileSync(path.join(dist, '.htaccess'), 'utf8');
  assert.match(
    htaccess,
    /# CMS_REDIRECTS\nRewriteCond %\{ENV:REDIRECT_STATUS\} \^\$\nRewriteRule \^insights\/cms-fixture-old-slug\/\?\$ https:\/\/fwdpod\.com\/insights\/cms-fixture-newest \[R=301,L\]/
  );
});

test('unknown slugs get the real 404 page; the admin is never indexed', () => {
  assert.ok(fs.existsSync(path.join(dist, '_pages', 'insights', 'cms-fixture-bad-category.html')) === false);
  assert.match(page('404'), /noindex/);
  const htaccess = fs.readFileSync(path.join(dist, '.htaccess'), 'utf8');
  assert.match(htaccess, /ErrorDocument 404 \/_pages\/404\.html/);
  assert.match(htaccess, /RewriteCond %\{REQUEST_FILENAME\} !-f\r?\nRewriteRule \^ - \[R=404,L\]/);
  assert.match(fs.readFileSync(path.join(dist, 'admin.html'), 'utf8'), /<meta name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'), /admin/);
});

test('the public pages never load the admin or Supabase code', () => {
  const html = page('index');
  const scripts = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
  assert.ok(scripts.length > 0);
  for (const src of scripts) {
    assert.doesNotMatch(src, /admin/);
    // The supabase-js client, not a mere storage URL inside post data.
    assert.doesNotMatch(fs.readFileSync(path.join(dist, src), 'utf8'), /signInWithPassword|supabase-js|GoTrueClient/, src);
  }
  // Control: the same pattern does find the client in the admin bundle.
  const adminSrc = fs.readFileSync(path.join(dist, 'admin.html'), 'utf8').match(/src="(\/assets\/admin-[^"]+\.js)"/)![1];
  assert.match(fs.readFileSync(path.join(dist, adminSrc), 'utf8'), /signInWithPassword/);
});

// ── Site redirects and dropped paths (src/data/redirects.ts) ────────────────
// Apache (production) and Vercel 301 rules, read back as regexes, so a test
// checks what each host would actually do with a path.
const apache301s = () =>
  [...fs.readFileSync(path.join(dist, '.htaccess'), 'utf8').matchAll(/^RewriteRule \^(\S+) (https:\/\/fwdpod\.com\S*) \[R=301,L\]/gm)]
    .map(m => ({ re: new RegExp(`^${m[1]}`), to: m[2] }));
const vercel301s = () =>
  (JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')).routes as { src?: string; status?: number; headers?: { Location?: string } }[])
    .filter(r => r.status === 301 && r.src)
    .map(r => ({ re: new RegExp(r.src!), to: r.headers!.Location! }));
const ssr = async () =>
  (await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href)) as { render: (url: string) => { notFound: boolean } };
const builtPages = () => {
  const out: string[] = [];
  const walk = (dir: string) => fs.readdirSync(dir, { withFileTypes: true }).forEach(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.html') && out.push(path.join(dir, e.name)));
  walk(path.join(dist, '_pages'));
  return out;
};

for (const { from, to } of SITE_REDIRECTS) {
  test(`redirect ${from} -> ${to}: one 301 on both hosts, to a real page`, async () => {
    const apache = apache301s().filter(r => r.re.test(from.slice(1)));
    assert.equal(apache.length, 1, `.htaccess has ${apache.length} 301 rules for ${from}`);
    assert.equal(apache[0].to, `https://fwdpod.com${to}`);
    assert.ok(apache[0].re.test(`${from.slice(1)}/`), 'trailing slash is redirected in the same hop');

    const vercel = vercel301s().filter(r => r.re.test(from));
    assert.equal(vercel.length, 1, `vercel.json has ${vercel.length} 301 routes for ${from}`);
    assert.equal(vercel[0].to, to);

    assert.equal(fs.existsSync(path.join(dist, '_pages', `${from.slice(1)}.html`)), false, `${from} is also a page`);
    assert.doesNotMatch(fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'), new RegExp(`<loc>https://fwdpod\.com${from}</loc>`));
    assert.ok(fs.existsSync(path.join(dist, '_pages', `${to.slice(1)}.html`)), `target ${to} is not a prerendered page`);
    assert.equal((await ssr()).render(from).notFound, false, 'in-app navigation to the old path redirects');
  });
}

for (const dropped of DROPPED_PATHS) {
  test(`dropped ${dropped}: 404, never a redirect, page, sitemap entry or link`, async () => {
    assert.equal(apache301s().filter(r => r.re.test(dropped.slice(1))).length, 0, `.htaccess redirects ${dropped}`);
    assert.equal(vercel301s().filter(r => r.re.test(dropped)).length, 0, `vercel.json redirects ${dropped}`);
    assert.equal(fs.existsSync(path.join(dist, '_pages', `${dropped.slice(1)}.html`)), false, `${dropped} is a page`);
    assert.doesNotMatch(fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'), new RegExp(`fwdpod\.com${dropped}[<"/]`));
    // With no page and no rule, Apache falls through to the final rule: a 404
    assert.match(fs.readFileSync(path.join(dist, '.htaccess'), 'utf8'), /RewriteCond %\{REQUEST_FILENAME\} !-f\r?\nRewriteRule \^ - \[R=404,L\]/);
    assert.equal((await ssr()).render(dropped).notFound, true, 'the app renders the 404 page');
    const linking = builtPages().filter(f => fs.readFileSync(f, 'utf8').includes(`href="${dropped}"`));
    assert.deepEqual(linking, [], `pages still link to ${dropped}`);
  });
}

// ── Top navigation (targets in src/content/nav-settings.ts) ──────────────────
const sliceFrom = (html: string, start: string, end: string) => {
  const from = html.indexOf(start);
  assert.ok(from >= 0, `missing ${start}`);
  return html.slice(from, html.indexOf(end, from));
};
const linksIn = (html: string) =>
  [...html.matchAll(/<a [^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g)].map(m => [m[2].replace(/<[^>]*>/g, ''), m[1]]);

test('top menu in the built home page: Solutions, then the six items in order', () => {
  const nav = sliceFrom(page('index'), 'aria-label="Main navigation"', '</nav>');
  const topLevel = linksIn(nav).filter(([, href]) => !href.startsWith('/solutions/') && href !== '/our-solutions');
  assert.deepEqual(topLevel, [
    ['Case studies', '/case-studies'],
    ['How to engage', '/how-to-engage'],
    ['How we work', '/how-we-work'],
    ['Trust Center', '/security'],
    ['About', '/about'],
    ['Insights', '/insights'],
  ]);
  assert.ok(nav.indexOf('Solutions') < nav.indexOf('Case studies'), 'Solutions comes first');
});

test('the header ends with the booking button to /configure', () => {
  const header = sliceFrom(page('index'), '<header', '</header>');
  assert.match(header, /<a [^>]*href="\/configure"[^>]*><span[^>]*>Book a 30-minute call<\/span>/);
  assert.ok(header.indexOf('Book a 30-minute call') > header.indexOf('>Insights</a>'));
});

test('footer Company links are unchanged by the menu', () => {
  const footer = sliceFrom(page('index'), 'aria-label="Site navigation links"', '</nav>');
  assert.deepEqual(linksIn(footer), [
    ['Book a 30-minute call', '/configure'],
    ['Solutions', '/our-solutions'],
    ['How to engage', '/how-to-engage'],
    ['Case studies', '/case-studies'],
    ['How we work', '/how-we-work'],
    ['Security', '/security'],
    ['About', '/about'],
    ['Insights &amp; Blogs', '/insights'], // & is escaped in HTML
    ['Contact Us', '/contact'],
  ]);
});

// ── Article byline (src/components/seo/Byline.tsx in BlogPostView) ───────────
test('every article has one byline under the H1: published date only, no Last updated', () => {
  const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
  const articles = [...sitemap.matchAll(/<loc>https:\/\/fwdpod\.com\/insights\/((?!category\/)[^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)];
  assert.ok(articles.length > 0, 'no articles in the sitemap');
  for (const [, slug, lastmod] of articles) {
    const html = page(`insights/${slug}`);
    const bylines = html.match(/<p data-component="byline"[^>]*>.*?<\/p>/g) ?? [];
    assert.equal(bylines.length, 1, `${slug}: one byline`);
    const byline = bylines[0];
    assert.match(byline, /By <span[^>]*>fwdpod<\/span>/, `${slug}: author fwdpod, no link`);
    assert.doesNotMatch(byline, /<a /, `${slug}: no author link`);
    assert.doesNotMatch(byline, /Last updated/i, `${slug}: no Last updated`);
    const published = byline.match(/Published <time dateTime="(\d{4}-\d{2}-\d{2})"/i)?.[1];
    assert.ok(published, `${slug}: published date`);
    assert.ok(published! <= lastmod, `${slug}: published is not after the sitemap lastmod`);
    // Directly under the H1, and the header shows no other date
    const h1 = html.indexOf('<h1');
    const header = html.slice(h1, html.indexOf('</header>', h1));
    assert.match(header, /^<h1[^>]*>.*?<\/h1><p data-component="byline"/, `${slug}: byline right after the H1`);
    assert.equal((header.match(/<time /g) ?? []).length, 1, `${slug}: one date, the published date`);
  }
});

// ── /case-studies intro ─────────────────────────────────────────────────────
test('/case-studies: H1, then the answer block, then the two release definitions', () => {
  const html = page('case-studies');
  const h1 = html.indexOf('<h1');
  const intro = html.slice(h1, html.indexOf('</section>', h1));
  assert.match(intro, /^<h1[^>]*>Case studies<\/h1><p data-component="answer-block"[^>]*>fwdpod case studies show the problem, the pod, the weeks to first live release and full production, and the measured result for each engagement\. Where a client cannot be named, a reference call is available under NDA\.<\/p><div data-component="release-definitions"[^>]*><p>First live release: the first version used by real users or real traffic, on a limited scope, with evals and monitoring in place\.<\/p><p>Full production: the full agreed scope live, monitored, documented and handed over to your team or to our Run pod\.<\/p><\/div>/);
  assert.doesNotMatch(html, /self-reported/i);
});

// ── /our-solutions intro ────────────────────────────────────────────────────
test('/our-solutions: definitions under the H1, the pod table, then Specialists with Data and annotation', () => {
  const html = page('our-solutions');
  assert.doesNotMatch(html, /\[\[/);
  assert.match(html, /<\/h1><div data-component="release-definitions"[^>]*><p>First live release: the first version used by real users or real traffic, on a limited scope, with evals and monitoring in place\.<\/p><p>Full production: the full agreed scope live, monitored, documented and handed over to your team or to our Run pod\.<\/p><\/div>/);
  const table = html.indexOf('data-component="pod-table"');
  const specialists = html.indexOf('<h2 id="specialists-heading"');
  const data = html.indexOf('<h3 id="data-heading"');
  assert.ok(table > html.indexOf('</h1>') && specialists > table && data > specialists, 'order: table, Specialists H2, Data H3');
  assert.doesNotMatch(html, /<h2 id="data-heading"/, 'Data and annotation is no longer in the layer list');
  assert.match(html, /<h3 id="data-heading"[^>]*><a [^>]*>Data and annotation<\/a><\/h3>/, 'no Layer 4 label under Specialists');
  assert.doesNotMatch(html.slice(table, specialists), /First live release/, 'the column is off');
});

// ── Home page: four sections under the hero ─────────────────────────────────
test('home: the four new sections come right after the partners strip, in order, with exact copy', () => {
  const html = page('index');
  const text = (s: string) => s.replace(/<[^>]*>/g, '');
  const heroEnd = html.indexOf('</section>', html.indexOf('id="hero-heading"'));
  const proofStrip = html.indexOf('aria-label="Partners and backing"');
  assert.ok(proofStrip > heroEnd, 'partners strip follows the hero');
  const stripEnd = html.indexOf('</section>', proofStrip);
  const security = html.indexOf('aria-labelledby="security-heading"');
  assert.doesNotMatch(html.slice(heroEnd, proofStrip), /<h2/, 'nothing between the hero and the strip');
  const block = html.slice(stripEnd, security);
  const h2s = [...block.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(m => text(m[1]));
  assert.deepEqual(h2s, [
    'Why do enterprise AI projects stall?',
    'Which fwdpod pod should you start with?',
    'How does every fwdpod pod work?',
    'How does fwdpod compare with IT firms and talent marketplaces?',
  ]);
  assert.match(block, /Enterprises spent \$37 billion on generative AI in 2025, up from \$11\.5 billion in 2024\. Gartner expected at least 30% of generative AI projects to be abandoned after proof of concept by the end of 2025, and over 40% of agentic AI projects to be canceled by the end of 2027\./);
  assert.match(block, /The gap is not models or budget\. It is engineers who can wire AI into your systems, test it and keep it running\./);
  assert.equal((block.match(/<a [^>]*target="_blank" rel="noopener noreferrer"/g) ?? []).length, 3, 'three sources, new tab');
  // Real tables with header cells, each in a sideways-scrolling box
  assert.equal((block.match(/<div class="overflow-x-auto[^"]*"><table /g) ?? []).length, 2);
  assert.equal((block.match(/<th scope="col"/g) ?? []).length, 5);
  assert.equal((block.match(/<th scope="row"/g) ?? []).length, 5);
  for (const [name, href] of [
    ['Agent Development Pod', '/solutions/ai-agents'],
    ['RAG and Knowledge Pod', '/solutions/rag'],
    ['Voice AI Pod', '/solutions/voice-ai'],
    ['Compliance AI Pod', '/solutions/ai-compliance'],
    ['LLMOps Pod', '/solutions/llmops'],
  ]) assert.match(block, new RegExp(`<a [^>]*href="${href}"[^>]*>${name}</a>`));
  assert.match(block, /<td[^>]*>An individual specialist, hourly or full-time<\/td>/);
  assert.equal((block.match(/<li class="flex gap-2\.5/g) ?? []).length, 5);
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
  // The pod table fits a phone: no minimum width (the scroll box stays as a fallback)
  assert.match(block, /<div class="overflow-x-auto[^"]*"><table data-component="which-pod-table" class="w-full text-sm text-left">/);
});

test('home: "The challenge" and "Start where you are" are gone; /our-solutions keeps "Start where you are"', () => {
  const html = page('index');
  assert.doesNotMatch(html, /challenge-heading|AI budgets are rising/);
  assert.doesNotMatch(html, /id="start-heading"/);
  assert.match(page('our-solutions'), /<h2 id="start-heading"[^>]*>Start where you are<\/h2>/);
});

// ── Gated home sections ─────────────────────────────────────────────────────
test('a build ignores SHOW_UNPUBLISHED=1: no gated home copy in the HTML or the JavaScript', () => {
  const html = page('index');
  assert.ok(html.includes('Senior AI engineers from India.'), 'the current hero is live');
  assert.ok(!html.includes('[['));
  const { hero, people, results, start, faq } = HOME_GATED_SECTIONS;
  const copy = [hero.heading, hero.subline, people.heading, results.heading, start.heading, '[[price from]]', '[[pilot fee]]', ...faq.items.map(i => i.answer)];
  const assets = path.join(dist, 'assets');
  const js = fs.readdirSync(assets).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(assets, f), 'utf8')).join('\n');
  for (const text of copy) {
    assert.ok(!html.includes(text), `in the HTML: ${text}`);
    assert.ok(!js.includes(text), `in the JavaScript: ${text}`);
  }
});

test('a build ignores SHOW_UNPUBLISHED=1: the current solution pages stay, no new pod copy, no /solutions/custom', () => {
  const pages = path.join(dist, '_pages', 'solutions');
  const html = fs.readdirSync(pages).filter(f => f.endsWith('.html')).map(f => fs.readFileSync(path.join(pages, f), 'utf8')).join('\n');
  const assets = path.join(dist, 'assets');
  const js = fs.readdirSync(assets).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(assets, f), 'utf8')).join('\n');
  assert.ok(!html.includes('[['));
  assert.ok(!fs.existsSync(path.join(pages, 'custom.html')));
  assert.ok(!fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').includes('/solutions/custom'));
  const voice = POD_PAGE_SOURCES.find(p => p.path === '/solutions/voice-ai')!;
  const copy = [voice.h1, voice.answer, ...voice.sections.flatMap(s => [s.answer ?? '', ...(s.bullets ?? [])]).filter(Boolean),
    '/solutions/custom', '[[DEV pod lead]]', '[[ElevenLabs', '[[answer block]]', 'Review note'];
  for (const text of copy) {
    assert.ok(!html.includes(text), `in the HTML: ${text}`);
    assert.ok(!js.includes(text), `in the JavaScript: ${text}`);
  }
});

test('a build has no /case-studies/* pages while every CASE record is unpublished', () => {
  assert.ok(fs.existsSync(path.join(dist, '_pages', 'case-studies.html')));
  assert.ok(!fs.existsSync(path.join(dist, '_pages', 'case-studies')));
  assert.ok(!fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').includes('/case-studies/'));
  const assets = path.join(dist, 'assets');
  const js = fs.readdirSync(assets).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(assets, f), 'utf8')).join('\n');
  for (const text of ['need solved?', 'What did fwdpod build?', 'What made it hard?', 'Named with permission', '/case-studies/case-0', '[[author]]', '[[stack]]']) {
    assert.ok(!js.includes(text), `in the JavaScript: ${text}`);
  }
});

test('a build has no /trust page while it is unpublished, and none of its copy', () => {
  assert.ok(fs.existsSync(path.join(dist, '_pages', 'security.html')));
  assert.ok(!fs.existsSync(path.join(dist, '_pages', 'trust.html')));
  assert.ok(!fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').includes('/trust'));
  const assets = path.join(dist, 'assets');
  const js = fs.readdirSync(assets).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(assets, f), 'utf8')).join('\n');
  const { h1, answer, company, certifications, clientData, documents } = TRUST_PAGE_SOURCE;
  const copy = [h1, answer, company.heading, ...company.lines, certifications.heading, ...certifications.rows.map(r => r.item).filter(i => i.length > 20),
    clientData.heading, ...clientData.bullets, documents.heading, ...documents.slots.map(s => s.label).filter(l => l.length > 12), documents.line];
  for (const text of copy) assert.ok(!js.includes(text), `in the JavaScript: ${text}`);
});

test('a build ignores SHOW_UNPUBLISHED=1: the current /about stays, none of the new copy', () => {
  const html = page('about');
  assert.ok(html.includes('A team that works only on AI.'), 'the current page is live');
  assert.ok(!html.includes('[['));
  assert.match(fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'), /\/about<\/loc>\s*<lastmod>2026-11-24</);
  const assets = path.join(dist, 'assets');
  const js = fs.readdirSync(assets).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(assets, f), 'utf8')).join('\n');
  const { h1, answer, founder, leads, story, center, partners } = ABOUT_PAGE_SOURCE;
  const copy = [h1, answer, 'is the AI engineering arm of Nextdot', founder.heading, leads.heading, "Who leads fwdpod", story.heading, story.text, 'That work taught us',
    center.heading, center.answer, 'Retention, last 12 months', 'a client-style interview', partners.heading, ...partners.items.map(i => i.label)];
  for (const text of copy) {
    assert.ok(!html.includes(text), `in the HTML: ${text}`);
    assert.ok(!js.includes(text), `in the JavaScript: ${text}`);
  }
});

test('a build has no /team/* pages while every DEV record is unpublished, and no DEV or CASE record in the JavaScript', () => {
  assert.ok(!fs.existsSync(path.join(dist, '_pages', 'team')) && !fs.existsSync(path.join(dist, '_pages', 'team.html')));
  assert.ok(!fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').includes('/team'));
  const assets = path.join(dist, 'assets');
  const js = fs.readdirSync(assets).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(assets, f), 'utf8')).join('\n');
  for (const text of [...DEVS.map(d => d.id), ...CASES.map(c => c.id), 'Ayush', '/team/dev-0', '[[years in']) {
    assert.ok(!js.includes(text), `in the JavaScript: ${text}`);
  }
});

test('the production JavaScript has no "[[" in any text, and no staging page', () => {
  const assets = path.join(dist, 'assets');
  const files = fs.readdirSync(assets).filter(f => f.endsWith('.js'));
  assert.ok(files.length >= 3);
  for (const file of files) {
    const js = fs.readFileSync(path.join(assets, file), 'utf8');
    assert.deepEqual(findPlaceholders(js), [], file);
    for (const text of ['Staging only.', 'Sample Engineer', 'Review note']) assert.ok(!js.includes(text), `${file}: ${text}`);
  }
  assert.ok(!fs.existsSync(path.join(dist, '_pages', 'staging')));
});

test('the "[[" check finds placeholders in text, skips code, and allows only the one article', () => {
  assert.equal(findPlaceholders('const a = "[[weeks]]", b = `x ${a} [[y]]`, c = `[[z]]`;').length, 3);
  assert.deepEqual(findPlaceholders('const a = [["path", {}]], b = /[[]x/, c = new Map([[1, 2]]);'), []);
  const posts = (slug: string) => `const p = JSON.parse(${JSON.stringify(JSON.stringify([{ slug, markdown: 'np.array([[1, 1]])' }]))});`;
  assert.deepEqual(findPlaceholders(posts('inter-annotator-agreement')), []);
  assert.equal(findPlaceholders(posts('another-article')).length, 1);
});

// ── Structured data ─────────────────────────────────────────────────────────
const ldPages = () => {
  const dir = path.join(dist, '_pages');
  return fs.readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('.html')).map(f => {
    const route = `/${f.replaceAll('\\', '/').replace(/\.html$/, '')}`;
    const html = fs.readFileSync(path.join(dir, f), 'utf8');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]));
    return { route: route === '/index' ? '/' : route, html, blocks };
  });
};
/** Every object in the JSON-LD, nested ones included. */
const nodes = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.flatMap(nodes)
    : value && typeof value === 'object' ? [value as Record<string, unknown>, ...Object.values(value).flatMap(nodes)] : [];

test('JSON-LD: one Organization, on the home page; no other block describes fwdpod; no email', () => {
  const orgs: string[] = [];
  for (const { route, blocks } of ldPages()) {
    for (const node of nodes(blocks)) {
      if (node['@type'] === 'Organization' && node.name !== 'Nextdot') orgs.push(`${route} ${node['@id']}`);
      assert.ok(!('email' in node) && !('contactPoint' in node), `${route}: contact details in JSON-LD`);
      if (node['@type'] === 'Person') assert.doesNotMatch(String(node.name), /fwdpod/i, `${route}: fwdpod as a Person`);
      for (const key of ['publisher', 'author', 'provider', 'about']) {
        const ref = node[key] as Record<string, unknown> | undefined;
        if (ref && ref['@type'] !== 'Person') assert.deepEqual(ref, { '@id': 'https://fwdpod.com/#organization' }, `${route} ${key}`);
      }
    }
    assert.doesNotMatch(JSON.stringify(blocks), /@gmail/, route);
  }
  assert.deepEqual(orgs, ['/ https://fwdpod.com/#organization']);
});

test('JSON-LD: every page but Home has one BreadcrumbList, the same as the visible one, with no dead link', () => {
  const pages = ldPages();
  const built = new Set(pages.map(p => p.route));
  let compared = 0;
  for (const { route, html, blocks } of pages) {
    const lists = nodes(blocks).filter(n => n['@type'] === 'BreadcrumbList');
    if (route === '/' || route === '/404') {
      assert.equal(lists.length, 0, route);
      continue;
    }
    assert.equal(lists.length, 1, route);
    const items = (lists[0].itemListElement as { position: number; name: string; item: string }[]);
    assert.deepEqual(items.map(i => i.position), items.map((_, i) => i + 1));
    assert.deepEqual([items[0].name, items[0].item], ['Home', 'https://fwdpod.com/']);
    assert.equal(items.at(-1)!.item, `https://fwdpod.com${route}`);
    for (const { item } of items) assert.ok(built.has(new URL(item).pathname), `${route}: ${item} is not a page`);

    const nav = html.match(/<nav aria-label="Breadcrumb"[^>]*>(.*?)<\/nav>/s)?.[1];
    if (!nav) {
      assert.equal(items.length, 2, route);
      continue;
    }
    compared++;
    const decode = (s: string) => s.replace(/<[^>]+>/g, '').replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&').trim();
    const shown = [...nav.matchAll(/<a [^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gs)].map(m => [decode(m[2]), `https://fwdpod.com${m[1]}`]);
    shown.push([decode(nav.match(/aria-current="page"[^>]*>(.*?)<\/(?:span|li)>/s)![1]), `https://fwdpod.com${route}`]);
    if (shown[0][0] !== 'Home') shown.unshift(['Home', 'https://fwdpod.com/']);
    assert.deepEqual(items.map(i => [i.name, i.item]), shown, route);
  }
  assert.ok(compared > 20, 'solution, category and article pages show one');
});

test('JSON-LD: each article matches its H1, description, byline and sitemap date', () => {
  const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
  const articles = ldPages().filter(p => /^\/insights\/[^/]+$/.test(p.route));
  assert.ok(articles.length > 15);
  const decode = (s: string) => s.replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&');
  for (const { route, html, blocks } of articles) {
    const url = `https://fwdpod.com${route}`;
    const found = nodes(blocks).filter(n => ['Article', 'BlogPosting'].includes(String(n['@type'])));
    assert.deepEqual(found.map(n => n['@type']), ['Article'], route);
    const article = found[0];
    assert.equal(article.headline, decode(html.match(/<h1[^>]*>(.*?)<\/h1>/s)![1]));
    assert.equal(article.description, decode(html.match(/<meta name="description" content="([^"]*)"/)![1]));
    assert.equal(article.mainEntityOfPage, url);
    assert.deepEqual([article.author, article.publisher], [{ '@id': 'https://fwdpod.com/#organization' }, { '@id': 'https://fwdpod.com/#organization' }]);
    assert.equal(article.datePublished, html.match(/data-component="byline".*?<time dateTime="([^"]+)"/s)![1], route);
    assert.equal(article.dateModified, sitemap.match(new RegExp(`<loc>${url}</loc>\\s*<lastmod>([^<]+)<`))![1], route);
  }
});

test('JSON-LD: a Service on each solution page, the site name once, and no [[ or empty field', () => {
  for (const { route, html, blocks } of ldPages()) {
    const services = nodes(blocks).filter(n => n['@type'] === 'Service');
    assert.equal(services.length, route.startsWith('/solutions/') ? 1 : 0, route);
    for (const service of services) {
      assert.deepEqual(Object.keys(service), ['@context', '@type', '@id', 'name', 'serviceType', 'description', 'url', 'provider', 'areaServed']);
      assert.equal(service.description, html.match(/<meta name="description" content="([^"]*)"/)![1].replaceAll('&#x27;', "'").replaceAll('&amp;', '&'));
    }
    for (const node of nodes(blocks)) {
      if (node['@type'] === 'WebSite') assert.equal(node.name, 'fwdpod');
      for (const [key, value] of Object.entries(node)) {
        assert.ok(value !== '' && value !== null && !(Array.isArray(value) && !value.length), `${route}: ${key} is empty`);
        if (key !== 'articleBody') assert.ok(!(typeof value === 'string' && value.includes('[[')), `${route}: ${key} has a gap`);
      }
    }
    assert.ok(nodes(blocks).filter(n => n['@type'] === 'FAQPage').length <= 1, `${route}: more than one FAQPage`);
  }
});

test('JSON-LD: each solution page has one FAQPage with exactly the questions and answers it shows', () => {
  const text = (s: string) => s.replace(/<[^>]+>/g, '').replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
  const pages = ldPages().filter(p => p.route.startsWith('/solutions/'));
  assert.equal(pages.length, 7);
  for (const { route, html, blocks } of pages) {
    const faqs = nodes(blocks).filter(n => n['@type'] === 'FAQPage');
    assert.equal(faqs.length, 1, route);
    const shown = [...html.matchAll(/<details.*?<h3[^>]*>(.*?)<\/h3>.*?<\/summary><div[^>]*>(.*?)<\/div><\/details>/gs)].map(m => [text(m[1]), text(m[2])]);
    assert.ok(shown.length > 0, route);
    assert.deepEqual((faqs[0].mainEntity as any[]).map(q => [q.name, q.acceptedAnswer.text]), shown, route);
  }
});
