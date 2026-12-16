/**
 * The new /about. Copy word for word as approved; [[...]] marks a missing fact.
 * The current page (src/components/AboutView.tsx) stays live until this one is
 * published, then this one replaces it at the same address.
 *
 * To put it live: publish DEV-00 and at least one pod lead (src/content/devs.ts),
 * fill the gaps and set published to true. Key facts and partners that still
 * have a gap may stay: they are left out.
 * To review it first, use SHOW_UNPUBLISHED=1 (src/config/unpublished.ts).
 *
 * Don't import this file from a component. vite.config.ts runs
 * resolveAboutPage() at build time and hands the site only what may be shown
 * (src/config/about-page.ts), so hidden copy is absent from the public
 * JavaScript as well as the HTML.
 */
import type { KeyFact } from '../components/seo/KeyFactsTable';
import { DEVS, type DevId, type DevRecord } from './devs';
import { hasGap } from './home-gated-sections';

interface AboutCopy {
  meta: { title: string; description: string };
  /** YYYY-MM-DD the copy last changed, for the sitemap. */
  updated: string;
  h1: string;
  answer: string;
  founder: { heading: string };
  leads: { heading: string };
  story: { heading: string; text: string };
  center: { heading: string; answer: string; keyFacts: KeyFact[] };
  /** `href` is the page that proves the membership; a partner needs one to be published. */
  partners: { heading: string; items: { label: string; href: string | null }[] };
}

export interface AboutPageSource extends AboutCopy {
  published: boolean;
  founderId: DevId;
  leadIds: DevId[];
}

/** What the page receives: records in place of ids. */
export interface AboutPage extends AboutCopy {
  founder: AboutCopy['founder'] & { record: DevRecord };
  leads: AboutCopy['leads'] & { records: DevRecord[] };
}

export const ABOUT_PAGE_SOURCE: AboutPageSource = {
  published: false,
  // The current page's title and description, until new ones are given
  meta: {
    title: 'About | Fwdpod',
    description: 'A team that works only on AI. Senior AI engineers from India, working as part of your team.',
  },
  updated: '[[updated date]]',
  h1: 'About fwdpod',
  answer:
    'fwdpod is the AI engineering arm of Nextdot, an Indian company founded in 2018. It builds and runs AI systems for enterprises and growing businesses, with engineers trained and managed at its own AI Capability Center in Jamshedpur. fwdpod was founded by Ayush [[surname]].',
  founder: { heading: 'Who founded fwdpod?' },
  founderId: 'DEV-00',
  leads: { heading: "Who leads fwdpod's pods?" },
  leadIds: ['DEV-01', 'DEV-02', 'DEV-03', 'DEV-04'],
  story: {
    heading: 'How did Nextdot become an AI engineering company?',
    text: 'Nextdot spent [[ ]] years building digital products and campaigns for [[ ]] brands. That work taught us how businesses adopt new technology and where it breaks. In [[year]] we rebuilt the company around AI engineering and opened our AI Capability Center. fwdpod is how that capability reaches clients.',
  },
  center: {
    heading: 'What is the fwdpod AI Capability Center?',
    answer: 'An owned delivery centre in Jamshedpur where every fwdpod engineer is trained, vetted and managed.',
    keyFacts: [
      { fact: 'Opened', value: '[[ ]]' },
      { fact: 'AI engineers today', value: '[[ ]]' },
      { fact: 'Average experience', value: '[[ ]] years' },
      { fact: 'Retention, last 12 months', value: '[[ ]]%' },
      { fact: 'Training programme', value: '[[name]]: agents, RAG, evals and LLMOps' },
      { fact: 'Vetting', value: '[[e.g. N applicants per hire]], technical tests, a live build, a client-style interview' },
      { fact: 'Overlap hours', value: '3 to 4 hours with US time zones, [[UK/EU]], [[Middle East]]' },
    ],
  },
  partners: {
    heading: 'Which AI partner programmes is fwdpod part of?',
    items: [
      { label: '[[Anthropic Claude Partner Network, tier, link]]', href: null },
      { label: '[[ElevenLabs, tier, link]]', href: null },
      { label: '[[Sarvam AI, tier, link]]', href: null },
    ],
  },
};

/**
 * The page the site may show, or null. Throws, failing the build, when it is
 * published with a [[...]] gap, without the founder or any pod lead published
 * with consent on file, with fewer than 5 complete key facts, or with a
 * partner that has no link.
 */
export function resolveAboutPage(
  showUnpublished: boolean,
  source: AboutPageSource = ABOUT_PAGE_SOURCE,
  devs: DevRecord[] = DEVS
): AboutPage | null {
  const { published, founderId, leadIds, ...copy } = source;
  if (!showUnpublished && !published) return null;

  const find = (id: DevId): DevRecord => {
    const record = devs.find(dev => dev.id === id);
    if (!record) throw new Error(`/about: ${id} does not exist`);
    return record;
  };
  const founder = find(founderId);
  const leads = leadIds.map(find);
  const page = (records: DevRecord[], rest: AboutCopy = copy): AboutPage => ({
    ...rest,
    founder: { ...rest.founder, record: founder },
    leads: { ...rest.leads, records },
  });
  if (showUnpublished) return page(leads);

  const live = (dev: DevRecord) => dev.published && dev.consentOnFile;
  const shown = page(leads.filter(live), {
    ...copy,
    center: { ...copy.center, keyFacts: copy.center.keyFacts.filter(row => !hasGap(row)) },
    partners: { ...copy.partners, items: copy.partners.items.filter(item => !hasGap(item)) },
  });
  if (!live(founder)) throw new Error(`/about is published but ${founderId}, the founder, is not`);
  if (!shown.leads.records.length) throw new Error('/about is published but no pod lead in it is');
  if (hasGap(shown)) throw new Error('/about is published but still has [[...]]');
  if (shown.center.keyFacts.length < 5) throw new Error('/about is published with fewer than 5 complete key facts');
  for (const { label, href } of shown.partners.items) {
    if (!href) throw new Error(`/about: the partner "${label}" has no link`);
  }
  return shown;
}
