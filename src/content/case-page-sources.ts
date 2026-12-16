/**
 * The case study pages at /case-studies/<slug>, each built from its CASE
 * record (src/content/cases.ts). [[...]] marks a missing fact.
 *
 * A page is built only when its record has published: true. Fill the record's
 * gaps, and the byline and meta description here, first: the build fails on a gap. To review them
 * before that, use SHOW_UNPUBLISHED=1 (src/config/unpublished.ts); a record
 * with no slug yet is then at /case-studies/<id>, e.g. /case-studies/case-01.
 *
 * Don't import this file from a component. vite.config.ts runs
 * resolveCasePages() at build time and hands the site only what is published
 * (src/config/case-pages.ts), so hidden copy is absent from the public
 * JavaScript as well as the HTML.
 */
import type { BylineProps } from '../components/seo/Byline';
import type { KeyFact } from '../components/seo/KeyFactsTable';
import { CASES, clientLabel, publicCase, type CaseId, type CaseRecord } from './cases';
import { DEVS, type DevRecord } from './devs';
import { hasGap } from './home-gated-sections';
import { TESTIMONIALS, type TestimonialRecord } from './testimonials';

type CaseByline = Required<Pick<BylineProps, 'author' | 'published' | 'updated'>>;

export interface CasePageSource {
  caseId: CaseId;
  /** `updated` also dates the page in the sitemap. */
  byline: CaseByline;
  /** For search results; 160 characters at most. */
  metaDescription: string;
}

export const META_DESCRIPTION_MAX = 160;

/** What the page receives: only text that may be shown. */
export interface CasePage {
  path: string;
  metaDescription: string;
  h1: string;
  answer: string;
  byline: CaseByline;
  keyFacts: KeyFact[];
  sections: { id: string; heading: string; text: string }[];
  testimonial: TestimonialRecord | null;
}

const emptyByline = (): CaseByline => ({
  author: { name: '[[author]]' },
  published: '[[published date]]',
  updated: '[[updated date]]',
});

export const CASE_PAGE_SOURCES: CasePageSource[] = [
  { caseId: 'CASE-01', byline: emptyByline(), metaDescription: '[[meta description]]' },
  { caseId: 'CASE-02', byline: emptyByline(), metaDescription: '[[meta description]]' },
  { caseId: 'CASE-03', byline: emptyByline(), metaDescription: '[[meta description]]' },
];

const weeks = (n: number | null) => (n === null ? '[[weeks]] weeks' : `${n} ${n === 1 ? 'week' : 'weeks'}`);
const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * The case pages the site may show. Throws, failing the build, when one is
 * published with a [[...]] gap, no meta description or one that is too long, an unusable or repeated slug, or a testimonial
 * that names a client who hasn't given permission.
 */
export function resolveCasePages(
  showUnpublished: boolean,
  sources: CasePageSource[] = CASE_PAGE_SOURCES,
  records: { cases: CaseRecord[]; devs: DevRecord[]; testimonials: TestimonialRecord[] } =
    { cases: CASES, devs: DEVS, testimonials: TESTIMONIALS }
): CasePage[] {
  const pages: CasePage[] = [];
  for (const { caseId, byline, metaDescription } of sources) {
    const record = records.cases.find(c => c.id === caseId);
    if (!record) throw new Error(`Case page: ${caseId} does not exist`);
    if (!showUnpublished && !record.published) continue;

    const c = publicCase(record);
    const client = clientLabel(record);
    const lead = records.devs.find(d => d.id === c.podLead);
    // An engineer is named only once their own record is published, with consent
    const leadName = showUnpublished
      ? lead?.fullName ?? '[[pod lead]]'
      : lead?.published && lead.consentOnFile ? lead.fullName : null;
    const quote = records.testimonials.find(t => t.id === c.testimonial);
    const slug = hasGap(c.slug) ? c.id.toLowerCase() : c.slug;

    const page: CasePage = {
      path: `/case-studies/${slug}`,
      metaDescription,
      h1: c.title,
      answer: c.summary,
      byline,
      keyFacts: [
        { fact: 'Client', value: capitalise(client) },
        { fact: 'Named with permission', value: c.namedWithPermission ? 'Yes' : 'No' },
        { fact: 'Industry and size', value: `${c.industry}, ${c.size}` },
        { fact: 'Pod and lead', value: leadName ? `${c.pod}, led by ${leadName}` : c.pod },
        { fact: 'Stack', value: c.stack.length ? c.stack.join(', ') : '[[stack]]' },
        { fact: 'First live release', value: weeks(c.weeksToFirstLiveRelease) },
        { fact: 'Full production', value: weeks(c.weeksToFullProduction) },
        { fact: 'Primary result', value: c.primaryResult },
        { fact: 'Date delivered', value: c.dateDelivered },
      ],
      sections: [
        { id: 'problem', heading: `What problem did ${client} need solved?`, text: c.problem },
        { id: 'built', heading: 'What did fwdpod build?', text: c.whatWeBuilt },
        { id: 'hard', heading: 'What made it hard?', text: c.whatMadeItHard },
      ],
      testimonial: quote?.approved && quote.published ? quote : null,
    };

    if (!showUnpublished) {
      if (!metaDescription?.trim() || hasGap(metaDescription)) throw new Error(`Case page ${caseId} is published but has no metaDescription`);
      if (metaDescription.length > META_DESCRIPTION_MAX) {
        throw new Error(`Case page ${caseId}: metaDescription is ${metaDescription.length} characters, the limit is ${META_DESCRIPTION_MAX}`);
      }
      if (hasGap({ page, slug: c.slug })) throw new Error(`Case page ${caseId} is published but still has [[...]]`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`Case page ${caseId}: slug "${slug}" must be lowercase words joined by hyphens`);
      if (!c.namedWithPermission && JSON.stringify(page).toLowerCase().includes(record.client.toLowerCase())) {
        throw new Error(`Case page ${caseId} names the client, but namedWithPermission is false`);
      }
    }
    if (pages.some(p => p.path === page.path)) throw new Error(`Case page ${caseId}: ${page.path} is used twice`);
    pages.push(page);
  }
  return pages;
}
