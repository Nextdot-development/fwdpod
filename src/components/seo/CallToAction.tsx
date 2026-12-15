import { Link } from 'react-router-dom';
import { CTA_SETTINGS } from '../../content/cta-settings';
import { trackCtaClick } from '../../utils/analytics';
import { primaryButton } from '../marketing/ui';

/**
 * "Book a 30-minute call" button and "See pricing" link. Their targets are
 * settings in src/content/cta-settings.ts. `source` names the placement in
 * analytics.
 */
export default function CallToAction({ source }: { source: string }) {
  const { bookCallHref, pricingHref } = CTA_SETTINGS;
  return (
    <div data-component="cta" className="flex flex-col sm:flex-row sm:items-center gap-4">
      <Link
        to={bookCallHref}
        onClick={() => trackCtaClick(`Book a 30-minute call (${source})`, bookCallHref)}
        className={primaryButton}
      >
        Book a 30-minute call
      </Link>
      <Link
        to={pricingHref}
        onClick={() => trackCtaClick(`See pricing (${source})`, pricingHref)}
        className="text-sm font-semibold text-[#0066FF] hover:underline text-center sm:text-left"
      >
        See pricing
      </Link>
    </div>
  );
}
