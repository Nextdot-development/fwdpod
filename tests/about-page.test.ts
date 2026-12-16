/**
 * The new /about (src/content/about-page-source.ts). That a production build
 * keeps the current page is checked in build.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABOUT_PAGE_SOURCE, resolveAboutPage } from '../src/content/about-page-source';
import { DEVS } from '../src/content/devs';
import { HOME_GATED_SECTIONS } from '../src/content/home-gated-sections';
import { withDevRender } from './dev-render';

const source = ABOUT_PAGE_SOURCE;
const fill = <T>(value: T): T => JSON.parse(JSON.stringify(value).replace(/\[\[[^\]]*\]\]/g, 'sample'));
/** Published and filled, with one partner and one key fact still missing. */
const filled: typeof source = { ...fill(source), published: true };
filled.partners.items = [{ label: 'Sample partner', href: 'https://example.com' }, source.partners.items[1]];
filled.center.keyFacts[0] = source.center.keyFacts[0];
/** Founder and DEV-01 published; DEV-02 published without consent. */
const devs = fill(DEVS).map(dev => ({
  ...dev,
  published: ['DEV-00', 'DEV-01', 'DEV-02'].includes(dev.id),
  consentOnFile: ['DEV-00', 'DEV-01'].includes(dev.id),
}));

test('the new /about is unpublished, so the site receives nothing', () => {
  assert.equal(source.published, false);
  assert.equal(resolveAboutPage(false), null);
});

test('published: only consented leads, complete key facts and complete partners are passed on', () => {
  const page = resolveAboutPage(false, filled, devs)!;
  assert.equal(page.founder.record.id, 'DEV-00');
  assert.deepEqual(page.leads.records.map(d => d.id), ['DEV-01']);
  assert.equal(page.center.keyFacts.length, 6);
  assert.deepEqual(page.partners.items.map(p => p.label), ['Sample partner']);
  assert.ok(!JSON.stringify(page).includes('[['));
});

test('publishing fails on a gap, a missing person, too few key facts or a partner without a link', () => {
  const unpublish = (...ids: string[]) => devs.map(d => (ids.includes(d.id) ? { ...d, consentOnFile: false } : d));
  assert.throws(() => resolveAboutPage(false, { ...filled, story: source.story }, devs), /still has \[\[/);
  assert.throws(() => resolveAboutPage(false, { ...filled, updated: source.updated }, devs), /still has \[\[/);
  assert.throws(() => resolveAboutPage(false, filled, unpublish('DEV-00')), /founder/);
  assert.throws(() => resolveAboutPage(false, filled, unpublish('DEV-01')), /no pod lead/);
  assert.throws(() => resolveAboutPage(false, { ...filled, center: source.center }, devs), /fewer than 5/);
  assert.throws(() => resolveAboutPage(false, { ...filled, partners: { ...filled.partners, items: [{ label: 'X', href: null }] } }, devs), /no link/);
});

test('dev server with the switch: /about shows all of the new copy in order, with the team section', async () => {
  await withDevRender('1', render => {
    const html = render('/about');
    const anchor = HOME_GATED_SECTIONS.people.link.href.split('#')[1];
    assert.equal(html.split(`<section id="${anchor}"`).length, 2, 'one section for the home page link');
    assert.equal((html.match(/data-component="team-card"/g) ?? []).length, 5);
    const text = html.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, '');
    let from = 0;
    for (const copy of [source.h1, source.answer, source.founder.heading, 'Ayush [[surname]]', '[[summary]]',
      source.leads.heading, source.story.heading, source.story.text, source.center.heading, source.center.answer,
      ...source.center.keyFacts.map(r => r.fact + r.value), source.partners.heading, source.partners.items.map(p => p.label).join('·')]) {
      const at = text.indexOf(copy, from);
      assert.ok(at >= from, `missing or out of order: ${copy}`);
      from = at + copy.length;
    }
  });
});

test('dev server without the switch: /about is the current page', async () => {
  await withDevRender(undefined, render => {
    const html = render('/about');
    assert.ok(html.includes('A team that works only on AI.'));
    assert.ok(!html.includes('[['));
  });
});
