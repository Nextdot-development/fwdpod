import type { HomeGated } from '../content/home-gated-sections';

/**
 * The gated home page sections this build may show, worked out by
 * vite.config.ts from src/content/home-gated-sections.ts. A hidden section is
 * null. Code that runs without Vite (node tests) sees every section hidden.
 */
declare const __HOME_GATED__: HomeGated | undefined;

export const HOME_GATED: HomeGated =
  typeof __HOME_GATED__ !== 'undefined'
    ? __HOME_GATED__
    : { hero: null, people: null, results: null, start: null, faq: null };
