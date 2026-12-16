/**
 * The Trust Center at /trust. Copy word for word as approved; [[...]] marks a
 * missing fact, and [[CONFIRM: ...]] a line to confirm: once it is true, keep
 * the sentence and drop the brackets and "CONFIRM: ".
 *
 * To put it live: fill the gaps and set published to true. A certification row
 * without a status and a document without a file may stay: they are left out.
 * To review it first, use SHOW_UNPUBLISHED=1 (src/config/unpublished.ts).
 *
 * Don't import this file from a component. vite.config.ts runs
 * resolveTrustPage() at build time and hands the site only what may be shown
 * (src/config/trust-page.ts), so hidden copy is absent from the public
 * JavaScript as well as the HTML.
 */
import { existsSync } from 'node:fs';
import { hasGap } from './home-gated-sections';

export interface TrustPage {
  path: string;
  meta: { title: string; description: string };
  /** YYYY-MM-DD the copy last changed, for the sitemap. */
  updated: string;
  h1: string;
  answer: string;
  company: { heading: string; lines: string[] };
  certifications: { heading: string; rows: { item: string; status: string }[] };
  clientData: { heading: string; bullets: string[] };
  documents: {
    heading: string;
    /**
     * `file` is the path of a file in public/, e.g. '/documents/msa-template.pdf'.
     * Anything in public/ is downloadable by its address as soon as it is
     * deployed, even while this page is unpublished.
     */
    slots: { label: string; file: string | null }[];
    line: string;
  };
}

export const TRUST_PAGE_SOURCE: TrustPage & { published: boolean } = {
  published: false,
  path: '/trust',
  meta: { title: '[[page title]]', description: '[[page description]]' },
  updated: '[[updated date]]',
  h1: 'fwdpod Trust Center',
  answer:
    "fwdpod is a brand of [[legal entity]], registered in India (CIN [[ ]], GSTIN [[ ]]). Every engineer signs an NDA and full IP assignment, works inside the client's own systems and follows the client's access rules. Security documents can be downloaded below without a sales call.",
  company: {
    heading: 'Is fwdpod a registered company?',
    lines: [
      'Legal entity: [[ ]] · CIN: [[ ]] · GSTIN: [[ ]] · PAN available on request',
      'Head office: [[full address]], India',
      'AI Capability Center: [[full address]], Jamshedpur, Jharkhand, India',
      'Operating since: [[year]]',
    ],
  },
  certifications: {
    heading: 'Which certifications and policies does fwdpod hold?',
    rows: [
      { item: 'SOC 2 Type 1', status: '[[ ]]' },
      { item: 'ISO 27001', status: '[[ ]]' },
      { item: 'India Digital Personal Data Protection Act, 2023', status: '[[ ]]' },
      { item: 'Data Processing Agreement, including GDPR terms for EU clients', status: '[[ ]]' },
      { item: 'Background checks on every engineer', status: '[[ ]]' },
      { item: 'Company-managed, encrypted devices', status: '[[ ]]' },
      { item: 'Professional indemnity and cyber insurance', status: '[[ ]]' },
    ],
  },
  clientData: {
    heading: 'How does fwdpod handle client data?',
    bullets: [
      'Engineers work inside your environment, using your accounts and your access rules.',
      'Your data stays where you keep it. [[CONFIRM: fwdpod does not copy client data to its own systems.]]',
      'Every engineer signs an NDA and a full IP assignment before day one.',
      '[[CONFIRM: Access is removed on the day an engineer leaves your project, with a written handover.]]',
    ],
  },
  documents: {
    heading: 'Which documents can we download?',
    slots: [
      { label: 'MSA template', file: null },
      { label: 'DPA', file: null },
      { label: 'Security overview PDF', file: null },
      { label: 'Sample NDA and IP assignment', file: null },
      { label: 'Completed security questionnaire', file: null },
    ],
    line: 'Send your own questionnaire to [[security email]]. We reply within [[ ]] business days.',
  },
};

/**
 * The page the site may show, or null. Throws, failing the build, when it is
 * published with a [[...]] gap, or with no document to download (the answer
 * block promises some), or with a file that isn't in public/.
 */
export function resolveTrustPage(
  showUnpublished: boolean,
  source: typeof TRUST_PAGE_SOURCE = TRUST_PAGE_SOURCE,
  fileExists: (file: string) => boolean = file => existsSync(`public${file}`)
): TrustPage | null {
  const { published, ...page } = source;
  if (showUnpublished) return page;
  if (!published) return null;

  const shown: TrustPage = {
    ...page,
    certifications: {
      ...page.certifications,
      rows: page.certifications.rows.filter(row => row.status.trim() && !hasGap(row)),
    },
    documents: { ...page.documents, slots: page.documents.slots.filter(slot => slot.file) },
  };
  if (hasGap(shown)) throw new Error('/trust is published but still has [[...]]');
  if (!shown.documents.slots.length) throw new Error('/trust is published but no document has a file attached');
  for (const { label, file } of shown.documents.slots) {
    if (!file!.startsWith('/') || !fileExists(file!)) throw new Error(`/trust: the file for "${label}" is not in public/: ${file}`);
  }
  return shown;
}
