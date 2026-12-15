/**
 * CASE records: one client project each, for the case study card and, later,
 * case study pages. Separate from src/content/case-studies.ts, which holds the
 * three live cards on / and /case-studies and is not changed by this file.
 *
 * Every record is unpublished (published: false) until someone sets it to
 * true. A missing fact is written like [[...]]; the build fails if a published
 * record still has one (src/content/record-checks.ts).
 */
import type { DevId } from './devs';
import type { TestimonialId } from './testimonials';

export type CaseId = `CASE-${string}`;

export interface CaseRecord {
  id: CaseId;
  title: string;
  /** URL segment for the case's own page. */
  slug: string;
  /** One or two sentences. */
  summary: string;
  /** The client's name. Shown only when namedWithPermission is true. */
  client: string;
  /** True only once the client has agreed, in writing, to be named. */
  namedWithPermission: boolean;
  industry: string;
  /** Company size, e.g. "200-500 employees". */
  size: string;
  /** The pod that delivered it, e.g. "Voice AI". */
  pod: string;
  /** The DEV record of the pod lead. */
  podLead: DevId | null;
  stack: string[];
  /** Whole weeks from kickoff to the first release in production. */
  weeksToFirstLiveRelease: number | null;
  /** Whole weeks from kickoff to full production. */
  weeksToFullProduction: number | null;
  /** The one result the card leads with. */
  primaryResult: string;
  /** YYYY-MM-DD */
  dateDelivered: string;
  problem: string;
  whatWeBuilt: string;
  whatMadeItHard: string;
  /** The client's TESTIMONIAL record, if there is one. */
  testimonial: TestimonialId | null;
  published: boolean;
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

export const CASES: CaseRecord[] = [
  emptyCase('CASE-01', { pod: 'Voice AI', industry: 'Healthcare' }),
  emptyCase('CASE-02', { pod: 'Compliance AI', industry: 'Brokerage' }),
  emptyCase('CASE-03', { pod: 'Agent Development', industry: 'Logistics' }),
  emptyCase('CASE-04'),
  emptyCase('CASE-05'),
  emptyCase('CASE-06'),
];
