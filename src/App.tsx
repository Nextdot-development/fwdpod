import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, NavLink, Link, Navigate, useNavigate, useLocation, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  X,
  MoreVertical,
  ChevronDown,
} from 'lucide-react';

import {
  POD_DETAILS,
  PodSKU
} from './data';

import {
  trackPageView,
  trackCtaClick,
  trackNavClick,
  trackManifestoEvent,
  trackPodSpecView,
} from './utils/analytics';
import HomeView from './components/HomeView';
import SolutionsView from './components/SolutionsView';
import ConfigureView from './components/ConfigureView';
import LivePodsView from './components/LivePodsView';
import BlogsView from './components/BlogsView';
import ContactView from './components/ContactView';
import FwdpodLogo from './components/FwdpodLogo';
import { SOLUTION_PAGES, SOLUTION_PAGES_FLAT, STARTING_POINTS, PLACEHOLDER_PAGES } from './data/navigation';
import { NAV_TARGETS, TOP_MENU_ITEMS } from './content/nav-settings';
import { CAPABILITY_PDF_HREF, REGISTERED_COMPANY_LINES, FOUNDER_QUOTE } from './content/footer-facts';
import PlaceholderView from './components/PlaceholderView';
import SolutionPageView from './components/SolutionPageView';
import { SITE_REDIRECTS } from './data/redirects';
import SecurityView from './components/SecurityView';
import HowToEngageView from './components/HowToEngageView';
import SolutionBriefView from './components/SolutionBriefView';
import { SOLUTION_BRIEFS } from './content/solution-briefs';
import PodPageView from './components/PodPageView';
import { NEW_POD_PAGES } from './config/pod-pages';
import CasePageView from './components/CasePageView';
import { PUBLISHED_CASE_PAGES } from './config/case-pages';
import TrustView from './components/TrustView';
import { TRUST_PAGE } from './config/trust-page';
import AboutView from './components/AboutView';
import AboutPageView from './components/AboutPageView';
import { ABOUT_PAGE } from './config/about-page';
import TeamPageView from './components/TeamPageView';
import { TEAM_PAGES } from './config/team-pages';
import { SOLUTION_PAGE_CONTENT } from './content/solution-pages';
import { TIME_TO_START } from './content/business-facts';
import BlogPostView from './components/BlogPostView';
import CategoryView from './components/CategoryView';
import NotFoundView from './components/NotFoundView';
import BookCallBand from './components/marketing/BookCallBand';
import HowWeWorkView from './components/HowWeWorkView';
import StagingComponentsView from './components/StagingComponentsView';
import { STAGING_PAGES_ENABLED } from './config/staging';

// ── Route map — maps legacy page-name strings to URL paths ────────────────────
const ROUTE_MAP: Record<string, string> = {
  home:        '/',
  catalogue:   '/our-solutions',
  configure:   '/configure',
  'live-pods': '/case-studies',
  blogs:       '/insights',
  contact:     '/contact',
};

/**
 * /blog and /blog/<slug> moved to /insights. The server 301s them, so a crawler
 * never reaches this; it only catches in-app navigation to a stale path.
 */
function LegacyBlogRedirect() {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={slug ? `/insights/${slug}` : '/insights'} replace />;
}

/**
 * /catalogue was renamed /our-solutions (Our Solutions). The server 301s it; this catches in-app
 * navigation to the old path, keeping the query, the #pod anchor and any pod
 * passed by a link.
 */
function CatalogueRedirect() {
  const { search, hash, state } = useLocation();
  return <Navigate to={{ pathname: '/our-solutions', search, hash }} state={state} replace />;
}

