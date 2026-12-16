import type { TrustPage } from '../content/trust-page-source';

/**
 * The Trust Center page, worked out by vite.config.ts from
 * src/content/trust-page-source.ts. Null until it is published, and in code
 * that runs without Vite (node tests).
 */
declare const __TRUST_PAGE__: TrustPage | null | undefined;

export const TRUST_PAGE: TrustPage | null = typeof __TRUST_PAGE__ !== 'undefined' ? __TRUST_PAGE__ : null;
