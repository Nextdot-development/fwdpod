/**
 * Build-time checks for the CASE, TESTIMONIAL and DEV records. Run by
 * scripts/prerender.mjs before any page is written: one problem fails the build.
 *
 *  - A published record may not hold a [[...]] missing fact, or leave a
 *    required field empty.
 *  - A DEV record may not be published without consent on file.
 *  - A published DEV record has a usable slug, shared with no other DEV record.
 *  - Ids are unique, and a published record only points at records that exist.
 */
import { CASES, type CaseRecord } from './cases';
import { DEVS, type DevRecord } from './devs';
import { TESTIMONIALS, type TestimonialRecord } from './testimonials';

export interface RecordSet {
  cases: CaseRecord[];
  testimonials: TestimonialRecord[];
  devs: DevRecord[];
}

/** Paths of every string in the value that still holds a [[...]] placeholder. */
function missingFacts(value: unknown, path = ''): string[] {
  if (typeof value === 'string') return value.includes('[[') ? [path || '(value)'] : [];
  if (Array.isArray(value)) return value.flatMap((item, i) => missingFacts(item, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => missingFacts(item, path ? `${path}.${key}` : key));
  }
  return [];
}

/** Required fields left empty: '' strings, null, or [] lists. */
function emptyFields<T extends object>(record: T, required: (keyof T)[]): string[] {
  return required
    .filter(key => {
      const value = record[key];
      return value === null || value === undefined || (typeof value === 'string' && value.trim() === '') ||
        (Array.isArray(value) && value.length === 0);
    })
    .map(String);
}

const REQUIRED_CASE: (keyof CaseRecord)[] = [
  'title', 'slug', 'summary', 'client', 'industry', 'size', 'pod', 'podLead', 'stack',
  'weeksToFirstLiveRelease', 'weeksToFullProduction', 'primaryResult', 'dateDelivered',
  'problem', 'whatWeBuilt', 'whatMadeItHard',
];
const REQUIRED_TESTIMONIAL: (keyof TestimonialRecord)[] = ['quote', 'name', 'title', 'company', 'date'];
const REQUIRED_DEV: (keyof DevRecord)[] = [
  'fullName', 'role', 'photo', 'slug', 'summary', 'yearsInSoftware', 'yearsInAi', 'basedAt',
  'coreSkills', 'modelsAndPlatforms', 'overlapHours', 'availableFor', 'linkedin', 'updated',
];

/** Every problem in the records, as readable lines. Empty when all is well. */
export function findRecordProblems({ cases, testimonials, devs }: RecordSet): string[] {
  const problems: string[] = [];
  const caseIds = new Set(cases.map(c => c.id));
  const testimonialIds = new Set(testimonials.map(t => t.id));
  const devIds = new Set(devs.map(d => d.id));

  const all: { id: string; published: boolean; record: object; required: string[] }[] = [
    ...cases.map(c => ({ id: c.id, published: c.published, record: c, required: emptyFields(c, REQUIRED_CASE) })),
    ...testimonials.map(t => ({ id: t.id, published: t.published, record: t, required: emptyFields(t, REQUIRED_TESTIMONIAL) })),
    ...devs.map(d => ({ id: d.id, published: d.published, record: d, required: emptyFields(d, REQUIRED_DEV) })),
  ];

  const seen = new Set<string>();
  for (const { id, published, record, required } of all) {
    if (seen.has(id)) problems.push(`${id}: the id is used by more than one record`);
    seen.add(id);
    if (!published) continue;
    const missing = missingFacts(record);
    if (missing.length) problems.push(`${id} is published but still has [[...]] in: ${missing.join(', ')}`);
    if (required.length) problems.push(`${id} is published but these fields are empty: ${required.join(', ')}`);
  }

  for (const dev of devs) {
    if (dev.published && !dev.consentOnFile) {
      problems.push(`${dev.id} is published but consentOnFile is false: publish only with the engineer's consent on file`);
    }
    if (dev.published) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(dev.slug)) {
        problems.push(`${dev.id}: slug "${dev.slug}" must be lowercase words joined by hyphens`);
      }
      for (const caseId of dev.systemsShipped) {
        if (!caseIds.has(caseId)) problems.push(`${dev.id}: systemsShipped lists ${caseId}, which does not exist`);
      }
    }
  }
  devs.forEach((dev, i) => {
    const other = devs.slice(0, i).find(d => d.slug === dev.slug);
    if (other && !dev.slug.includes('[[')) problems.push(`${other.id} and ${dev.id} share the slug "${dev.slug}"`);
  });
  for (const c of cases.filter(c => c.published)) {
    if (c.podLead && !devIds.has(c.podLead)) problems.push(`${c.id}: podLead ${c.podLead} does not exist`);
    if (c.testimonial && !testimonialIds.has(c.testimonial)) problems.push(`${c.id}: testimonial ${c.testimonial} does not exist`);
  }
  for (const t of testimonials.filter(t => t.published)) {
    if (t.relatedCase && !caseIds.has(t.relatedCase)) problems.push(`${t.id}: relatedCase ${t.relatedCase} does not exist`);
  }
  return problems;
}

/** Throws with every problem listed; called by the build. */
export function assertRecordsPublishable(records: RecordSet = { cases: CASES, testimonials: TESTIMONIALS, devs: DEVS }): void {
  const problems = findRecordProblems(records);
  if (problems.length) {
    throw new Error(`Content records are not ready to publish:\n  - ${problems.join('\n  - ')}`);
  }
}
