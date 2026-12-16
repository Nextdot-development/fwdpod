import type { PodPage } from '../content/pod-page-sources';

/**
 * The new pod pages this build may show, worked out by vite.config.ts from
 * src/content/pod-page-sources.ts. Empty until one is published. Code that
 * runs without Vite (node tests) sees none.
 */
declare const __POD_PAGES__: PodPage[] | undefined;

export const NEW_POD_PAGES: PodPage[] = typeof __POD_PAGES__ !== 'undefined' ? __POD_PAGES__ : [];
