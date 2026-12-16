import type { AboutPage } from '../content/about-page-source';

/**
 * The new /about, worked out by vite.config.ts from
 * src/content/about-page-source.ts. Null until it is published, and in code
 * that runs without Vite (node tests); the current AboutView shows meanwhile.
 */
declare const __ABOUT_PAGE__: AboutPage | null | undefined;

export const ABOUT_PAGE: AboutPage | null = typeof __ABOUT_PAGE__ !== 'undefined' ? __ABOUT_PAGE__ : null;
