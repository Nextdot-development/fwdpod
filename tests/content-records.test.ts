import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CASES, emptyCase } from '../src/content/cases';
import { DEFAULT_BASED_AT, DEVS, emptyDev } from '../src/content/devs';
import { TESTIMONIALS, type TestimonialRecord } from '../src/content/testimonials';
import { assertRecordsPublishable, findRecordProblems } from '../src/content/record-checks';

// A DEV record with every field filled in, ready to publish apart from the flags under test
const readyDev = emptyDev('DEV-01', {
  fullName: 'Test Engineer',
  role: 'ML engineer',
  photo: '/team/test.jpg',
  slug: 'test-engineer',
  summary: 'Builds retrieval systems.',
  yearsInSoftware: 8,
  yearsInAi: 4,
  coreSkills: ['Retrieval'],
  modelsAndPlatforms: ['Claude'],
  overlapHours: '4 hours with US Eastern',
  availableFor: ['Full-time pod'],
  linkedin: 'https://www.linkedin.com/in/test',
  updated: '2026-12-01',
  consentOnFile: true,
  published: true,
});

test('the build fails on a published DEV record with an unusable slug, or two records with one slug', () => {
  const check = (...devs: typeof DEVS) => () => assertRecordsPublishable({ cases: [], testimonials: [], devs });
  for (const slug of ['Test-Engineer', 'test engineer', 'test_engineer', '-test', 'test--engineer', 'team/test', '']) {
    assert.throws(check({ ...readyDev, slug }), /lowercase words joined by hyphens/, slug);
  }
  assert.throws(check(readyDev, { ...readyDev, id: 'DEV-02' }), /DEV-01 and DEV-02 share the slug "test-engineer"/);
  assert.throws(check(readyDev, emptyDev('DEV-02', { slug: 'test-engineer' })), /share the slug/);
  assert.doesNotThrow(check(readyDev, { ...readyDev, id: 'DEV-02', slug: 'ann-2' }, emptyDev('DEV-03'), emptyDev('DEV-04')));
});

test('the build fails if a DEV record is published while consent is not on file', () => {
  const records = { cases: [], testimonials: [], devs: [{ ...readyDev, consentOnFile: false }] };
  assert.throws(() => assertRecordsPublishable(records), /DEV-01 is published but consentOnFile is false/);
  // The same record with consent on file passes
  assert.doesNotThrow(() => assertRecordsPublishable({ ...records, devs: [readyDev] }));
  // Unpublished without consent is fine: it is simply not shown
  assert.doesNotThrow(() => assertRecordsPublishable({ ...records, devs: [{ ...readyDev, consentOnFile: false, published: false }] }));
});

test('the build fails if any published record still contains "[["', () => {
  const testimonial: TestimonialRecord = {
    id: 'TESTIMONIAL-01', quote: 'They shipped in [[n]] weeks.', name: 'Ann', title: 'CTO', company: 'Acme',
    linkedin: null, date: '2026-12-01', relatedCase: null, approved: true, published: true,
  };
  const cases = [emptyCase('CASE-01', { published: true })];
  const devs = [{ ...readyDev, certifications: [{ label: 'AWS ML', url: '[[link]]' }] }];

  assert.throws(() => assertRecordsPublishable({ cases: [], testimonials: [testimonial], devs: [] }), /TESTIMONIAL-01 is published but still has \[\[\.\.\.\]\] in: quote/);
  assert.throws(() => assertRecordsPublishable({ cases, testimonials: [], devs: [] }), /CASE-01 is published but still has \[\[\.\.\.\]\] in: title, slug/);
  assert.throws(() => assertRecordsPublishable({ cases: [], testimonials: [], devs }), /DEV-01 is published but still has \[\[\.\.\.\]\] in: certifications\[0\]\.url/);
  // Unpublished records may hold [[...]] freely
  assert.doesNotThrow(() => assertRecordsPublishable({ cases: [emptyCase('CASE-01')], testimonials: [{ ...testimonial, published: false }], devs: [] }));
  // And the build runs the check before writing any page
  const prerender = fs.readFileSync(path.join(import.meta.dirname, '..', 'scripts', 'prerender.mjs'), 'utf8');
  assert.match(prerender, /\nassertRecordsPublishable\(\);/);
});

test('the real records pass, and every one starts unpublished', () => {
  assert.deepEqual(findRecordProblems({ cases: CASES, testimonials: TESTIMONIALS, devs: DEVS }), []);
  assert.deepEqual(CASES.map(c => c.id), ['CASE-01', 'CASE-02', 'CASE-03', 'CASE-04', 'CASE-05', 'CASE-06']);
  assert.deepEqual(DEVS.map(d => d.id), ['DEV-00', 'DEV-01', 'DEV-02', 'DEV-03', 'DEV-04']);
  for (const record of [...CASES, ...TESTIMONIALS, ...DEVS]) assert.equal(record.published, false, record.id);
  assert.deepEqual(
    CASES.slice(0, 3).map(c => [c.pod, c.industry]),
    [['Voice AI', 'Healthcare'], ['Compliance AI', 'Brokerage'], ['Agent Development', 'Logistics']]
  );
  assert.equal(DEVS[0].consentOnFile, false);
});

test('new records default to unpublished, and DEV basedAt to the Jamshedpur center', () => {
  assert.equal(emptyCase('CASE-09').published, false);
  assert.equal(emptyDev('DEV-09').published, false);
  assert.equal(emptyDev('DEV-09').basedAt, 'AI Capability Center, Jamshedpur');
  assert.equal(DEFAULT_BASED_AT, 'AI Capability Center, Jamshedpur');
});
