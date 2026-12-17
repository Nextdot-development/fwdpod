import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NAV_TARGETS, TOP_MENU_ITEMS } from '../src/content/nav-settings';
import { CTA_SETTINGS } from '../src/content/cta-settings';

// The rendered menu and footer are checked on the built home page in build.test.ts.

test('top menu items: order, labels and targets', () => {
  assert.deepEqual(TOP_MENU_ITEMS.map(i => [i.label, i.href]), [
    ['Case studies', '/case-studies'],
    ['How to engage', '/how-to-engage'],
    ['How we work', '/how-we-work'],
    ['Trust Center', '/security'],
    ['About', '/about'],
    ['Insights', '/insights'],
  ]);
  assert.equal(NAV_TARGETS.solutions, '/our-solutions');
  assert.equal(NAV_TARGETS.bookCall, '/configure');
});

test('the call-to-action component uses the same targets', () => {
  assert.equal(CTA_SETTINGS.bookCallHref, NAV_TARGETS.bookCall);
  assert.equal(CTA_SETTINGS.pricingHref, NAV_TARGETS.pricing);
});
