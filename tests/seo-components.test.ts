import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import AnswerBlock from '../src/components/seo/AnswerBlock';
import Byline from '../src/components/seo/Byline';
import KeyFactsTable from '../src/components/seo/KeyFactsTable';
import QuestionSection from '../src/components/seo/QuestionSection';
import FaqBlock from '../src/components/seo/FaqBlock';
import ProofBar from '../src/components/seo/ProofBar';
import CaseStudyCard from '../src/components/seo/CaseStudyCard';
import Testimonial from '../src/components/seo/Testimonial';
import TeamCard from '../src/components/seo/TeamCard';
import CallToAction from '../src/components/seo/CallToAction';
import SourcesList from '../src/components/seo/SourcesList';
import { formatLongDate } from '../src/components/seo/rules';
import { CTA_SETTINGS } from '../src/content/cta-settings';
import { emptyCase } from '../src/content/cases';
import { emptyDev } from '../src/content/devs';
import type { TestimonialRecord } from '../src/content/testimonials';
import { STAGING_PAGES_ENABLED } from '../src/config/staging';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const html = (component: ComponentType<any>, props: Record<string, unknown>, path = '/') =>
  renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [path] }, createElement(component, props)));

const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ') + '.';
const facts = (n: number) => Array.from({ length: n }, (_, i) => ({ fact: `Fact ${i}`, value: `Value ${i}` }));
const faqs = (n: number) => Array.from({ length: n }, (_, i) => ({ question: `Question ${i}?`, answer: `Answer ${i}.` }));

test('answer block: one plain paragraph of 40-60 words; other lengths fail the build', () => {
  const out = html(AnswerBlock, { text: words(45) });
  assert.match(out, /^<p [^>]*data-component="answer-block"[^>]*>word0 .* word44\.<\/p>$/);
  assert.doesNotMatch(out, /<a |<h\d/);
  assert.throws(() => html(AnswerBlock, { text: words(39) }), /40-60 words, has 39/);
  assert.throws(() => html(AnswerBlock, { text: words(61) }), /40-60 words, has 61/);
});

test('any [[...]] missing fact hides the component instead of publishing it', () => {
  assert.equal(html(AnswerBlock, { text: `${words(44)} [[client count]]` }), '');
  assert.equal(html(Byline, { author: { name: '[[author]]', href: '/about' }, published: '2026-12-01' }), '');
  // A row with a missing fact is dropped; under 5 complete rows hides the table
  const rows = [...facts(4), { fact: 'Team size', value: '[[confirm]]' }];
  assert.equal(html(KeyFactsTable, { rows }), '');
  assert.doesNotMatch(html(KeyFactsTable, { rows: [...facts(5), { fact: 'X', value: '[[confirm]]' }] }), /confirm/);
});

test('byline: author link, optional reviewer, dates as text inside <time>', () => {
  const out = html(Byline, {
    author: { name: 'Ann Author', href: '/team/ann' },
    reviewer: { name: 'Rev Viewer', href: '/team/rev' },
    published: '2026-11-24',
    updated: '2026-12-13',
  });
  assert.match(out, /By <a [^>]*href="\/team\/ann"[^>]*>Ann Author<\/a>/);
  assert.match(out, /Reviewed by <a [^>]*href="\/team\/rev"[^>]*>Rev Viewer<\/a>/);
  assert.match(out, /Published <time datetime="2026-11-24">24 November 2026<\/time>/i);
  assert.match(out, /Last updated <time datetime="2026-12-13">13 December 2026<\/time>/i);
  assert.equal(formatLongDate('2026-01-05'), '5 January 2026');
});

test('byline: author without a link is plain text; "Last updated" always shows', () => {
  // Updated equals published: both dates still shown
  const same = html(Byline, { author: { name: 'Ann Author' }, published: '2026-12-13', updated: '2026-12-13' });
  assert.match(same, /By <span[^>]*>Ann Author<\/span>/);
  assert.doesNotMatch(same, /<a |Reviewed by/);
  assert.match(same, /Published <time datetime="2026-12-13">13 December 2026<\/time>/i);
  assert.match(same, /Last updated <time datetime="2026-12-13">13 December 2026<\/time>/i);
  // No updated date given: the published date stands in
  const noUpdated = html(Byline, { author: { name: 'Ann Author' }, published: '2026-11-24' });
  assert.match(noUpdated, /Last updated <time datetime="2026-11-24">24 November 2026<\/time>/i);
});

