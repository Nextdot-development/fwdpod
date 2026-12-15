import { NAV_TARGETS } from './nav-settings';

/**
 * Targets for the call-to-action component (src/components/seo/CallToAction.tsx).
 * They follow the top navigation settings (src/content/nav-settings.ts), so the
 * booking button and the pricing link go to the same place everywhere.
 */
export const CTA_SETTINGS = {
  /** "Book a 30-minute call" button */
  bookCallHref: NAV_TARGETS.bookCall,
  /** "See pricing" link. /how-to-engage until a pricing page is published. */
  pricingHref: NAV_TARGETS.pricing,
};
