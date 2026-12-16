/**
 * Site settings: the address of the site and the facts about the organization
 * that search engines read. They are written once, here, and output once, as
 * the Organization block on the home page (src/utils/structuredData.ts). Every other
 * block points to it by its @id.
 *
 * An empty field, or one that contains "[[", is left out of the output. Fill
 * a field here to publish it. Don't put a [[...]] gap in this file: it is part
 * of the public JavaScript.
 */
export const SITE_URL = 'https://fwdpod.com';

export const ORGANIZATION = {
  name: 'fwdpod',
  url: SITE_URL,
  // TODO(assets): favicon.svg stands in for a logo; replace with a real logo image
  logo: `${SITE_URL}/favicon.svg`,
  description:
    'fwdpod provides forward deployed AI engineers and AI pods to enterprises and growing businesses, from its own AI Capability Center in Jamshedpur, India.',
  parentOrganization: { name: 'Nextdot', url: 'https://nextdot.co.in' },

  // Waiting for confirmed facts. Empty means not published.
  /** Registered name of the legal entity. */
  legalName: '',
  /** YYYY or YYYY-MM-DD */
  foundingDate: '',
  /** `url` is optional: the founder's page or LinkedIn profile. */
  founder: { name: '', url: '' },
  address: {
    streetAddress: '',
    addressLocality: '',
    addressRegion: '',
    postalCode: '',
    /** Two-letter code, e.g. IN */
    addressCountry: '',
  },
  email: '',
  /** With the country code, e.g. +91... */
  telephone: '',
  /** Full URLs of the organization's own profiles (LinkedIn, Clutch, G2, Crunchbase). */
  sameAs: [] as string[],
};