// ── Shared NavLink className helper ──────────────────────────────────────────
const desktopNavClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap hover:text-[#0A0A0A] transition-colors py-1 ${isActive ? 'text-[#0A0A0A] border-b-2 border-[#0066FF]' : ''}`;

const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap w-full text-left px-4 py-2.5 text-xs transition-all hover:bg-zinc-50 flex items-center justify-between font-medium ${
    isActive ? 'text-[#0066FF] font-semibold bg-zinc-50' : 'text-zinc-700'
  }`;

// Footer Company column. Its own list, so it doesn't change when the top menu
// (src/content/nav-settings.ts) is reordered or relabelled.
const FOOTER_COMPANY_LINKS = [
  { label: 'Book a 30-minute call', href: '/configure' },
  { label: 'Solutions', href: '/our-solutions' },
  { label: 'How to engage', href: '/how-to-engage' },
  { label: 'Case studies', href: '/case-studies' },
  { label: 'How we work', href: '/how-we-work' },
  { label: 'Security', href: '/security' },
  { label: 'About', href: '/about' },
  { label: 'Insights & Blogs', href: '/insights' },
  { label: 'Contact Us', href: '/contact' },
];

const panelHeadingClass = 'block text-[11px] text-[#0066FF] font-mono font-bold uppercase tracking-wider';
const panelLinkClass = 'block py-1 text-[13px] text-[#0A0A0A] hover:text-[#0066FF] transition-colors';

// ── Solutions menu: a two-column panel ───────────────────────────────────────
function SolutionsMenu() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const ref = useRef<HTMLDivElement>(null);
  const isActive = pathname === '/our-solutions' || pathname.startsWith('/solutions/');

  // Close on navigation, outside click and Escape
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const track = (label: string, href: string) => trackNavClick(`Solutions panel: ${label}`, href);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="solutions-panel"
        onClick={() => setOpen(prev => !prev)}
        className={`flex items-center gap-1 ${desktopNavClass({ isActive })}`}
      >
        Solutions
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div
          id="solutions-panel"
          className="absolute left-0 top-full mt-4 w-[600px] bg-white border border-[#0A0A0A]/10 rounded-2xl shadow-xl p-6 z-50 text-left"
        >
          <div className="grid grid-cols-2 gap-8">
            <div>
              <span className={panelHeadingClass}>By engineering layer</span>
              <span className="block text-[11px] text-[#555555] mt-1 mb-3">4 layers + 2 cross-cutting bands</span>
              <ul className="space-y-0.5">
                {SOLUTION_PAGES.map(page => (
                  <li key={page.href}>
                    <Link to={page.href} onClick={() => track(page.label, page.href)} className={panelLinkClass}>
                      {page.label}
                      {page.crossCutting && <span className="text-[11px] text-[#555555]"> (cross-cutting)</span>}
                    </Link>
                    {page.children && (
                      <ul className="pl-4 border-l border-[#0A0A0A]/10 ml-1">
                        {page.children.map(child => (
                          <li key={child.href}>
                            <Link to={child.href} onClick={() => track(child.label, child.href)} className={panelLinkClass}>
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <span className={`${panelHeadingClass} mb-3`}>By starting point</span>
              <ul className="space-y-0.5">
                {STARTING_POINTS.map(point => (
                  <li key={point.label}>
                    <Link to={point.href} onClick={() => track(point.label, point.href)} className={panelLinkClass}>
                      {point.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-[#0A0A0A]/10">
            <Link
              to="/our-solutions"
              onClick={() => track('See all solutions', '/our-solutions')}
              className="text-xs font-semibold text-[#0066FF] hover:underline"
            >
              See all solutions
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedPodId, setSelectedPodId] = useState<string | null>(null);
  const [selectedSKU, setSelectedSKU] = useState<PodSKU | null>(null);
  const [manifestoModal, setManifestoModal] = useState<boolean>(false);
  const [showNotification, setShowNotification] = useState<boolean>(false);
  const [notificationMsg, setNotificationMsg] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Scroll to top on route change, or to the #anchor when the link has one
  // (e.g. /case-studies#healthcare-services from a Solutions card)
  useEffect(() => {
    const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (target) target.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }, [location.pathname]);

  // GA4: fire page_view on every SPA route change
  useEffect(() => {
    trackPageView(location.pathname, location.search);
  }, [location.pathname, location.search]);

  const triggerNotification = (msg: string) => {
    setNotificationMsg(msg);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  // Used by child components that call onNavigate with string names
  const navigateToPage = (pageName: string, preselectedPodId?: string) => {
    if (preselectedPodId) {
      setSelectedPodId(preselectedPodId);
    }
    navigate(ROUTE_MAP[pageName] ?? '/');
  };

  const handleClearPodSelection = () => {
    setSelectedPodId(null);
  };

  const handleOpenSpecSheet = (podId: string) => {
    const matched = POD_DETAILS.find(p => p.id === podId);
    if (matched) {
      setSelectedSKU(matched);
    }
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0A0A0A] font-sans selection:bg-[#0066FF] selection:text-white flex flex-col antialiased">

      {/* ── Main Navigation Header ─────────────────────────────────────────── */}
      {/* Sticky on every page */}
      <header className="sticky top-0 bg-white border-b border-[#0A0A0A]/10 px-4 md:px-8 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16">

          {/* Logo — renders as <a href="/"> for crawlers */}
          <Link
            to="/"
            className="flex items-center select-none group"
            aria-label="Fwdpod — Home"
          >
            <FwdpodLogo size="sm" />
          </Link>

          {/* Desktop nav — all NavLinks render as <a href="..."> */}
          {/* From 1024px (lg); below that the three-dot menu holds the same items.
              Tighter gaps at lg so it fits on one line at 1024px, full spacing from 1280px (xl). */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-3.5 min-[1100px]:gap-5 xl:gap-8 text-xs font-medium text-[#555555]">
            <SolutionsMenu />
            {TOP_MENU_ITEMS.map(item => (
              <NavLink key={item.href} to={item.href} className={desktopNavClass} onClick={() => trackNavClick(item.label, item.href)}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* CTA "Book a 30-minute call": target in src/content/nav-settings.ts */}
          <div className="flex items-center gap-2 relative">
            <NavLink
              to={NAV_TARGETS.bookCall}
              onClick={() => trackCtaClick('Book a 30-minute call (header)', NAV_TARGETS.bookCall)}
              className={({ isActive }) =>
                `whitespace-nowrap bg-[#0066FF] hover:bg-[#0055DD] text-white font-semibold text-xs px-5 py-2.5 transition-all duration-150 rounded-full ${
                  isActive ? 'ring-2 ring-offset-1 ring-[#0066FF]' : ''
                }`
              }
            >
              {/* Shorter label on small screens so the header fits */}
              <span className="hidden sm:inline">Book a 30-minute call</span>
              <span className="sm:hidden">Book a call</span>
            </NavLink>

            {/* Mobile three-dot menu — toggle only, no href needed */}
            <div className="relative lg:hidden z-50">
              <button
                id="mobile-more-menu-btn"
                onClick={() => setMobileMenuOpen(prev => !prev)}
                className={`p-2 flex items-center justify-center border transition-all ${
                  mobileMenuOpen
                    ? 'text-white bg-[#0A0A0A] border-[#0A0A0A]'
                    : 'text-zinc-600 hover:text-black hover:bg-zinc-100 border-zinc-200 bg-white'
                }`}
                title="More Pages"
                aria-label="Toggle menu"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              <AnimatePresence>
                {mobileMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40 bg-transparent cursor-default"
                      onClick={closeMobileMenu}
                    />
                    <motion.div
                      id="mobile-navigation-dropdown"
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.98 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      className="absolute right-0 mt-2.5 w-48 bg-white border border-[#0A0A0A] shadow-2xl z-50 py-1.5 font-sans"
                    >
                      <div className="px-3 py-1 text-[9px] font-mono uppercase text-zinc-400 tracking-wider select-none">
                        Navigation Menu
                      </div>

                      {/* Mobile NavLinks — all render as <a href="..."> */}
                      {[{ label: 'Solutions', href: NAV_TARGETS.solutions }, ...TOP_MENU_ITEMS].map(item => (
                        <NavLink key={item.href} to={item.href} onClick={() => { closeMobileMenu(); trackNavClick(`${item.label} (mobile)`, item.href); }} className={mobileNavClass}>
                          {({ isActive }) => (
                            <>
                              <span>{item.label}</span>
                              {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF]" />}
                            </>
                          )}
                        </NavLink>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>
      </header>

      {/* ── Page routes ────────────────────────────────────────────────────── */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 md:px-8 pt-2 md:pt-4 pb-12">
        {/* Indexable paths are also listed in src/ssr/routes.ts for prerendering — keep both in sync */}
        <Routes>
          <Route path="/" element={<HomeView />} />
          <Route
            path="/our-solutions"
            element={
              <SolutionsView
                selectedPodId={selectedPodId}
                onPreselectPod={setSelectedPodId}
              />
            }
          />
          <Route
            path="/configure"
            element={
              <ConfigureView
                initialPodId={selectedPodId}
                onClearPodSelection={handleClearPodSelection}
              />
            }
          />
          <Route path="/case-studies" element={<LivePodsView />} />
          {/* One page per published CASE record (src/content/case-page-sources.ts) */}
          {PUBLISHED_CASE_PAGES.map(page => (
            <Route key={page.path} path={page.path} element={<CasePageView page={page} />} />
          ))}
          {/* Old URL: the server 301s it; this catches in-app links to it */}
          <Route path="/live-pods" element={<Navigate to="/case-studies" replace />} />
          <Route path="/catalogue" element={<CatalogueRedirect />} />
          <Route path="/how-we-work" element={<HowWeWorkView />} />
          <Route path="/insights" element={<BlogsView />} />
          <Route path="/insights/category/:slug" element={<CategoryView />} />
          <Route path="/insights/category/:slug/page/:page" element={<CategoryView />} />
          <Route path="/insights/:slug" element={<BlogPostView />} />
          <Route path="/blog" element={<LegacyBlogRedirect />} />
          <Route path="/blog/:slug" element={<LegacyBlogRedirect />} />
          <Route
            path="/contact"
            element={
              <ContactView
                onNavigate={navigateToPage}
                triggerNotification={triggerNotification}
              />
            }
          />
          {/* Menu targets not written yet: noindex placeholders (src/data/navigation.ts) */}
          {/* Site 301s (src/data/redirects.ts); the server redirects too, this catches in-app links */}
          {SITE_REDIRECTS.map(r => (
            <Route key={r.from} path={r.from} element={<Navigate to={r.to} replace />} />
          ))}
          <Route path="/security" element={<SecurityView />} />
          {/* Once published (src/content/trust-page-source.ts) */}
          {TRUST_PAGE && <Route path={TRUST_PAGE.path} element={<TrustView page={TRUST_PAGE} />} />}
          <Route path="/how-to-engage" element={<HowToEngageView />} />
          {/* The new page once published (src/content/about-page-source.ts), the current one until then */}
          <Route path="/about" element={ABOUT_PAGE ? <AboutPageView page={ABOUT_PAGE} /> : <AboutView />} />
          {/* One page per DEV record published with consent (src/content/team-page-sources.ts) */}
          {TEAM_PAGES.map(page => (
            <Route key={page.path} path={page.path} element={<TeamPageView page={page} />} />
          ))}
          {/* New pod pages, once published (src/content/pod-page-sources.ts). Listed first, so each wins over the page it replaces */}
          {NEW_POD_PAGES.map(page => (
            <Route key={`pod ${page.path}`} path={page.path} element={<PodPageView page={page} />} />
          ))}
          {/* Solution pages rebuilt from their own briefs (src/content/solution-briefs.ts) */}
          {SOLUTION_BRIEFS.map(page => (
            <Route key={page.path} path={page.path} element={<SolutionBriefView page={page} />} />
          ))}
          {/* The remaining solution pages (src/content/solution-pages.ts) */}
          {SOLUTION_PAGE_CONTENT.map(page => (
            <Route key={page.href} path={page.href} element={<SolutionPageView page={page} />} />
          ))}
          {PLACEHOLDER_PAGES.map(page => (
            <Route key={page.href} path={page.href} element={<PlaceholderView title={page.label} />} />
          ))}
          {/* Staging-only pages: not built in production (src/config/staging.ts) */}
          {STAGING_PAGES_ENABLED && (
            <Route path="/staging/components" element={<StagingComponentsView />} />
          )}
          <Route path="*" element={<NotFoundView />} />
        </Routes>
      </main>

      {/* ── Toast notification ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed bottom-6 right-6 z-50 bg-[#0A0A0A] text-white border border-zinc-800 px-4 py-3 shadow-xl max-w-sm flex items-center gap-3 text-xs rounded-2xl"
          >
            <Check className="w-4 h-4 text-[#0066FF] shrink-0" />
            <p className="flex-1 font-mono font-medium">{notificationMsg}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Spec sheet modal ────────────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedSKU && (
          <div className="fixed inset-0 z-50 bg-[#0A0A0A]/45 flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-white border border-[#0A0A0A] p-6 max-w-lg w-full relative text-[#0A0A0A] space-y-6 rounded-3xl shadow-2xl"
            >
              <button
                onClick={() => setSelectedSKU(null)}
                className="absolute top-4 right-4 p-1.5 hover:bg-[#0A0A0A]/5 border border-transparent text-[#0A0A0A] rounded-full"
                title="Dismiss details"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-2">
                <span className="bg-[#0066FF]/5 text-[#0066FF] text-[8px] tracking-widest font-mono uppercase px-2 py-0.5 rounded">
                  POD SPECIFICATION SUMMARY // ONLINE ACTIVE
                </span>
                <h3 className="text-xl font-medium tracking-tight font-display">
                  {selectedSKU.name} specs
                </h3>
                <p className="text-xs text-[#555555]">
                  {selectedSKU.oneLiner}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-b border-[#0A0A0A]/10 py-4 text-xs font-mono">
                {/* TODO(copy): indicative budget. Pricing is not approved for publication. */}
                <div>
                  <span className="text-[#555555] block text-[9px] uppercase">Execution Cycle</span>
                  <span className="font-semibold text-sm">{selectedSKU.weeks}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-mono uppercase tracking-wider text-[#555555] font-semibold">
                  What is included in this profile:
                </h4>
                <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                  {selectedSKU.includedRoles.map((role, rIdx) => (
                    <div key={rIdx} className="p-2 border border-[#0A0A0A]/10 bg-[#0A0A0A]/5 text-xs font-medium flex justify-between items-center rounded-lg">
                      <span>{role}</span>
                      <span className="text-[8px] font-mono text-[#555555] uppercase">Pre-assembled node</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                {/* Needs to set pod ID state before navigating — button is correct here */}
                <button
                  onClick={() => {
                    trackPodSpecView(selectedSKU.id, 'configure');
                    setSelectedSKU(null);
                    navigateToPage('configure', selectedSKU.id);
                  }}
                  className="bg-[#0066FF] text-white hover:bg-[#0055DD] text-xs font-semibold py-2.5 rounded-full transition-colors text-center"
                >
                  Configure layout
                </button>
                <button
                  onClick={() => setSelectedSKU(null)}
                  className="border border-[#0A0A0A] hover:bg-[#0A0A0A]/5 text-[#0A0A0A] text-xs font-semibold py-2.5 rounded-full transition-colors text-center"
                >
                  Close spec
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Manifesto modal: no longer opened (How we work is a page now); kept for reference ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {manifestoModal && (
          <div className="fixed inset-0 z-50 bg-[#0A0A0A]/75 flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-[#0A0A0A] border border-[#222222] p-6 md:p-8 max-w-2xl w-full relative text-white space-y-6 shadow-2xl rounded-3xl"
            >
              <button
                onClick={() => setManifestoModal(false)}
                className="absolute top-4 right-4 p-1.5 hover:bg-white/10 text-white border border-transparent transition-colors rounded-full"
                title="Dismiss manifesto"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-1">
                <span className="bg-[#0066FF] text-white text-[9px] px-2.5 py-0.5 tracking-wider font-mono uppercase font-bold rounded">
                  FWDPOD MANIFESTO // EXECUTIVE DIRECTORY
                </span>
                <h3 className="text-xl md:text-2xl font-sans font-semibold tracking-tight font-display text-white pt-1">
                  The Fwdpod Execution Manifesto
                </h3>
                <p className="text-[10px] font-mono text-zinc-400 uppercase">
                  Revision 2026 // Active Sourcing Protocol
                </p>
              </div>

              <div className="space-y-6 text-xs sm:text-sm text-zinc-300 leading-relaxed max-h-[380px] overflow-y-auto pr-3 border-t border-b border-zinc-800 py-5 font-sans">
                <div className="space-y-2">
                  <h4 className="font-bold text-white text-sm md:text-base">I. AI Needs Builders, Not Endless Strategy</h4>
                  <p className="text-xs sm:text-sm text-zinc-400">
                    Most companies already know they need AI. The real challenge is execution. Hiring internally takes months, freelancers lack coordination, and traditional consulting teams often stop at recommendations. Fwdpod delivers fully operational AI engineering pods that move directly from idea to deployment.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-white text-sm md:text-base">II. Small Teams Build Faster</h4>
                  <p className="text-xs sm:text-sm text-zinc-400">
                    The best AI systems are rarely built by massive organizations. They are built by focused, high-context teams with clear ownership. Each pod combines engineers, product thinkers, and AI specialists working together toward one measurable outcome — fast iterations, faster launches, and fewer communication gaps.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-white text-sm md:text-base">III. Outcome Over Billable Hours</h4>
                  <p className="text-xs sm:text-sm text-zinc-400">
                    Consultants optimize for timelines and presentations. Pods optimize for shipped products. Every engagement is designed around a fixed mission, fixed scope, and real deliverables. You are not paying for meetings — you are investing in execution.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-white text-sm md:text-base">IV. AI Products Require Cross-Functional Thinking</h4>
                  <p className="text-xs sm:text-sm text-zinc-400">
                    Modern AI systems are more than models. They require infrastructure, UX, backend architecture, evaluation pipelines, integrations, and deployment workflows. Pods bring all required skill sets into one synchronized unit so companies can move without operational friction.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-white text-sm md:text-base">V. Speed Is a Competitive Advantage</h4>
                  <p className="text-xs sm:text-sm text-zinc-400">
                    AI markets move weekly, not yearly. Companies that execute faster learn faster. Fwdpod pods are designed to compress months of hiring, onboarding, and coordination into a launch-ready engineering unit that starts delivering from week one.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-white text-sm md:text-base">VI. Built for Real Deployment</h4>
                  <p className="text-xs sm:text-sm text-zinc-400">
                    We do not build experiments that stay inside presentations. Every pod is focused on production-ready systems — scalable architectures, secure deployments, maintainable codebases, and measurable business impact.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => {
                    trackManifestoEvent('download');
                    triggerNotification("Initiated download sequence for fwd_manifesto_revision_2026.pdf");
                    setManifestoModal(false);
                  }}
                  className="border border-zinc-700 hover:bg-white/5 hover:border-white text-zinc-300 hover:text-white text-xs font-semibold py-2.5 px-6 rounded-full transition-colors"
                >
                  Download complete PDF spec
                </button>
                <button
                  onClick={() => setManifestoModal(false)}
                  className="bg-[#0066FF] hover:bg-[#0055DD] text-white text-xs font-semibold py-2.5 px-6 rounded-full transition-colors"
                >
                  Acknowledge
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Book a call band, above the footer on every page except the two booking pages ── */}
      {!['/contact', '/configure'].includes(location.pathname) && (
        <div className="max-w-7xl w-full mx-auto px-4 md:px-8 pb-14">
          {/* Homepage closing call to action; other pages keep the default heading */}
          <BookCallBand title={location.pathname === '/' ? `Pick one use case. We'll prove it in ${TIME_TO_START}.` : undefined} />
        </div>
      )}

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="bg-white border-t border-[#0A0A0A]/10 py-14 px-4 md:px-8">
        <div className="max-w-7xl mx-auto space-y-12">

          <div className="flex flex-col lg:flex-row justify-between items-start gap-8 text-[#555555]">

            {/* Logo + description */}
            <div className="space-y-4 max-w-sm flex-shrink-0">
              <Link to="/" aria-label="Fwdpod — Home" className="flex items-center select-none">
                <FwdpodLogo size="sm" />
              </Link>
              <p className="text-[13px] leading-relaxed text-[#555555]">
                Assemble a specialized AI engineering pod of 4–6 experts who collaborate from day one to architect, build, and launch your AI product around a single measurable outcome.
              </p>
            </div>

            {/* Footer nav columns — compact spacing */}
            <div className="flex flex-col md:flex-row gap-8 md:gap-6 flex-1">
              {/* Solutions: the seven solution pages */}
              <nav aria-label="Solutions links">
                <span className="block text-[11px] text-[#0066FF] font-mono font-bold uppercase tracking-wider mb-3">Solutions</span>
                <ul className="space-y-2 text-[13px] font-medium text-[#555555]">
                  {SOLUTION_PAGES_FLAT.map(page => (
                    <li key={page.href}>
                      <Link to={page.href} className="hover:text-[#0A0A0A] hover:underline transition-all">{page.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Company: every top-menu page, plus Insights and Contact Us */}
              <nav aria-label="Site navigation links">
                <span className="block text-[11px] text-[#0066FF] font-mono font-bold uppercase tracking-wider mb-3">Company</span>
                <ul className="space-y-2 text-[13px] font-medium text-[#555555]">
                  {FOOTER_COMPANY_LINKS.map(item => (
                    <li key={item.href}>
                      <Link to={item.href} className="hover:text-[#0A0A0A] hover:underline transition-all">{item.label}</Link>
                    </li>
                  ))}
                  {/* Hidden until the file is confirmed (src/content/footer-facts.ts) */}
                  {CAPABILITY_PDF_HREF && (
                    <li>
                      <a href={CAPABILITY_PDF_HREF} download className="hover:text-[#0A0A0A] hover:underline transition-all">
                        Download capability PDF
                      </a>
                    </li>
                  )}
                </ul>
              </nav>
              {/* TODO: role pages column. No role pages exist yet; add them here once they do. */}
            </div>

            {/* Founder note, set off from the nav columns by a divider (text in src/content/footer-facts.ts) */}
            {FOUNDER_QUOTE && (
              <div className="space-y-3 max-w-sm flex-shrink-0 lg:border-l lg:border-[#0A0A0A]/10 lg:pl-8">
                <span className="block text-[11px] text-[#0A0A0A] font-mono font-bold uppercase tracking-wider">A note from the founder</span>
                <div className="space-y-2">
                  <p className="text-[13px] leading-relaxed italic text-[#444444] font-serif">
                    "{FOUNDER_QUOTE.text}"
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#0a0a0a]">— {FOUNDER_QUOTE.attribution}</span>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Registered company details: hidden until confirmed (src/content/footer-facts.ts) */}
          {REGISTERED_COMPANY_LINES && (
            <address className="not-italic text-xs text-[#555555] leading-relaxed">
              {REGISTERED_COMPANY_LINES.map(line => <span key={line} className="block">{line}</span>)}
            </address>
          )}

          <div className="pt-6 border-t border-[#0A0A0A]/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-mono text-[#555555]">
            <span>© 2026 Fwdpod. All rights reserved.</span>
            <span>All enterprise AI operations productised.</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
