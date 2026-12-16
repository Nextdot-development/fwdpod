/**
 * The new pod pages, one per pod, each a hidden replacement for the page now
 * at the same address (/solutions/custom is new). Copy word for word as
 * approved; [[...]] marks a missing fact.
 *
 * To put one live: fill its [[...]] gaps and set its published to true. The
 * new page then replaces the current one and byline.updated dates it in the
 * sitemap. To review them first, use SHOW_UNPUBLISHED=1
 * (src/config/unpublished.ts).
 *
 * Don't import this file from a component. vite.config.ts runs
 * resolvePodPages() at build time and hands the site only what is published
 * (src/config/pod-pages.ts), so hidden copy is absent from the public
 * JavaScript as well as the HTML.
 */
import type { BreadcrumbTrail } from '../components/marketing/SolutionBreadcrumb';
import type { BylineProps } from '../components/seo/Byline';
import type { FaqItem } from '../components/seo/FaqBlock';
import type { KeyFact } from '../components/seo/KeyFactsTable';
import { CASES, publicCase, type CaseId, type CaseRecord } from './cases';
import { DEVS, type DevId, type DevRecord } from './devs';
import { hasGap } from './home-gated-sections';
import { POD_PAGES } from './pod-table';
import { SOLUTION_BRIEFS } from './solution-briefs';

export interface PodSection {
  /** Unique on the page; used for the heading's id. */
  id: string;
  heading: string;
  /** The short answer, directly under the heading. */
  answer?: string;
  bullets?: string[];
}

export interface PodPageSource {
  path: string;
  published: boolean;
  /** Page title and description. Left out: those of the page it replaces. */
  meta?: { title: string; description: string };
  /** Left out: that of the page it replaces. */
  breadcrumb?: BreadcrumbTrail;
  h1: string;
  answer: string;
  byline: Required<Pick<BylineProps, 'author' | 'published' | 'updated'>>;
  /** 5-8 rows */
  keyFacts: KeyFact[];
  sections: PodSection[];
  /** Null until chosen; the card shows once its record is published. */
  caseId: CaseId | null;
  podLead: DevId | null;
  /** Empty, or 4-6 questions */
  faqs: FaqItem[];
}

/** What the page receives: records in place of ids. */
export interface PodPage extends Omit<PodPageSource, 'meta' | 'breadcrumb' | 'caseId' | 'podLead'> {
  meta: { title: string; description: string };
  breadcrumb: BreadcrumbTrail;
  caseStudy: CaseRecord | null;
  lead: DevRecord | null;
}

const emptyByline = (): PodPageSource['byline'] => ({
  author: { name: '[[author]]' },
  published: '[[published date]]',
  updated: '[[updated date]]',
});

/** A pod page with all of its copy still missing. */
function emptyPodPage(path: string, known: Partial<PodPageSource> = {}): PodPageSource {
  return {
    path,
    published: false,
    h1: '[[H1]]',
    answer: '[[answer block]]',
    byline: emptyByline(),
    keyFacts: [
      { fact: 'Team size', value: '[[team size]]' },
      { fact: 'First live release', value: '[[first live release]]' },
      { fact: 'Full production', value: '[[full production]]' },
      { fact: 'Measured against', value: '[[measured against]]' },
      { fact: 'Price', value: '[[price]]' },
      { fact: 'Partners', value: '[[partners]]' },
      { fact: 'Working hours', value: '[[working hours]]' },
    ],
    sections: [
      { id: 'start-here', heading: '[[start here heading]]', answer: '[[short answer]]' },
      { id: 'builds', heading: '[[what it builds heading]]', bullets: ['[[bullets]]'] },
      { id: 'team', heading: '[[team heading]]', answer: '[[short answer]]' },
      { id: 'measured', heading: '[[measured heading]]', answer: '[[short answer]]' },
    ],
    caseId: null,
    podLead: null,
    faqs: [],
    ...known,
  };
}

