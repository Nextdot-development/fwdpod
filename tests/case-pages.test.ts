/**
 * Case study pages (src/content/case-page-sources.ts). That a production
 * build has none of them is checked in build.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASE_PAGE_SOURCES, resolveCasePages, type CasePageSource } from '../src/content/case-page-sources';
import { clientLabel, emptyCase, publicCase, type CaseRecord } from '../src/content/cases';
import { emptyDev } from '../src/content/devs';
import type { TestimonialRecord } from '../src/content/testimonials';
import { withDevRender } from './dev-render';

const source: CasePageSource = {
  caseId: 'CASE-01',
  byline: { author: { name: 'Sample' }, published: '2026-12-01', updated: '2026-12-02' },
  metaDescription: 'Sample description',
};
const record = emptyCase('CASE-01', {
  title: 'Sample title', slug: 'sample-title', summary: 'Sample summary', client: 'Acme Clinics', industry: 'Healthcare',
  size: '50 people', pod: 'Voice AI', podLead: 'DEV-01', stack: ['A', 'B'], weeksToFirstLiveRelease: 1, weeksToFullProduction: 9,
  primaryResult: 'Sample result', dateDelivered: '2026-11-01', problem: 'P', whatWeBuilt: 'W', whatMadeItHard: 'H',
  testimonial: 'TESTIMONIAL-01', published: true,
});
const dev = emptyDev('DEV-01', { fullName: 'Sample Lead' });
const quote: TestimonialRecord = {
  id: 'TESTIMONIAL-01', quote: 'Q', name: 'N', title: 'T', company: 'A clinic group', linkedin: null,
  date: '2026-11-01', relatedCase: 'CASE-01', approved: true, published: true,
};
const build = (c: Partial<CaseRecord> = {}, devs = [dev], testimonials = [quote], s = source) =>
  resolveCasePages(false, [s], { cases: [{ ...record, ...c }], devs, testimonials })[0];
const fact = (page: ReturnType<typeof build>, name: string) => page.keyFacts.find(k => k.fact === name)?.value;

test('CASE-01 to CASE-03 are connected and unpublished, so the site receives no case page', () => {
  assert.deepEqual(CASE_PAGE_SOURCES.map(s => s.caseId), ['CASE-01', 'CASE-02', 'CASE-03']);
  assert.deepEqual(resolveCasePages(false), []);
  assert.equal(build({ published: false }), undefined);
});

test('without permission the client is written by industry, and the name is nowhere in the data', () => {
  const page = build();
  assert.equal(page.path, '/case-studies/sample-title');
  assert.equal(page.sections[0].heading, 'What problem did a healthcare company need solved?');
  assert.equal(fact(page, 'Client'), 'A healthcare company');
  assert.equal(fact(page, 'Named with permission'), 'No');
  assert.ok(!JSON.stringify(page).includes('Acme'));
  assert.equal(publicCase(record).client, 'a healthcare company');
  assert.equal(clientLabel({ ...record, industry: 'SaaS' }), 'a SaaS company');
  assert.equal(clientLabel({ ...record, industry: 'Insurance' }), 'an insurance company');
});

test('with permission the client is named', () => {
  const page = build({ namedWithPermission: true });
  assert.equal(page.sections[0].heading, 'What problem did Acme Clinics need solved?');
  assert.equal(fact(page, 'Client'), 'Acme Clinics');
  assert.equal(fact(page, 'Named with permission'), 'Yes');
});

test('the build fails if the text or the testimonial gives an unnamed client away', () => {
  assert.throws(() => build({ problem: 'Acme Clinics missed calls.' }), /namedWithPermission is false/);
  assert.throws(() => build({}, [dev], [{ ...quote, company: 'Acme Clinics' }]), /namedWithPermission is false/);
});

test('the build fails on a gap, in the record or the byline, and on a bad slug', () => {
  assert.throws(() => build({ summary: '[[summary]]' }), /still has \[\[/);
  assert.throws(() => build({ slug: '[[slug]]' }), /still has \[\[/);
  assert.throws(() => build({}, [dev], [quote], { ...source, byline: CASE_PAGE_SOURCES[0].byline }), /still has \[\[/);
  assert.throws(() => build({ slug: 'Not A Slug' }), /slug/);
});

test('a published case needs its own meta description of 160 characters at most', () => {
  const withMeta = (metaDescription: string) => build({}, [dev], [quote], { ...source, metaDescription });
  assert.equal(withMeta('x'.repeat(160)).metaDescription.length, 160);
  assert.throws(() => withMeta('x'.repeat(161)), /161 characters/);
  for (const missing of ['', ' ', '[[meta description]]']) assert.throws(() => withMeta(missing), /no metaDescription/);
});

test('the pod lead is named only once published with consent; a quote shows only when approved and published', () => {
  assert.equal(fact(build(), 'Pod and lead'), 'Voice AI');
  assert.equal(fact(build({}, [{ ...dev, published: true, consentOnFile: true }]), 'Pod and lead'), 'Voice AI, led by Sample Lead');
  assert.equal(build().testimonial?.id, 'TESTIMONIAL-01');
  assert.equal(build({}, [dev], [{ ...quote, approved: false }]).testimonial, null);
});

test('dev server with the switch: the three case pages in the set order', async () => {
  await withDevRender('1', render => {
    for (const [slug, client] of [['case-01', 'a healthcare company'], ['case-02', 'a brokerage company'], ['case-03', 'a logistics company']]) {
      const html = render(`/case-studies/${slug}`);
      assert.match(html, /<nav aria-label="Breadcrumb"[^>]*><a [^>]*href="\/case-studies"[^>]*>Case studies<\/a><span[^>]*> \/ <\/span><span[^>]*aria-current="page">\[\[title\]\]<\/span><\/nav><h1/);
      const order = ['<h1', 'data-component="answer-block"', 'data-component="byline"', 'data-component="key-facts"',
        `What problem did ${client} need solved?`, 'What did fwdpod build?', 'What made it hard?', 'Review note', 'aria-label="Next step"'];
      const at = order.map(marker => html.indexOf(marker));
      at.forEach((pos, i) => assert.ok(pos > (at[i - 1] ?? -1), `${slug}: ${order[i]} is missing or out of order`));
      assert.equal(html.match(/<h1[ >]/g)?.length, 1);
      const facts = html.slice(at[3], at[4]);
      assert.deepEqual([...facts.matchAll(/<th scope="row"[^>]*>(.*?)<\/th>/g)].map(m => m[1]), [
        'Client', 'Named with permission', 'Industry and size', 'Pod and lead', 'Stack',
        'First live release', 'Full production', 'Primary result', 'Date delivered']);
    }
  });
});

test('dev server without the switch: case pages are not found', async () => {
  await withDevRender(undefined, render => assert.throws(() => render('/case-studies/case-01'), /not found/));
});
