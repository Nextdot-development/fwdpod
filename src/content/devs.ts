/**
 * DEV records: one engineer each, for the team card and their page at
 * /team/<slug>.
 *
 * A record can be published only with the engineer's consent on file: the
 * build fails on published: true with consentOnFile: false, and on a
 * published record that still holds a [[...]] missing fact
 * (src/content/record-checks.ts). Every record starts unpublished.
 */
import type { CaseId } from './cases';

export type DevId = `DEV-${string}`;

export const DEFAULT_BASED_AT = 'AI Capability Center, Jamshedpur';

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
  /** URL segment: the page is /team/<slug>. */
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
  published: boolean;
}

/**
 * An engineer with every fact still missing: text fields hold [[field]],
 * numbers are null, lists are empty, basedAt is the default, no consent, and
 * unpublished. Pass what is known.
 */
export function emptyDev(id: DevId, known: Partial<DevRecord> = {}): DevRecord {
  return {
    id,
    fullName: '[[full name]]',
    role: '[[role]]',
    photo: '[[photo]]',
    slug: '[[slug]]',
    summary: '[[summary]]',
    yearsInSoftware: null,
    yearsInAi: null,
    basedAt: DEFAULT_BASED_AT,
    coreSkills: [],
    modelsAndPlatforms: [],
    certifications: [],
    systemsShipped: [],
    publicWork: [],
    overlapHours: '[[overlap hours]]',
    availableFor: [],
    linkedin: '[[LinkedIn]]',
    github: null,
    consentOnFile: false,
    ...known,
    published: known.published ?? false,
  };
}

export const DEVS: DevRecord[] = [
  emptyDev('DEV-00', { fullName: 'Ayush [[surname]]' }),
  emptyDev('DEV-01'),
  emptyDev('DEV-02'),
  emptyDev('DEV-03'),
  emptyDev('DEV-04'),
];
