/**
 * The shared JSON-LD (src/utils/structuredData.ts). What each built page
 * outputs is checked in build.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import AboutPageView from '../src/components/AboutPageView';
import CasePageView from '../src/components/CasePageView';
import PodPageView from '../src/components/PodPageView';
import TeamPageView from '../src/components/TeamPageView';
import TrustView from '../src/components/TrustView';
import { emptyDev } from '../src/content/devs';
import { ABOUT_PAGE_SOURCE, resolveAboutPage } from '../src/content/about-page-source';
import { resolveCasePages } from '../src/content/case-page-sources';
import { resolvePodPages } from '../src/content/pod-page-sources';
import { resolveTeamPages } from '../src/content/team-page-sources';
import { resolveTrustPage } from '../src/content/trust-page-source';
import { ORGANIZATION } from '../src/content/site-settings';
import { authorJsonLd, breadcrumbJsonLd, filled, organizationJsonLd, type Trail } from '../src/utils/structuredData';
import { withDevRender } from './dev-render';

const APPROVED = {
  '@type': 'Organization',
  '@id': 'https://fwdpod.com/#organization',
  name: 'fwdpod',
  url: 'https://fwdpod.com',
  logo: 'https://fwdpod.com/favicon.svg',
  description:
    'fwdpod provides forward deployed AI engineers and AI pods to enterprises and growing businesses, from its own AI Capability Center in Jamshedpur, India.',
  parentOrganization: { '@type': 'Organization', name: 'Nextdot', url: 'https://nextdot.co.in' },
};

test('Organization: the approved fields and nothing else; waiting fields are left out', () => {
  assert.deepEqual(organizationJsonLd(), APPROVED);
});

test('Organization: a filled field appears; an empty one or one with a gap never does', () => {
  const org = organizationJsonLd({
    ...ORGANIZATION,
    legalName: 'Sample Pvt Ltd',
    foundingDate: '[[year]]',
    founder: { name: 'Sample Person', url: '' },
    address: { ...ORGANIZATION.address, addressLocality: 'Jamshedpur', streetAddress: '[[street]]' },
    telephone: ' ',
    sameAs: ['https://example.com/a', '', '[[LinkedIn]]'],
  });
  assert.deepEqual(org, {
    ...APPROVED,
    legalName: 'Sample Pvt Ltd',
    founder: { '@type': 'Person', name: 'Sample Person' },
    address: { '@type': 'PostalAddress', addressLocality: 'Jamshedpur' },
    sameAs: ['https://example.com/a'],
  });
  assert.equal('founder' in organizationJsonLd({ ...ORGANIZATION, founder: { name: '[[name]]', url: 'https://example.com' } }) &&
    'name' in (organizationJsonLd({ ...ORGANIZATION, founder: { name: '[[name]]', url: 'https://example.com' } }).founder as object), false);
});

test('breadcrumb: Home first, from the trail or the URL; none on Home or while a name has a gap', () => {
  const names = (path: string, trail?: Trail) =>
    (breadcrumbJsonLd(path, trail)?.itemListElement as { position: number; name: string; item: string }[] | undefined)?.map(i => [i.position, i.name, i.item]);
  assert.deepEqual(names('/about'), [[1, 'Home', 'https://fwdpod.com/'], [2, 'About', 'https://fwdpod.com/about']]);
  assert.deepEqual(names('/a/b', { links: [{ label: 'A', href: '/x' }], name: 'B' }), [
    [1, 'Home', 'https://fwdpod.com/'], [2, 'A', 'https://fwdpod.com/x'], [3, 'B', 'https://fwdpod.com/a/b'],
  ]);
  assert.equal(breadcrumbJsonLd('/'), null);
  assert.equal(breadcrumbJsonLd('/not-a-page'), null);
  assert.equal(breadcrumbJsonLd('/x', { links: [], name: 'Ayush [[surname]]' }), null);
});

/** Parsed JSON-LD blocks of a page. */
const blocks = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]));

test('hidden templates in review: breadcrumb as shown, no gap and no email in any JSON-LD', async () => {
  await withDevRender('1', render => {
    const trail = (url: string) => blocks(render(url)).find(b => b['@type'] === 'BreadcrumbList')?.itemListElement.map((i: { name: string }) => i.name);
    assert.deepEqual(trail('/solutions/voice-ai'), ['Home', 'Solutions', 'Agents and applications', 'Voice AI']);
    assert.deepEqual(trail('/solutions/custom'), ['Home', 'Solutions', 'Custom']);
    assert.deepEqual(trail('/trust'), ['Home', 'Trust Center']);
    assert.deepEqual(trail('/about'), ['Home', 'About']);
    for (const url of ['/', '/about', '/trust', '/solutions/voice-ai', '/solutions/custom', '/case-studies/case-01', '/team/dev-00']) {
      const json = JSON.stringify(blocks(render(url)));
      assert.ok(!json.includes('[['), `${url} has a gap in its JSON-LD`);
      assert.ok(!json.includes('gmail'), url);
    }
  });
});

