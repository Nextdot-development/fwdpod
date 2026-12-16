/**
 * DEV records: one engineer each, for the team card and their page at
 * /team/<slug>.
 *
 * A record can be published only with the engineer's consent on file: the
 * build fails on published: true with consentOnFile: false, and on a
 * published record that still holds a [[...]] missing fact or has an unusable
 * or repeated slug (src/content/record-checks.ts). Every record starts unpublished.
 *
 * Don't import this file from a component: the whole list, unpublished records
 * included, would end up in the public JavaScript. Use record-templates.ts.
 */
import type { CaseId } from './cases';
import { DEFAULT_BASED_AT, emptyDev } from './record-templates';

export { DEFAULT_BASED_AT, emptyDev };

export type DevId = `DEV-${string}`;

export interface LabelledLink {
  label: string;
  url: string;
}

export interface DevRecord {
  id: DevId;
  fullName: string;
  role: string;
  /** Site path or absolute URL of a square photo. */
  photo: string;
  /** URL segment, lowercase words joined by hyphens: the page is /team/<slug>. */
  slug: string;
  summary: string;
  yearsInSoftware: number | null;
  yearsInAi: number | null;
  /** Defaults to "AI Capability Center, Jamshedpur". */
  basedAt: string;
  coreSkills: string[];
  modelsAndPlatforms: string[];
  /** Each with a link to verify it. */
  certifications: LabelledLink[];
  /** CASE records this engineer shipped. */
  systemsShipped: CaseId[];
  /** Talks, papers, repositories and the like. */
  publicWork: LabelledLink[];
  /** Working hours that overlap the client's, e.g. "4 hours with US Eastern". */
  overlapHours: string;
  /** e.g. "Full-time pod", "Hourly". */
  availableFor: string[];
  linkedin: string;
  github: string | null;
  /** True only when the engineer's written consent to be shown is on file. */
  consentOnFile: boolean;
  /** YYYY-MM-DD the record last changed, for the sitemap. */
  updated: string;
  published: boolean;
}

export const DEVS: DevRecord[] = [
  emptyDev('DEV-00', { fullName: 'Ayush [[surname]]' }),
  emptyDev('DEV-01'),
  emptyDev('DEV-02'),
  emptyDev('DEV-03'),
  emptyDev('DEV-04'),
];
