/**
 * Home page sections waiting for facts. Copy word for word as approved;
 * [[...]] marks a missing fact.
 *
 * To put one live: fill its [[...]] gaps, set its published to true, and move
 * the home page's date in src/ssr/routes.ts. To review them all locally first,
 * use SHOW_UNPUBLISHED=1 (src/config/unpublished.ts).
 *
 * Don't import this file from a component. vite.config.ts runs
 * resolveHomeSections() at build time and hands the site only what is
 * published (src/config/home-gated.ts), so hidden copy is absent from the
 * public JavaScript as well as the HTML.
 */
import type { FaqItem } from '../components/seo/FaqBlock';
import type { ProofItem } from '../components/seo/ProofBar';
import { CASES, publicCase, type CaseId, type CaseRecord } from './cases';
import { DEVS, type DevId, type DevRecord } from './devs';

interface Hero { published: boolean; heading: string; answer: string; subline: string; proof: ProofItem[] }
interface People { published: boolean; heading: string; answer: string; devIds: DevId[]; link: { label: string; href: string } }
interface Results { published: boolean; heading: string; caseIds: CaseId[] }
interface Start { published: boolean; heading: string; steps: { name: string; text: string }[]; linkLabel: string }
interface Faq { published: boolean; items: FaqItem[] }

export interface HomeSectionSource { hero: Hero; people: People; results: Results; start: Start; faq: Faq }

/** What the page receives: null for a hidden section, records in place of ids. */
export interface HomeGated {
  hero: Hero | null;
  people: (People & { team: DevRecord[] }) | null;
  results: (Results & { cases: CaseRecord[] }) | null;
  start: Start | null;
  faq: Faq | null;
}

export const HOME_GATED_SECTIONS: HomeSectionSource = {
  // Replaces the current hero once published
  hero: {
    published: false,
    heading: 'Forward deployed AI engineers who take your pilots to production',
    answer:
      "fwdpod provides forward deployed AI engineers and 4 to 6 person AI pods to enterprises and growing businesses. Each pod is led by a named forward deployed engineer and staffed from fwdpod's own AI Capability Center in Jamshedpur, India. Profiles arrive within 48 hours and engineers start in about 2 weeks. Pricing starts at [[price from]].",
    subline:
      'Named senior engineers, led by an accountable forward deployed engineer, trained at our own AI Capability Center. Profiles in 48 hours. First live release in [[weeks]] weeks.',
    // Logo, label and link each; the bar stays hidden until 3 are filled
    proof: [],
  },
  // After "Which fwdpod pod should you start with?"
  people: {
    published: false,
    heading: 'Who leads a fwdpod pod?',
    answer: 'Every pod is led by a named forward deployed engineer you meet before you sign.',
    devIds: ['DEV-00', 'DEV-01', 'DEV-02', 'DEV-03', 'DEV-04'],
    link: { label: 'Meet the team', href: '/about#team' },
  },
  // After "How does every fwdpod pod work?"
  results: {
    published: false,
    heading: 'What have fwdpod pods delivered?',
    caseIds: ['CASE-01', 'CASE-02', 'CASE-03'],
  },
  // After the comparison table
  start: {
    published: false,
    heading: 'How do you start with fwdpod?',
    steps: [
      { name: 'Prove', text: '2-week pilot on one use case, fixed fee of [[pilot fee]].' },
      { name: 'Build', text: 'a dedicated pod from [[price]] per month.' },
      { name: 'Run', text: 'managed AI operations on a monthly retainer from [[price]].' },
    ],
    linkLabel: 'See pricing',
  },
  // At the end of the page
  faq: {
    published: false,
    items: [
      {
        question: 'What is a forward deployed AI engineer?',
        answer:
          "A forward deployed engineer works inside the client's team and systems to build and ship AI, owning delivery rather than advising. At fwdpod, every pod is led by one.",
      },
      {
        question: 'How quickly can fwdpod engineers start?',
        answer: 'fwdpod sends matched profiles within 48 hours of a scoping call. Engineers usually start within 2 weeks.',
      },
      {
        question: 'Who owns the code and IP?',
        answer: 'The client does. Every fwdpod engineer signs an NDA and a full IP assignment before day one.',
      },
      {
        question: 'What happens if an engineer is not the right fit?',
        answer: 'fwdpod replaces them free within 14 days, with a written handover.',
      },
      {
        question: 'How much does fwdpod cost?',
        answer:
          'Pilots are a fixed [[pilot fee]]. Pods start from [[price]] per month and specialists from [[rate]] per hour.',
      },
    ],
  },
};

export const hasGap = (value: unknown): boolean => JSON.stringify(value).includes('[[');

/**
 * The sections the site may show. Throws, failing the build, when a section is
 * published with a [[...]] gap or with no published card to show.
 */
export function resolveHomeSections(
  showUnpublished: boolean,
  source: HomeSectionSource = HOME_GATED_SECTIONS,
  records: { devs: DevRecord[]; cases: CaseRecord[] } = { devs: DEVS, cases: CASES }
): HomeGated {
  const pick = <R extends { id: string }>(ids: string[], all: R[], live: (r: R) => boolean): R[] =>
    ids.map(id => {
      const record = all.find(r => r.id === id);
      if (!record) throw new Error(`Home page: ${id} does not exist`);
      return record;
    }).filter(r => showUnpublished || live(r));

  const { hero, people, results, start, faq } = source;
  const team = pick(people.devIds, records.devs, d => d.published && d.consentOnFile);
  const cases = pick(results.caseIds, records.cases, c => c.published).map(publicCase);
  // A question still missing a fact is left out of a published FAQ, as FaqBlock does
  const items = showUnpublished ? faq.items : faq.items.filter(item => !hasGap(item));

  if (!showUnpublished) {
    for (const [name, section] of Object.entries({ hero, people, results, start })) {
      if (section.published && hasGap(section)) throw new Error(`Home page: "${name}" is published but still has [[...]]`);
    }
    if (people.published && !team.length) throw new Error('Home page: "people" is published but no DEV record in it is');
    if (results.published && !cases.length) throw new Error('Home page: "results" is published but no CASE record in it is');
    if (faq.published && items.length < 4) throw new Error('Home page: "faq" is published with fewer than 4 complete questions');
  }

  const shown = (section: { published: boolean }) => showUnpublished || section.published;
  return {
    hero: shown(hero) ? hero : null,
    people: shown(people) ? { ...people, team } : null,
    results: shown(results) ? { ...results, cases } : null,
    start: shown(start) ? start : null,
    faq: shown(faq) ? { ...faq, items } : null,
  };
}
