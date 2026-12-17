/**
 * Top navigation: where each menu item links to.
 *
 * Change a target here and the desktop menu, the mobile menu and the header
 * button all follow. Several items point at existing pages until their own
 * page is published (How to engage -> /how-to-engage, Trust Center -> /security).
 * The footer keeps its own links (FOOTER_COMPANY_LINKS in src/App.tsx).
 */
export const NAV_TARGETS = {
  solutions: '/our-solutions',
  caseStudies: '/case-studies',
  pricing: '/how-to-engage',
  howWeWork: '/how-we-work',
  trustCenter: '/security',
  about: '/about',
  insights: '/insights',
  bookCall: '/configure',
};

/** Menu items after the Solutions panel, left to right. */
export const TOP_MENU_ITEMS = [
  { label: 'Case studies', href: NAV_TARGETS.caseStudies },
  { label: 'How to engage', href: NAV_TARGETS.pricing },
  { label: 'How we work', href: NAV_TARGETS.howWeWork },
  { label: 'Trust Center', href: NAV_TARGETS.trustCenter },
  { label: 'About', href: NAV_TARGETS.about },
  { label: 'Insights', href: NAV_TARGETS.insights },
];
