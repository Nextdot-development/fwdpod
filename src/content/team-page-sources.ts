/**
 * The engineer pages at /team/<slug>, each built from its DEV record
 * (src/content/devs.ts), which holds all of the page's copy.
 *
 * A page is built only when its record has published: true and
 * consentOnFile: true. src/content/record-checks.ts fails the build when a
 * published record has a gap, no consent, or an unusable or repeated slug. To
 * review the pages before that, use SHOW_UNPUBLISHED=1 (src/config/unpublished.ts).
 *
 * Don't import this file from a component. vite.config.ts runs
 * resolveTeamPages() at build time and hands the site only what is published
 * (src/config/team-pages.ts), so hidden records are absent from the public
 * JavaScript as well as the HTML.
 */
import type { KeyFact } from '../components/seo/KeyFactsTable';
import { META_DESCRIPTION_MAX } from './case-page-sources';
import { CASES, publicCase, type CaseRecord } from './cases';
import { DEVS, type DevRecord, type LabelledLink } from './devs';
import { teamPath } from './team-path';

/** What the page receives: only text that may be shown. */
export interface TeamPage {
  path: string;
  meta: { title: string; description: string };
  /** YYYY-MM-DD, for the sitemap. */
  updated: string;
  fullName: string;
  role: string;
  basedAt: string;
  /** Site path or absolute URL of a square photo. */
  photo: string;
  summary: string;
  keyFacts: KeyFact[];
  certifications: LabelledLink[];
  cases: CaseRecord[];
  publicWork: LabelledLink[];
  linkedin: string;
  github: string | null;
}

/** The text up to the last whole word that fits in `max` characters. */
export function cutAtWord(text: string, max: number): string {
  const line = text.trim().replace(/\s+/g, ' ');
  if (line.length <= max) return line;
  const end = line.lastIndexOf(' ', max);
  return line.slice(0, end > 0 ? end : max);
}

/** The engineer pages the site may show. */
export function resolveTeamPages(
  showUnpublished: boolean,
  records: { devs: DevRecord[]; cases: CaseRecord[] } = { devs: DEVS, cases: CASES }
): TeamPage[] {
  // A missing number or an empty list only gets this far in a review
  const number = (n: number | null, gap: string) => (n === null ? `[[${gap}]]` : String(n));
  const list = (items: string[], gap: string) => (items.length ? items.join(', ') : `[[${gap}]]`);

  return records.devs
    .filter(dev => showUnpublished || (dev.published && dev.consentOnFile))
    .map(dev => ({
      path: teamPath(dev),
      meta: {
        title: `${dev.fullName}, ${dev.role} | fwdpod`,
        description: cutAtWord(dev.summary, META_DESCRIPTION_MAX),
      },
      updated: dev.updated,
      fullName: dev.fullName,
      role: dev.role,
      basedAt: dev.basedAt,
      photo: dev.photo,
      summary: dev.summary,
      keyFacts: [
        { fact: 'Years in software', value: number(dev.yearsInSoftware, 'years in software') },
        { fact: 'Years in AI', value: number(dev.yearsInAi, 'years in AI') },
        { fact: 'Based at', value: dev.basedAt },
        { fact: 'Overlap hours', value: dev.overlapHours },
        { fact: 'Available for', value: list(dev.availableFor, 'available for') },
        { fact: 'Core skills', value: list(dev.coreSkills, 'core skills') },
        { fact: 'Models and platforms', value: list(dev.modelsAndPlatforms, 'models and platforms') },
      ],
      certifications: dev.certifications,
      cases: dev.systemsShipped
        .flatMap(id => records.cases.filter(c => c.id === id))
        .filter(c => showUnpublished || c.published)
        .map(publicCase),
      publicWork: dev.publicWork,
      linkedin: dev.linkedin,
      github: dev.github,
    }));
}