test('key facts: a real table with <th>, 5-8 rows, in a sideways-scrolling box', () => {
  const out = html(KeyFactsTable, { rows: facts(6) });
  assert.match(out, /class="overflow-x-auto[^"]*"/);
  assert.match(out, /<table[^>]*>/);
  assert.match(out, /<th scope="col"[^>]*>Fact<\/th><th scope="col"[^>]*>Value<\/th>/);
  assert.equal(out.match(/<th scope="row"/g)?.length, 6);
  assert.throws(() => html(KeyFactsTable, { rows: facts(4) }), /5-8 rows, has 4/);
  assert.throws(() => html(KeyFactsTable, { rows: facts(9) }), /5-8 rows, has 9/);
});

test('question section: H2 question, 2-3 sentence answer right under it, then the body', () => {
  const out = html(QuestionSection, {
    id: 'q',
    question: 'Why does it matter?',
    answer: 'First sentence. Second sentence.',
    children: createElement('p', null, 'Body text.'),
  });
  assert.match(out, /<h2 id="q-heading"[^>]*>Why does it matter\?<\/h2><p[^>]*>First sentence\. Second sentence\.<\/p>.*Body text\./);
  assert.throws(() => html(QuestionSection, { id: 'q', question: 'Not a question', answer: 'A. B.' }), /must be a question/);
  assert.throws(() => html(QuestionSection, { id: 'q', question: 'Q?', answer: 'Only one.' }), /2-3 sentences, has 1/);
});

