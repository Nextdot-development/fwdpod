/**
 * Empty CASE and DEV records. Kept apart from the records themselves (cases.ts,
 * devs.ts) for the staging page. Don't import this file from any other
 * component: its [[...]] text would end up in the public JavaScript.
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
