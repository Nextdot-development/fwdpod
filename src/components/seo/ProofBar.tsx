import { Link } from 'react-router-dom';
import { fail, isFilled } from './rules';

export interface ProofItem {
  /** Site path or absolute URL of the logo image. */
  logo: string;
  /** Shown as text under the logo, and used as the logo's alt text. */
  label: string;
  /** Site path or absolute URL the item links to. */
  href: string;
}

/**
 * Up to 6 proof items (logo, label, link) in a row. An item counts only when
 * all three fields are filled; the bar renders nothing until at least 3 do.
 */
export default function ProofBar({ items, label = 'Proof' }: { items: ProofItem[]; label?: string }) {
  if (items.length > 6) fail('ProofBar', `takes up to 6 items, has ${items.length}`);
  const filled = items.filter(item => isFilled(item.logo) && isFilled(item.label) && isFilled(item.href));
  if (filled.length < 3) return null;

  return (
    <ul data-component="proof-bar" aria-label={label} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {filled.map(item => {
        const content = (
          <>
            <img src={item.logo} alt={item.label} className="h-8 w-auto max-w-full object-contain" loading="lazy" />
            <span className="text-xs text-[#555555] text-center leading-snug">{item.label}</span>
          </>
        );
        const className =
          'flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-zinc-200/85 p-4 hover:border-[#0066FF] transition-colors';
        return (
          <li key={item.label}>
            {item.href.startsWith('/') ? (
              <Link to={item.href} className={className}>{content}</Link>
            ) : (
              <a href={item.href} className={className} rel="noopener">{content}</a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