const ORG = { '@id': 'https://fwdpod.com/#organization' };
/** The JSON-LD blocks of a page component, without the breadcrumb. */
const ld = <P,>(View: React.ComponentType<{ page: P }>, page: P) =>
  blocks(renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(View, { page })))).filter(b => b['@type'] !== 'BreadcrumbList');

test('empty and [[...]] fields are left out of any block; an article body is kept whole', () => {
  assert.deepEqual(filled({ '@type': 'X', a: '', b: '[[b]]', c: null, d: [], e: { '@type': 'Y', f: ' ' }, g: 0, h: ['[[h]]', 'h'], articleBody: 'np.array([[1]])' }),
    { '@type': 'X', g: 0, h: ['h'], articleBody: 'np.array([[1]])' });
});

test('author: fwdpod is the Organization, anyone else a Person', () => {
  assert.deepEqual(authorJsonLd({ name: 'fwdpod' }), ORG);
  assert.deepEqual(authorJsonLd({ name: 'Fwdpod Team', href: '/about' }), ORG);
  assert.deepEqual(authorJsonLd({ name: 'Ann Lee', href: '/team/ann-lee' }), { '@type': 'Person', name: 'Ann Lee', url: 'https://fwdpod.com/team/ann-lee' });
});

test('pod page: one Service and one FAQPage, from the page fields', () => {
  const voice = resolvePodPages(true).find(p => p.path === '/solutions/voice-ai')!;
  const faqs = [1, 2, 3, 4].map(n => ({ question: `Q${n}?`, answer: `A${n}.` }));
  const answer = Array(45).fill('word').join(' ');
  const [service, faq, ...rest] = ld(PodPageView, { ...voice, answer, faqs });
  assert.deepEqual(service, {
    '@context': 'https://schema.org', '@type': 'Service', '@id': 'https://fwdpod.com/solutions/voice-ai#service', name: 'Voice AI', serviceType: 'Voice AI',
    description: voice.meta.description, url: 'https://fwdpod.com/solutions/voice-ai', provider: ORG, areaServed: 'Worldwide',
  });
  assert.deepEqual([faq['@type'], faq.mainEntity.length, rest.length], ['FAQPage', 4, 0]);
});

test('case page: an Article with the H1, answer block and byline dates', () => {
  const page = {
    ...resolveCasePages(true)[0], path: '/case-studies/sample', h1: 'Sample case', answer: Array(45).fill('word').join(' '),
    byline: { author: { name: 'Ann Lee', href: '/team/ann-lee' }, published: '2026-12-01', updated: '2026-12-02' },
  };
  const url = 'https://fwdpod.com/case-studies/sample';
  assert.deepEqual(ld(CasePageView, page), [{
    '@context': 'https://schema.org', '@type': 'Article', '@id': `${url}#article`, headline: 'Sample case', description: page.answer,
    author: { '@type': 'Person', name: 'Ann Lee', url: 'https://fwdpod.com/team/ann-lee' }, publisher: ORG,
    datePublished: '2026-12-01', dateModified: '2026-12-02', mainEntityOfPage: url, url,
  }]);
});

test('team page: a Person who works for the Organization', () => {
  const dev = emptyDev('DEV-01', {
    fullName: 'Ann Lee', role: 'ML engineer', slug: 'ann-lee', photo: '/team/ann.jpg', summary: 'S.', linkedin: 'https://linkedin.example/ann', github: 'https://github.example/ann',
  });
  const person = (known = {}) => ld(TeamPageView, resolveTeamPages(true, { devs: [{ ...dev, ...known }], cases: [] })[0]);
  const url = 'https://fwdpod.com/team/ann-lee';
  assert.deepEqual(person(), [{
    '@context': 'https://schema.org', '@type': 'Person', '@id': `${url}#person`, name: 'Ann Lee', jobTitle: 'ML engineer', image: 'https://fwdpod.com/team/ann.jpg',
    url, sameAs: ['https://linkedin.example/ann', 'https://github.example/ann'], worksFor: ORG,
  }]);
  const [partial] = person({ github: null, photo: '[[photo]]' });
  assert.deepEqual(partial.sameAs, ['https://linkedin.example/ann']);
  assert.equal('image' in partial, false);
});

test('new About is an AboutPage, the Trust Center a WebPage, both about the Organization', () => {
  const about = ld(AboutPageView, resolveAboutPage(true, ABOUT_PAGE_SOURCE)!);
  assert.deepEqual(about.map(b => [b['@type'], b.url, b.name, b.about]), [['AboutPage', 'https://fwdpod.com/about', ABOUT_PAGE_SOURCE.meta.title, ORG]]);
  const trust = resolveTrustPage(true)!;
  const [page, ...rest] = ld(TrustView, { ...trust, meta: { title: 'T', description: 'D' } });
  assert.deepEqual([page['@type'], page.url, page.name, page.description, page.about, rest.length], ['WebPage', 'https://fwdpod.com/trust', 'T', 'D', ORG, 0]);
});