test('FAQ block: 4-6 visible pairs and FAQPage JSON-LD built from the same fields', () => {
  const items = faqs(4);
  const out = html(FaqBlock, { items });
  for (const item of items) {
    assert.match(out, new RegExp(`<h3[^>]*>${item.question.replace('?', '\\?')}</h3><p[^>]*>${item.answer}</p>`));
  }
  assert.doesNotMatch(out, /<details/);
  const json = JSON.parse(out.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1]);
  assert.equal(json['@type'], 'FAQPage');
  assert.deepEqual(
    json.mainEntity.map((q: { name: string; acceptedAnswer: { text: string } }) => [q.name, q.acceptedAnswer.text]),
    items.map(item => [item.question, item.answer])
  );
  assert.throws(() => html(FaqBlock, { items: faqs(3) }), /4-6 questions, has 3/);
  assert.throws(() => html(FaqBlock, { items: faqs(7) }), /4-6 questions, has 7/);
  // A pair with a missing fact leaves both the page and the schema
  const partial = html(FaqBlock, { items: [...faqs(4), { question: 'Price?', answer: '[[price]]' }] });
  assert.doesNotMatch(partial, /Price\?|\[\[price/);
  // '<' in an answer cannot close the script tag
  assert.doesNotMatch(html(FaqBlock, { items: [...faqs(3), { question: 'Q?', answer: '</script><b>x' }] }).split('application/ld+json')[1], /<\/script><b>/);
});

test('proof bar: hidden until at least 3 items are filled; at most 6', () => {
  const item = (n: number) => ({ logo: '/favicon.svg', label: `Item ${n}`, href: '/about' });
  assert.equal(html(ProofBar, { items: [item(1), item(2)] }), '');
  assert.equal(html(ProofBar, { items: [item(1), item(2), { ...item(3), logo: '' }] }), '');
  const out = html(ProofBar, { items: [item(1), item(2), item(3)] });
  assert.equal(out.match(/<li>/g)?.length, 3);
  assert.match(out, /<img src="\/favicon.svg" alt="Item 1"/);
  assert.match(out, /<span[^>]*>Item 1<\/span>/);
  assert.throws(() => html(ProofBar, { items: [1, 2, 3, 4, 5, 6, 7].map(item) }), /up to 6 items, has 7/);
});

test('case study card reads a CASE record; unpublished records are hidden', () => {
  const record = emptyCase('CASE-T', {
    title: 'Claims triage', industry: 'Insurance', weeksToFirstLiveRelease: 6, primaryResult: 'Faster triage.', published: true,
  });
  const out = html(CaseStudyCard, { record });
  for (const text of ['Claims triage', 'Insurance', '6 weeks', 'Faster triage.']) assert.ok(out.includes(text), text);
  assert.equal(html(CaseStudyCard, { record: { ...record, published: false } }), '');
  assert.equal(html(CaseStudyCard, { record: { ...record, weeksToFirstLiveRelease: null } }), '');
});

test('testimonial is shown only when the record is approved and published', () => {
  const record: TestimonialRecord = {
    id: 'TESTIMONIAL-T', quote: 'Great work.', name: 'Ann', title: 'CTO', company: 'Acme',
    linkedin: null, date: '2026-12-01', relatedCase: null, approved: true, published: true,
  };
  assert.match(html(Testimonial, { record }), /Great work\..*Ann.*CTO, Acme/);
  assert.equal(html(Testimonial, { record: { ...record, approved: false } }), '');
  assert.equal(html(Testimonial, { record: { ...record, published: false } }), '');
});

test('team card reads a DEV record and links to /team/<slug>', () => {
  const record = emptyDev('DEV-T', {
    fullName: 'Ann Lee', role: 'ML engineer', photo: '/p.jpg', slug: 'ann-lee',
    linkedin: 'https://www.linkedin.com/in/x', consentOnFile: true, published: true,
  });
  const out = html(TeamCard, { record });
  assert.match(out, /<img src="\/p.jpg" alt="Ann Lee"/);
  assert.match(out, /<a [^>]*href="\/team\/ann-lee"[^>]*>Ann Lee<\/a>/);
  assert.match(out, /ML engineer/);
  assert.match(out, /href="https:\/\/www.linkedin.com\/in\/x"/);
  assert.equal(html(TeamCard, { record: { ...record, published: false } }), '');
  assert.equal(html(TeamCard, { record: { ...record, consentOnFile: false } }), '');
});

test('call to action: button and link go to the targets in cta-settings', () => {
  const out = html(CallToAction, { source: 'test' });
  assert.match(out, new RegExp(`<a [^>]*href="${CTA_SETTINGS.bookCallHref}"[^>]*>Book a 30-minute call</a>`));
  assert.match(out, new RegExp(`<a [^>]*href="${CTA_SETTINGS.pricingHref}"[^>]*>See pricing</a>`));
  assert.equal(CTA_SETTINGS.bookCallHref, '/configure');
  assert.equal(CTA_SETTINGS.pricingHref, '/how-to-engage');
});

test('sources list: each URL is a link that opens in a new tab', () => {
  const sources = [{ label: 'Spec', url: 'https://example.com/spec' }, { label: 'Guide', url: 'https://example.org/guide' }];
  const out = html(SourcesList, { sources }, '/staging/components');
  for (const { label, url } of sources) {
    const link = out.match(new RegExp(`<li><span[^>]*>${label}</span>: <cite[^>]*>(<a [^>]*>)${url}</a></cite></li>`));
    assert.ok(link, `${label} is not rendered as a link`);
    assert.match(link[1], new RegExp(`href="${url}"`));
    assert.match(link[1], /target="_blank"/);
    assert.match(link[1], /rel="noopener noreferrer"/);
  }
  assert.equal(html(SourcesList, { sources: [] }), '');
});

test('sources list: plain-text URLs on /insights pages, so articles keep no external links', () => {
  const sources = [{ label: 'Spec', url: 'https://example.com/spec' }];
  for (const path of ['/insights/what-is-mcp', '/insights/category/agentic-ai']) {
    const out = html(SourcesList, { sources }, path);
    assert.match(out, /<li><span[^>]*>Spec<\/span>: <cite[^>]*>https:\/\/example.com\/spec<\/cite><\/li>/, path);
    assert.doesNotMatch(out, /<a /, path);
  }
  // The same check the build runs on /insights pages (scripts/prerender.mjs) finds nothing
  const out = html(SourcesList, { sources }, '/insights/what-is-mcp');
  assert.deepEqual([...out.matchAll(/<a\s[^>]*href="(https?:\/\/[^"]+)"/g)], []);
});

test('staging pages are off outside a Vite build', () => {
  assert.equal(STAGING_PAGES_ENABLED, false);
});

test('answer block: a page can lower the minimum for one approved text, the maximum stays 60', () => {
  assert.match(html(AnswerBlock, { text: words(37), minWords: 37 }), /data-component="answer-block"/);
  assert.throws(() => html(AnswerBlock, { text: words(36), minWords: 37 }), /37-60 words, has 36/);
  assert.throws(() => html(AnswerBlock, { text: words(61), minWords: 37 }), /37-60 words, has 61/);
});

test('sources list: embedded in a section it uses an H3 and no section of its own', () => {
  const out = html(SourcesList, { sources: [{ label: 'Gartner, 2025', url: 'https://www.gartner.com/x' }], id: 's', embedded: true }, '/');
  assert.match(out, /^<div data-component="sources"[^>]*><h3 id="s-heading"[^>]*>Sources<\/h3>/);
  assert.doesNotMatch(out, /<section|<h2/);
  assert.match(out, /<a [^>]*href="https:\/\/www\.gartner\.com\/x"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/);
});

test('byline: showUpdated={false} shows the published date only', () => {
  const out = html(Byline, { author: { name: 'fwdpod' }, published: '2026-10-20', updated: '2026-10-26', showUpdated: false });
  assert.match(out, /Published <time datetime="2026-10-20">20 October 2026<\/time>/i);
  assert.doesNotMatch(out, /Last updated|2026-10-26/);
});
