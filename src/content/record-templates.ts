/**
 * Empty CASE and DEV records, and the address of an engineer's page. Kept apart
 * from the records themselves (cases.ts, devs.ts) so that components can import
 * this file without pulling unpublished records into the public JavaScript.
 */
import type { CaseId, CaseRecord } from './cases';
import type { DevId, DevRecord } from './devs';

export const DEFAULT_BASED_AT = 'AI Capability Center, Jamshedpur';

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
    updated: '[[updated date]]',
    ...known,
    published: known.published ?? false,
  };
}

/**
 * A case with every fact still missing: text fields hold [[field]], numbers
 * are null, lists are empty, and it is unpublished. Pass what is known.
 */
export function emptyCase(id: CaseId, known: Partial<CaseRecord> = {}): CaseRecord {
  return {
    id,
    title: '[[title]]',
    slug: '[[slug]]',
    summary: '[[summary]]',
    client: '[[client]]',
    namedWithPermission: false,
    industry: '[[industry]]',
    size: '[[size]]',
    pod: '[[pod]]',
    podLead: null,
    stack: [],
    weeksToFirstLiveRelease: null,
    weeksToFullProduction: null,
    primaryResult: '[[primary result]]',
    dateDelivered: '[[date delivered]]',
    problem: '[[problem]]',
    whatWeBuilt: '[[what we built]]',
    whatMadeItHard: '[[what made it hard]]',
    testimonial: null,
    ...known,
    published: known.published ?? false,
  };
}

/**
 * The address of an engineer's page, used by the page and by every link to it.
 * A record with no slug yet is at /team/<id>, e.g. /team/dev-00; that only
 * happens in a local review, since a published record must have a slug.
 */
export function teamPath({ id, slug }: Pick<DevRecord, 'id' | 'slug'>): string {
  return `/team/${slug.includes('[[') ? id.toLowerCase() : slug}`;
}
