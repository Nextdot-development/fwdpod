/**
 * Staging-only pages (/staging/*) are built for local and preview builds and
 * left out of production. vite.config.ts sets __STAGING_PAGES__ at build time
 * from VERCEL_ENV: false when VERCEL_ENV is "production", true otherwise.
 * Code that runs without Vite (node tests) sees false.
 */
declare const __STAGING_PAGES__: boolean | undefined;

export const STAGING_PAGES_ENABLED: boolean =
  typeof __STAGING_PAGES__ !== 'undefined' ? __STAGING_PAGES__ : false;
