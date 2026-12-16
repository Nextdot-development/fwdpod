import { getCategoriesWithCounts, postLastmod, PUBLISHED_POSTS } from '../data/blogCatalog';
import { CATEGORY_PAGE_SIZE, categoryPath } from '../data/blogCategories';
import { PLACEHOLDER_PAGES } from '../data/navigation';
import { SITE_REDIRECTS, type SiteRedirect } from '../data/redirects';
import { SOLUTION_PAGE_CONTENT, SOLUTION_PAGES_INDEXABLE } from '../content/solution-pages';
import { SOLUTION_BRIEFS } from '../content/solution-briefs';
import { ABOUT_PAGE } from '../config/about-page';
import { PUBLISHED_CASE_PAGES } from '../config/case-pages';
import { NEW_POD_PAGES } from '../config/pod-pages';
import { TEAM_PAGES } from '../config/team-pages';
import { TRUST_PAGE } from '../config/trust-page';
import { STAGING_PAGES_ENABLED } from '../config/staging';

/** Rendered for local and preview builds only; noindex and never in the sitemap. */
const STAGING_PATHS = ['/staging/components'];

/**
 * Every indexable path, prerendered to static HTML at build time.
 *
 * Keep in sync with <Routes> in App.tsx. The prerender step fails the build if
 * a path listed here renders the not-found page.
 */
const STATIC_PATHS = [
  '/',
  '/our-solutions',
  '/configure',
  '/case-studies',
  '/how-we-work',
  '/insights',
  '/contact',
  '/security',
  '/how-to-engage',
  '/about',
];

/**
 * The day each static page's own content last changed, for the sitemap's
 * <lastmod>. Never the build date: a page's date moves only when its copy,
 * title, description or layout does. Changes to the shared header, footer and
 * closing band don't count, nor do code-only edits (JSON-LD URL moves, refactors).
 * When you change a page, set its date here. The prerender step fails the
 * build if an indexable page has no date.
 *
 * Dates checked against git history on 2026-12-15:
 */
const STATIC_LASTMOD: Record<string, string> = {
  // Four sections under the hero (stall question, which pod, how pods work, comparison), 2026-12-15
  '/': '2026-12-15',
  // Release definitions, pod table and Specialists section, 2026-12-15
  '/our-solutions': '2026-12-15',
  // Meta title, 2026-10-30
  '/configure': '2026-10-30',
  // Answer block and release definitions; results disclaimer line removed, 2026-12-15
  '/case-studies': '2026-12-15',
  // Unchanged since the redesign steps of 2026-10-26
  '/how-we-work': '2026-10-26',
  // The page's own copy; the newest article's date wins when later (below)
  '/insights': '2026-11-24',
  // Own meta title and description, 2026-10-30
  '/contact': '2026-10-30',
  // Rebuilt from the 2026-11-19 handoff, then FAQ cards, 2026-11-24
  '/how-to-engage': '2026-11-24',
  // Rebuilt from the 2026-11-23 handoff, then structure and FAQ cards, 2026-11-24
  '/security': '2026-11-24',
  // Rebuilt from the 2026-11-23 handoff, 2026-11-24; the new page brings its own date once published
  '/about': ABOUT_PAGE?.updated ?? '2026-11-24',
};

/** The later of two YYYY-MM-DD dates; either may be missing. */
function laterDate(a?: string, b?: string): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return a > b ? a : b;
}

/** The listing shows every article card, so it changes when a post is published. */
function insightsLastmod(): string | undefined {
  const newestPost = PUBLISHED_POSTS.map(post => post.isoDate).filter(Boolean).sort().pop();
  return laterDate(STATIC_LASTMOD['/insights'], newestPost);
}

export interface PrerenderRoute {
  path: string;
  /** ISO 8601 date the content last changed, when known. */
  lastmod?: string;
  /**
   * False for pages that are rendered and reachable but deliberately kept out
   * of the index and the sitemap — an empty category page, for now.
   */
  indexable?: boolean;
}

export function getPrerenderRoutes(): PrerenderRoute[] {
  return [
    ...STATIC_PATHS.map(path => ({
      path,
      lastmod: path === '/insights' ? insightsLastmod() : STATIC_LASTMOD[path],
    })),
    // Menu targets whose content isn't written yet: rendered so a direct visit
    // gets a page, but noindex and left out of the sitemap until they're real.
    ...PLACEHOLDER_PAGES.map(page => ({ path: page.href, indexable: false })),
    ...(STAGING_PAGES_ENABLED ? STAGING_PATHS.map(path => ({ path, indexable: false })) : []),
    // Solution pages rebuilt from their own briefs: indexed, dated
    ...SOLUTION_BRIEFS.filter(page => !NEW_POD_PAGES.some(pod => pod.path === page.path))
      .map(page => ({ path: page.path, lastmod: page.lastmod })),
    // Trust Center, once published
    ...(TRUST_PAGE ? [{ path: TRUST_PAGE.path, lastmod: TRUST_PAGE.updated }] : []),
    // Case study pages, one per published CASE record
    ...PUBLISHED_CASE_PAGES.map(page => ({ path: page.path, lastmod: page.byline.updated })),
    // Engineer pages, one per DEV record published with consent
    ...TEAM_PAGES.map(page => ({ path: page.path, lastmod: page.updated })),
    // New pod pages, once published
    ...NEW_POD_PAGES.map(page => ({ path: page.path, lastmod: page.byline.updated })),
    // The remaining solution pages: noindex until SOLUTION_PAGES_INDEXABLE is set
    ...SOLUTION_PAGE_CONTENT.map(page => ({ path: page.href, indexable: SOLUTION_PAGES_INDEXABLE })),
    // Every published article, from content/blog/ and the CMS, gets its own
    // page and sitemap entry. Placeholder cards are not included: they have no
    // article behind them.
    ...PUBLISHED_POSTS.map(post => ({ path: `/insights/${post.slug}`, lastmod: postLastmod(post) })),
    // Every category gets a page and a sitemap entry, including one with no
    // posts yet: the taxonomy is the site's published structure, so all five
    // are crawlable and self-canonical from the start. lastmod is only set
    // once a category has a post to date it by.
    ...getCategoriesWithCounts(PUBLISHED_POSTS).flatMap(category =>
      Array.from(
        { length: Math.max(1, Math.ceil(category.count / CATEGORY_PAGE_SIZE)) },
        (_, index) => ({
          path: categoryPath(category.slug, index + 1),
          lastmod: category.lastmod,
        })
      )
    ),
  ];
}

export interface PostRedirect {
  from: string;
  to: string;
}

/**
 * Old article URLs of CMS posts whose slug was changed after going live. The
 * prerender step writes these into .htaccess as 301s. A slug that is itself a
 * live article is never redirected away.
 */
export function getPostRedirects(): PostRedirect[] {
  const live = new Set(PUBLISHED_POSTS.map(post => post.slug));
  return PUBLISHED_POSTS.flatMap(post =>
    (post.redirectFrom ?? [])
      .filter(old => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(old) && !live.has(old))
      .map(old => ({ from: `/insights/${old}`, to: `/insights/${post.slug}` }))
  );
}

/** Site-level 301s (src/data/redirects.ts), written into .htaccess at build time. */
export function getSiteRedirects(): SiteRedirect[] {
  return SITE_REDIRECTS;
}
