/**
 * The new pod pages (src/content/pod-page-sources.ts). That a production
 * build shows none of them is checked in build.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyCase } from '../src/content/cases';
import { emptyDev } from '../src/content/devs';
import { POD_PAGE_SOURCES, resolvePodPages, type PodPageSource } from '../src/content/pod-page-sources';
import { withDevRender } from './dev-render';

const voice = POD_PAGE_SOURCES.find(p => p.path === '/solutions/voice-ai')!;
/** The Voice AI source with every gap filled, as it would be when published. */
const filled: PodPageSource = {
  ...JSON.parse(JSON.stringify(voice).replace(/\[\[[^\]]*\]\]/g, 'sample')),
  byline: { author: { name: 'Sample' }, published: '2026-12-01', updated: '2026-12-02' },
  published: true,
};

test('six pod pages, all unpublished, so the site receives none', () => {
  assert.deepEqual(POD_PAGE_SOURCES.map(p => p.path), [
    '/solutions/ai-agents', '/solutions/rag', '/solutions/voice-ai',
    '/solutions/ai-compliance', '/solutions/llmops', '/solutions/custom',
  ]);
  assert.ok(POD_PAGE_SOURCES.every(p => !p.published));
  assert.deepEqual(resolvePodPages(false), []);
});

test('publishing a pod page that still has a gap fails the build', () => {
  for (const page of POD_PAGE_SOURCES) {
    assert.throws(() => resolvePodPages(false, [{ ...page, published: true }]), /still has \[\[/, page.path);
  }
});

test('a published page shows only published cards, and no unpublished record', () => {
  const source = { ...filled, podLead: 'DEV-01' as const };
  const [hidden] = resolvePodPages(false, [source]);
  assert.equal(hidden.caseStudy, null);
  assert.equal(hidden.lead, null);
  assert.ok(!JSON.stringify(hidden).includes('[['));
  const [shown] = resolvePodPages(false, [source], {
    cases: [emptyCase('CASE-01', { published: true })],
    devs: [emptyDev('DEV-01', { published: true, consentOnFile: true })],
  });
  assert.equal(shown.caseStudy?.id, 'CASE-01');
  assert.equal(shown.lead?.id, 'DEV-01');
});

test('dev server with the switch: Voice AI in the set order with its exact copy; every pod page renders', async () => {
  await withDevRender('1', render => {
    const html = render('/solutions/voice-ai');
    const order = ['aria-label="Breadcrumb"', '<h1', 'data-component="answer-block"', 'data-component="byline"', 'data-component="key-facts"',
      'id="start-here-heading"', 'id="builds-heading"', 'id="team-heading"', 'id="measured-heading"',
      'data-component="case-study-card"', 'team card (pod lead)', 'FAQ block', 'aria-label="Next step"'];
    const at = order.map(marker => html.indexOf(marker));
    at.forEach((pos, i) => assert.ok(pos > (at[i - 1] ?? -1), `${order[i]} is missing or out of order`));
    const trail = (page: string) => page.slice(page.indexOf('<nav aria-label="Breadcrumb"'), page.indexOf('</nav>', page.indexOf('<nav aria-label="Breadcrumb"')));
    assert.deepEqual([...trail(html).matchAll(/href="([^"]+)"/g)].map(m => m[1]), ['/our-solutions', '/solutions/ai-agents']);
    assert.equal(trail(html).replace(/<[^>]+>/g, ''), 'Solutions / Agents and applications / Voice AI');
    const text = html.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, '');
    for (const copy of [voice.h1, voice.answer, ...voice.keyFacts.map(k => k.fact + k.value), ...voice.sections.flatMap(s => [s.heading, s.answer ?? '', ...(s.bullets ?? [])])]) {
      assert.ok(text.includes(copy), `missing: ${copy}`);
    }
    for (const { path } of POD_PAGE_SOURCES) {
      const page = render(path);
      assert.equal(page.match(/<h1[ >]/g)?.length, 1, path);
      assert.ok(page.includes('id="pod-heading"'), path);
    }
  });
});

test('dev server without the switch: the current page stays, and /solutions/custom is not found', async () => {
  await withDevRender(undefined, render => {
    assert.ok(render('/solutions/voice-ai').includes('id="solution-heading"'));
    assert.throws(() => render('/solutions/custom'), /not found/);
  });
});
