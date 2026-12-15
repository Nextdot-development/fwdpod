import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import PodTable from '../src/components/PodTable';
import { POD_TABLE_ROWS, POD_TABLE_SETTINGS } from '../src/content/pod-table';

const render = (props: Record<string, unknown> = {}) =>
  renderToStaticMarkup(createElement(MemoryRouter, null, createElement(PodTable, props)));

test('pod table: the First live release setting is off by default', () => {
  assert.equal(POD_TABLE_SETTINGS.showFirstLiveRelease, false);
});

test('pod table: with the setting off, the column is not in the HTML and nor is "[["', () => {
  const html = render();
  assert.doesNotMatch(html, /First live release/);
  assert.doesNotMatch(html, /\[\[/);
  assert.doesNotMatch(html, /Week 1 handover/);
  assert.equal((html.match(/<th scope="col"/g) ?? []).length, 5);
});

test('pod table: turning the column on while a cell holds [[...]] fails the build', () => {
  assert.throws(() => render({ showFirstLiveRelease: true }), /PodTable.*Agent Development.*missing fact/);
});

test('pod table: turning the column on once every cell is filled shows it', () => {
  const rows = POD_TABLE_ROWS.map(row => ({ ...row, firstLiveRelease: row.firstLiveRelease.replace('[[weeks]]', '4 weeks') }));
  const html = render({ rows, showFirstLiveRelease: true });
  assert.match(html, /<th scope="col"[^>]*>First live release<\/th>/);
  assert.match(html, /<td[^>]*>Week 1 handover<\/td>/);
});

test('pod table: pod names link to their pages, Custom has no link', () => {
  const html = render();
  for (const [name, href] of [
    ['Agent Development', '/solutions/ai-agents'],
    ['RAG and Knowledge', '/solutions/rag'],
    ['Voice AI', '/solutions/voice-ai'],
    ['Compliance AI', '/solutions/ai-compliance'],
    ['LLMOps', '/solutions/llmops'],
  ]) assert.match(html, new RegExp(`<th scope="row"[^>]*><a [^>]*href="${href}"[^>]*>${name}</a></th>`));
  assert.match(html, /<th scope="row"[^>]*>Custom<\/th>/);
});