export const POD_PAGE_SOURCES: PodPageSource[] = [
  emptyPodPage(POD_PAGES.agentDevelopment),
  emptyPodPage(POD_PAGES.ragAndKnowledge),
  {
    path: POD_PAGES.voiceAi,
    published: false,
    h1: 'Voice AI Pod: a five-person team that builds and runs voice agents',
    answer:
      'The fwdpod Voice AI Pod is a five-person team that builds real-time voice agents for bookings, support and collections. It reaches a first live release in [[weeks]] weeks and full production in 8 to 12 weeks. It is measured on calls resolved end to end. Pods start from [[price]] per month.',
    byline: emptyByline(),
    keyFacts: [
      { fact: 'Team size', value: '5 engineers, led by [[DEV pod lead]]' },
      { fact: 'First live release', value: '[[weeks]] weeks' },
      { fact: 'Full production', value: '8 to 12 weeks' },
      { fact: 'Measured against', value: 'Calls resolved end to end, handling time' },
      { fact: 'Price', value: 'From [[price]] per month' },
      { fact: 'Partners', value: '[[ElevenLabs and Sarvam AI partner status]]' },
      { fact: 'Working hours', value: '3 to 4 hours of overlap with US time zones, [[UK/EU and Middle East hours]]' },
    ],
    sections: [
      {
        id: 'start-here',
        heading: 'Start here if you already have...',
        answer: 'High call volumes, a contact centre or a booking line that needs to handle many calls at once.',
      },
      { id: 'builds', heading: 'What does the Voice AI Pod build?', bullets: ['[[4 or 5 bullets from Ayush]]'] },
      {
        id: 'team',
        heading: 'Who is on a Voice AI Pod?',
        answer: 'A pod lead who is a forward deployed engineer, plus [[roles]].',
      },
      {
        id: 'measured',
        heading: 'How is the Voice AI Pod measured?',
        answer: 'By calls resolved end to end and handling time, agreed in writing before day one.',
      },
    ],
    caseId: 'CASE-01',
    podLead: null,
    faqs: [],
  },
  emptyPodPage(POD_PAGES.complianceAi),
  emptyPodPage(POD_PAGES.llmops),
  // New address: 404 in production until published
  emptyPodPage('/solutions/custom', {
    meta: { title: '[[page title]]', description: '[[page description]]' },
    breadcrumb: { name: 'Custom' },
  }),
];

/**
 * The pod pages the site may show. Throws, failing the build, when one is
 * published with a [[...]] gap or no page title.
 */
export function resolvePodPages(
  showUnpublished: boolean,
  sources: PodPageSource[] = POD_PAGE_SOURCES,
  records: { devs: DevRecord[]; cases: CaseRecord[] } = { devs: DEVS, cases: CASES }
): PodPage[] {
  return sources.filter(s => showUnpublished || s.published).map(source => {
    const { meta: ownMeta, breadcrumb: ownBreadcrumb, caseId, podLead, ...copy } = source;
    const current = SOLUTION_BRIEFS.find(b => b.path === source.path);
    const meta = ownMeta ?? (current && { title: current.title, description: current.description });
    const breadcrumb = ownBreadcrumb ?? (current && { parent: current.parent, name: current.name });
    if (!meta || !breadcrumb) throw new Error(`Pod page ${source.path} has no page title, description or breadcrumb`);
    if (!showUnpublished && hasGap({ copy, meta })) {
      throw new Error(`Pod page ${source.path} is published but still has [[...]]`);
    }
    const caseStudy = caseId && records.cases.find(c => c.id === caseId);
    const lead = podLead && records.devs.find(d => d.id === podLead);
    if (caseId && !caseStudy) throw new Error(`Pod page ${source.path}: ${caseId} does not exist`);
    if (podLead && !lead) throw new Error(`Pod page ${source.path}: ${podLead} does not exist`);
    return {
      ...copy,
      meta,
      breadcrumb,
      caseStudy: caseStudy && (showUnpublished || caseStudy.published) ? publicCase(caseStudy) : null,
      lead: lead && (showUnpublished || (lead.published && lead.consentOnFile)) ? lead : null,
    };
  });
}
