import type { TeamPage } from '../content/team-page-sources';

/**
 * The engineer pages this build may show, worked out by vite.config.ts from
 * src/content/team-page-sources.ts. Empty until a DEV record is published with
 * consent on file. Code that runs without Vite (node tests) sees none.
 */
declare const __TEAM_PAGES__: TeamPage[] | undefined;

export const TEAM_PAGES: TeamPage[] = typeof __TEAM_PAGES__ !== 'undefined' ? __TEAM_PAGES__ : [];
