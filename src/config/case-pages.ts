import type { CasePage } from '../content/case-page-sources';

/**
 * The case study pages this build may show, worked out by vite.config.ts from
 * src/content/case-page-sources.ts. Empty until a CASE record is published.
 * Code that runs without Vite (node tests) sees none.
 */
declare const __CASE_PAGES__: CasePage[] | undefined;

export const PUBLISHED_CASE_PAGES: CasePage[] = typeof __CASE_PAGES__ !== 'undefined' ? __CASE_PAGES__ : [];
