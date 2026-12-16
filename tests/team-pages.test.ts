/**
 * Engineer pages (src/content/team-page-sources.ts). That a production build
 * has none of them is checked in build.test.ts; slugs in content-records.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import TeamPageView from '../src/components/TeamPageView';
import TeamCard from '../src/components/seo/TeamCard';
import { emptyCase } from '../src/content/cases';
import { emptyDev, type DevRecord } from '../src/content/devs';
import { cutAtWord, resolveTeamPages } from '../src/content/team-page-sources';
import { withDevRender } from './dev-render';

const dev = emptyDev('DEV-01', {
  fullName: 'Sample Person', role: 'Sample role', photo: '/p.jpg', slug: 'sample-person', summary: 'Sample summary.',
  yearsInSoftware: 8, yearsInAi: 4, coreSkills: ['S1', 'S2'], modelsAndPlatforms: ['M1', 'M2'], overlapHours: '4 hours',
  availableFor: ['A1', 'A2'], linkedin: 'https://linkedin.example/in/x', github: 'https://github.example/x',
  certifications: [{ label: 'Cert one', url: 'https://cert.example/1' }],
  publicWork: [{ label: 'Talk one', url: 'https://talk.example/1' }],
  systemsShipped: ['CASE-01', 'CASE-02'], updated: '2026-12-01', consentOnFile: true, published: true,
});
const cases = [
  emptyCase('CASE-01', { title: 'Live case', client: 'Acme', industry: 'Healthcare', primaryResult: 'R', weeksToFirstLiveRelease: 3, published: true }),
  emptyCase('CASE-02', { title: 'Hidden case' }),
];
const build = (known: Partial<DevRecord> = {}) => resolveTeamPages(false, { devs: [{ ...dev, ...known }], cases })[0];
const html = (element: React.ReactElement) => renderToStaticMarkup(React.createElement(MemoryRouter, null, element));
const view = (known: Partial<DevRecord> = {}) => html(React.createElement(TeamPageView, { page: build(known) }));

test('a page needs both published and consent on file; the real records have none', () => {
  assert.deepEqual(resolveTeamPages(false), []);
  assert.equal(build({ published: false }), undefined);
  assert.equal(build({ consentOnFile: false }), undefined);
  assert.equal(build().path, '/team/sample-person');
});

test('title is name and role; the description is cut at a word, 160 characters at most', () => {
  assert.equal(build().meta.title, 'Sample Person, Sample role | fwdpod');
  assert.equal(build().meta.description, 'Sample summary.');
  assert.equal(build({ summary: 'abcd '.repeat(50) }).meta.description, 'abcd '.repeat(32).trim());
  assert.equal(cutAtWord('one two three', 7), 'one two');
  assert.equal(cutAtWord('one two three', 6), 'one');
  assert.equal(cutAtWord('abcdefgh', 4), 'abcd');
});

test('a full page: everything in order, only published cases, the client unnamed', () => {
  const out = view();
  let from = 0;
  for (const part of ['href="/about#team"', 'aria-current="page">Sample Person', '<img src="/p.jpg" alt="Sample Person"', '<h1', 'Sample role · Based at AI Capability Center, Jamshedpur', 'Sample summary.',
    'Years in software', '>8<', 'Years in AI', '>4<', 'Based at', 'Overlap hours', '4 hours', 'Available for', 'A1, A2', 'Core skills', 'S1, S2', 'Models and platforms', 'M1, M2',
    '>Certifications<', '<a href="https://cert.example/1" target="_blank" rel="noopener noreferrer"', 'Cert one',
    '>Systems shipped<', 'Live case', '>Public work<', 'https://talk.example/1', 'Talk one', '>Links<', 'https://linkedin.example/in/x', 'https://github.example/x', 'data-component="cta"']) {
    const at = out.indexOf(part, from);
    assert.ok(at >= from, `missing or out of order: ${part}`);
    from = at + part.length;
  }
  assert.ok(!out.includes('Hidden case') && !out.includes('[['));
  assert.ok(!JSON.stringify(build()).includes('Acme'));
});

test('empty sections and a missing GitHub are hidden', () => {
  const out = view({ certifications: [], publicWork: [], systemsShipped: ['CASE-02'], github: null });
  for (const text of ['Certifications', 'Systems shipped', 'Public work', 'GitHub', 'Review note']) assert.ok(!out.includes(text), text);
  assert.ok(out.includes('LinkedIn'));
  assert.ok(!view({ photo: '[[photo]]' }).includes('<img'), 'no photo while it is missing');
});

test('the team card links to the address of the page', () => {
  assert.ok(html(React.createElement(TeamCard, { record: dev })).includes(`href="${build().path}"`));
});

test('dev server with the switch: /team/dev-00 to dev-04 render, and the /about cards link to them', async () => {
  await withDevRender('1', render => {
    const about = render('/about');
    for (const n of [0, 1, 2, 3, 4]) {
      assert.match(render(`/team/dev-0${n}`), n ? /\[\[full name\]\]<\/h1>/ : /Ayush \[\[surname\]\]<\/h1>/);
      assert.ok(about.includes(`href="/team/dev-0${n}"`));
    }
  });
});

test('dev server without the switch: /team/dev-00 is not found', async () => {
  await withDevRender(undefined, render => assert.throws(() => render('/team/dev-00'), /not found/));
});
