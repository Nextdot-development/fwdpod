import { Link } from 'react-router-dom';
import { formatLongDate, hasMissingFact, isFilled, mustHide } from './rules';

export interface BylinePerson {
  name: string;
  /** Site path (/team/<slug>) or absolute URL. */
  href?: string;
}

export interface BylineProps {
  /** Linked when it has an href, plain text otherwise. */
  author: BylinePerson;
  reviewer?: BylinePerson;
  /** YYYY-MM-DD */
  published: string;
  /** YYYY-MM-DD. Shown unless showUpdated is false; the published date stands in when it is absent. */
  updated?: string;
  /** False: published date only, no "Last updated" (the /insights articles). */
  showUpdated?: boolean;
}

function PersonLink({ person }: { person: BylinePerson }) {
  const className = 'font-semibold text-[#0A0A0A] hover:text-[#0066FF] underline-offset-2 hover:underline';
  if (!person.href) return <span className="font-semibold text-[#0A0A0A]">{person.name}</span>;
  return person.href.startsWith('/') ? (
    <Link to={person.href} className={className}>{person.name}</Link>
  ) : (
    <a href={person.href} className={className} rel="noopener">{person.name}</a>
  );
}

/** Author, optional reviewer, published and last-updated dates, as text. */
export default function Byline({ author, reviewer, published, updated, showUpdated = true }: BylineProps) {
  if (mustHide(author, published, updated)) return null;
  // A missing date only gets this far in a SHOW_UNPUBLISHED review
  const longDate = (date: string) => (hasMissingFact(date) ? date : formatLongDate(date));
  const showReviewer = reviewer && isFilled(reviewer.name) && !hasMissingFact(reviewer);
  const lastUpdated = updated || published;

  return (
    <p data-component="byline" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#555555]">
      <span>By <PersonLink person={author} /></span>
      {showReviewer && <span>Reviewed by <PersonLink person={reviewer} /></span>}
      <span>Published <time dateTime={published}>{longDate(published)}</time></span>
      {showUpdated && <span>Last updated <time dateTime={lastUpdated}>{longDate(lastUpdated)}</time></span>}
    </p>
  );
}
