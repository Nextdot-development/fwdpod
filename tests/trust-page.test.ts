/**
 * The Trust Center (src/content/trust-page-source.ts). That a production
 * build has no /trust is checked in build.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveTrustPage, TRUST_PAGE_SOURCE } from '../src/content/trust-page-source';
import { withDevRender } from './dev-render';

const source = TRUST_PAGE_SOURCE;
/** Published, with every gap filled, two statuses and one document. */
const filled: typeof source = {
  ...JSON.parse(JSON.stringify(source).replace(/\[\[[^\]]*\]\]/g, 'sample')),
  published: true,
};
filled.certifications.rows = source.certifications.rows.map((row, i) => ({ ...row, status: ['sample', 'sample', '', ' '][i] ?? '[[ ]]' }));
filled.documents.slots[1].file = '/documents/dpa.pdf';
const exists = () => true;

test('/trust is unpublished, so the site receives nothing', () => {
  assert.equal(source.published, false);
  assert.equal(resolveTrustPage(false), null);
});

test('published: only rows with a status and documents with a file are passed on', () => {
  const page = resolveTrustPage(false, filled, exists)!;
  assert.deepEqual(page.certifications.rows.map(r => r.item), ['SOC 2 Type 1', 'ISO 27001']);
  assert.deepEqual(page.documents.slots, [{ label: 'DPA', file: '/documents/dpa.pdf' }]);
  assert.ok(!JSON.stringify(page).includes('[['));
});

test('publishing fails on a gap, with no document, or with a file that is not there', () => {
  assert.throws(() => resolveTrustPage(false, { ...filled, answer: source.answer }, exists), /still has \[\[/);
  assert.throws(() => resolveTrustPage(false, { ...filled, clientData: source.clientData }, exists), /still has \[\[/);
  assert.throws(() => resolveTrustPage(false, { ...filled, documents: { ...filled.documents, slots: source.documents.slots } }, exists), /no document/);
  assert.throws(() => resolveTrustPage(false, filled), /not in public/);
});

test('dev server with the switch: /trust shows all of its copy in order', async () => {
  await withDevRender('1', render => {
    const text = render('/trust').replace(/<!-- -->/g, '').replace(/<[^>]+>/g, '').replaceAll('&quot;', '"');
    let from = 0;
    for (const copy of [source.h1, source.answer, source.company.heading, ...source.company.lines,
      source.certifications.heading, 'ItemStatus', ...source.certifications.rows.map(r => r.item + r.status),
      source.clientData.heading, ...source.clientData.bullets,
      source.documents.heading, ...source.documents.slots.map(s => s.label), source.documents.line]) {
      const at = text.indexOf(copy, from);
      assert.ok(at >= from, `missing or out of order: ${copy}`);
      from = at + copy.length;
    }
  });
});

test('dev server without the switch: /trust is not found', async () => {
  await withDevRender(undefined, render => assert.throws(() => render('/trust'), /not found/));
});
