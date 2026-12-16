/**
 * The JSON-LD shared by every page: the Organization block, references to it,
 * and the BreadcrumbList. SEO.tsx adds the breadcrumb to each page by itself,
 * so pages never write one by hand.
 */
import { ORGANIZATION, SITE_URL } from '../content/site-settings';

export const ORGANIZATION_REF = { '@id': `${SITE_URL}/#organization` };
export const WEBSITE_REF = { '@id': `${SITE_URL}/#website` };

const GAP = /\[{2}/;

/**
 * The value without empty or [[...]] fields; undefined when nothing but an
 * @type is left. SEO.tsx runs every block through it. An article's own body is
 * kept whole: "[[" there is code the article shows.
 */
export function filled(value: unknown): unknown {
  if (typeof value === 'string') return value.trim() && !GAP.test(value) ? value : undefined;
  if (Array.isArray(value)) {
    const items = value.map(filled).filter(item => item !== undefined);
    return items.length ? items : undefined;
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).map(([key, item]) => [key, key === 'articleBody' ? item : filled(item)]).filter(([, item]) => item !== undefined);
    return entries.some(([key]) => key !== '@type') ? Object.fromEntries(entries) : undefined;
  }
  return value ?? undefined;
}

/** The one Organization block. Output on the home page only; use ORGANIZATION_REF everywhere else. */
export function organizationJsonLd(settings: typeof ORGANIZATION = ORGANIZATION): Record<string, unknown> {
  const { parentOrganization, founder, address, ...fields } = settings;
  return filled({
    '@type': 'Organization',
    ...ORGANIZATION_REF,
    ...fields,
    parentOrganization: parentOrganization.name && { '@type': 'Organization', ...parentOrganization },
    founder: founder.name && { '@type': 'Person', ...founder },
    address: { '@type': 'PostalAddress', ...address },
  }) as Record<string, unknown>;
}

/** A byline's author: the Organization when it is fwdpod itself, otherwise the person named. */
export function authorJsonLd({ name, href }: { name: string; href?: string }): Record<string, unknown> {
  if (/^fwdpod( team)?$/i.test(name.trim())) return ORGANIZATION_REF;
  return { '@type': 'Person', name, url: href && new URL(href, SITE_URL).href };
}

/**
 * The Service a solution or pod page is about. `name` is the page's name in
 * the menu and breadcrumb, also used as the type of service. No offers or
 * prices until they are approved.
 */
export function serviceJsonLd({ path, name, description }: { path: string; name: string; description: string }): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${SITE_URL}${path}#service`,
    name,
    serviceType: name,
    description,
    url: `${SITE_URL}${path}`,
    provider: ORGANIZATION_REF,
    areaServed: 'Worldwide',
  };
}

/** The links above a page, then the page's own name. Home is not listed: it always comes first. */
export interface Trail {
  links: { label: string; href: string }[];
  name: string;
}

/**
 * Breadcrumb names of the pages that show no breadcrumb of their own. Only
 * real pages: an address that redirects or doesn't exist must not be here.
 */
const PAGE_NAMES: Record<string, string> = {
  '/our-solutions': 'Solutions',
  '/configure': 'Book a 30-minute call',
  '/case-studies': 'Case studies',
  '/how-we-work': 'How we work',
  '/insights': 'Insights',
  '/contact': 'Contact',
  '/security': 'Security',
  '/how-to-engage': 'How to engage',
  '/about': 'About',
};

/** From the URL path: each named page on the way down, then the page itself. Null when the page has no name. */
function trailFromPath(path: string): Trail | null {
  const name = PAGE_NAMES[path];
  if (!name) return null;
  const parts = path.split('/').slice(1, -1);
  const links = parts
    .map((_, i) => `/${parts.slice(0, i + 1).join('/')}`)
    .filter(href => PAGE_NAMES[href])
    .map(href => ({ label: PAGE_NAMES[href], href }));
  return { links, name };
}

/**
 * The BreadcrumbList of a page: Home, then the visible breadcrumb when the
 * page has one (`trail`), otherwise its URL path. Null on the home page, and
 * while a name still has a [[...]] gap (local review only). The build fails if
 * any other indexable page has none (scripts/prerender.mjs).
 */
export function breadcrumbJsonLd(path: string, trail: Trail | null = trailFromPath(path)): Record<string, unknown> | null {
  if (path === '/' || !trail) return null;
  const items = [{ label: 'Home', href: '/' }, ...trail.links, { label: trail.name, href: path }];
  if (items.some(item => GAP.test(item.label))) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${SITE_URL}${path}#breadcrumb`,
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      item: `${SITE_URL}${item.href}`,
    })),
  };
}
