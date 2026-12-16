/**
 * CASE records: one client project each, for the case study card and, later,
 * case study pages. Separate from src/content/case-studies.ts, which holds the
 * three live cards on / and /case-studies and is not changed by this file.
 *
 * Every record is unpublished (published: false) until someone sets it to
 * true. A missing fact is written like [[...]]; the build fails if a published
 * record still has one (src/content/record-checks.ts).
 *
 * Don't import this file from a component: the whole list, client names
 * included, would end up in the public JavaScript. Use record-templates.ts.
 */
import type { DevId } from './devs';
import { emptyCase } from './record-templates';
import type { TestimonialId } from './testimonials';

export { emptyCase };

export type CaseId = `CASE-${string}`;

export interface CaseRecord {
  id: CaseId;
  title: string;
  /** URL segment for the case's own page. */
  slug: string;
  /** 40-60 words: the answer block of the case's page. */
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
 * How a client is written on the site: the name only with permission,
 * otherwise by industry, e.g. "a healthcare company".
 */
export function clientLabel(record: CaseRecord): string {
  if (record.namedWithPermission) return record.client;
  // "Healthcare" -> "healthcare"; "SaaS" and "AI" keep their capitals
  const industry = record.industry.replace(/^[A-Z](?=[a-z\W]+$)/, letter => letter.toLowerCase());
  return `${/^[aeiou]/i.test(industry) ? 'an' : 'a'} ${industry} company`;
}

/**
 * A record as the site may receive it: without the client's name unless they
 * agreed to it. Throws when a published record gives the name away elsewhere.
 */
export function publicCase(record: CaseRecord): CaseRecord {
  if (record.namedWithPermission) return record;
  const { client, ...rest } = record;
  if (record.published && !client.includes('[[') && JSON.stringify(rest).toLowerCase().includes(client.toLowerCase())) {
    throw new Error(`${record.id} names the client in its text, but namedWithPermission is false`);
  }
  return { ...record, client: clientLabel(record) };
}

export const CASES: CaseRecord[] = [
  emptyCase('CASE-01', { pod: 'Voice AI', industry: 'Healthcare' }),
  emptyCase('CASE-02', { pod: 'Compliance AI', industry: 'Brokerage' }),
  emptyCase('CASE-03', { pod: 'Agent Development', industry: 'Logistics' }),
  emptyCase('CASE-04'),
  emptyCase('CASE-05'),
  emptyCase('CASE-06'),
];
