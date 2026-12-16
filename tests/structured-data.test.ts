/**
 * The shared JSON-LD (src/utils/structuredData.ts). What each built page
 * outputs is checked in build.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ORGANIZATION } from '../src/content/site-settings';
import { breadcrumbJsonLd, organizationJsonLd, type Trail } from '../src/utils/structuredData';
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
