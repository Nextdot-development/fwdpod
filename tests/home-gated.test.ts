/**
 * The gated home page sections and the SHOW_UNPUBLISHED switch. The dev-server
 * tests render the real home page through Vite, as `npm run dev` would.
 * That a production build shows none of it is checked in build.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createServer } from 'vite';
import { canShowUnpublished } from '../src/config/unpublished';
import { emptyCase } from '../src/content/cases';
import { emptyDev } from '../src/content/devs';
import { HOME_GATED_SECTIONS, resolveHomeSections } from '../src/content/home-gated-sections';

const HIDDEN = { hero: null, people: null, results: null, start: null, faq: null };

test('SHOW_UNPUBLISHED works only as 1, only in the dev server, never on Vercel or CI', () => {
  assert.equal(canShowUnpublished('serve', { SHOW_UNPUBLISHED: '1' }), true);
  assert.equal(canShowUnpublished('build', { SHOW_UNPUBLISHED: '1' }), false);
  for (const env of [{}, { SHOW_UNPUBLISHED: 'true' }, { SHOW_UNPUBLISHED: '1', VERCEL: '1' }, { SHOW_UNPUBLISHED: '1', VERCEL_ENV: 'preview' }, { SHOW_UNPUBLISHED: '1', VERCEL_ENV: 'production' }, { SHOW_UNPUBLISHED: '1', CI: 'true' }]) {
    assert.equal(canShowUnpublished('serve', env), false, JSON.stringify(env));
  }
});

test('every gated home section is unpublished, so the site receives none of its copy', () => {
  for (const [name, section] of Object.entries(HOME_GATED_SECTIONS)) assert.equal(section.published, false, name);
  assert.deepEqual(resolveHomeSections(false), HIDDEN);
});

test('publishing a section that still has a gap fails the build', () => {
  for (const name of ['hero', 'start'] as const) {
    const source = { ...HOME_GATED_SECTIONS, [name]: { ...HOME_GATED_SECTIONS[name], published: true } };
    assert.throws(() => resolveHomeSections(false, source), /still has \[\[/, name);
  }
});

test('people and results need a published card, and show only published ones', () => {
  const { people, results } = HOME_GATED_SECTIONS;
  const source = { ...HOME_GATED_SECTIONS, people: { ...people, published: true } };
  assert.throws(() => resolveHomeSections(false, source), /no DEV record/);
  assert.throws(() => resolveHomeSections(false, { ...HOME_GATED_SECTIONS, results: { ...results, published: true } }), /no CASE record/);

  const devs = people.devIds.map(id => ({ ...emptyDev(id), published: id === 'DEV-02', consentOnFile: id === 'DEV-02' }));
  const shown = resolveHomeSections(false, source, { devs, cases: results.caseIds.map(id => emptyCase(id)) });
  assert.deepEqual(shown.people?.team.map(d => d.id), ['DEV-02']);
});

test('a published FAQ leaves out the question that still has a gap', () => {
  const faq = { ...HOME_GATED_SECTIONS.faq, published: true };
  const shown = resolveHomeSections(false, { ...HOME_GATED_SECTIONS, faq });
  assert.equal(shown.faq?.items.length, 4);
  assert.ok(!JSON.stringify(shown).includes('[['));
});

async function devHome(flag: string | undefined): Promise<string> {
  const saved = { ...process.env };
  for (const key of ['VERCEL', 'VERCEL_ENV', 'CI', 'SHOW_UNPUBLISHED']) delete process.env[key];
  if (flag) process.env.SHOW_UNPUBLISHED = flag;
  const server = await createServer({
    root: path.resolve(import.meta.dirname, '..'),
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: 'custom',
    logLevel: 'error',
  });
  try {
    const { render } = await server.ssrLoadModule('/src/entry-server.tsx');
    return render('/').appHtml.replaceAll('&#x27;', "'").replaceAll('&amp;', '&');
  } finally {
    await server.close();
    for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key];
    Object.assign(process.env, saved);
  }
}

test('dev server with the switch: every gated section shows, in order, with one H1', async () => {
  const html = await devHome('1');
  assert.equal(html.match(/<h1[ >]/g)?.length, 1);
  assert.ok(!html.includes('Senior AI engineers from India.</span>'), 'the current hero is replaced');

  const order = ['id="hero-heading"', 'id="which-pod"', 'id="people"', 'id="how-pods-work"', 'id="results"', 'id="compare"', 'id="how-to-start"', 'id="faq-heading"'];
  const at = order.map(marker => html.indexOf(marker));
  at.forEach((pos, i) => assert.ok(pos > (at[i - 1] ?? -1), `${order[i]} is missing or out of order`));

  const { hero, people, results, start, faq } = HOME_GATED_SECTIONS;
  const text = html.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, '');
  for (const copy of [hero.heading, hero.answer, hero.subline, people.heading, people.answer, people.link.label, results.heading, start.heading, ...start.steps.map(s => `${s.name}: ${s.text}`), ...faq.items.flatMap(i => [i.question, i.answer])]) {
    assert.ok(text.includes(copy), `missing: ${copy}`);
  }
  assert.ok(html.includes('href="/about#team"'));
  assert.equal(html.match(/data-component="team-card"/g)?.length, 5);
  assert.equal(html.match(/data-component="case-study-card"/g)?.length, 3);
});

test('dev server without the switch: the live home page', async () => {
  const html = await devHome(undefined);
  assert.ok(html.includes('Senior AI engineers from India.</span>'));
  assert.ok(!html.includes('[['));
});
