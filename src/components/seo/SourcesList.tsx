import { h2Class, sectionClass } from '../marketing/ui';
import { hasMissingFact, isFilled } from './rules';

export interface Source {
  label: string;
  url: string;
}

/**
 * The page's sources, at the end of the page: each label with its URL.
 *
 * The URL is printed as text, not a link: the site's articles don't link off
 * fwdpod.com (the build fails on an external link in /insights), and a
 * written-out URL still names the source.
 */
export default function SourcesList({ sources, id = 'sources' }: { sources: Source[]; id?: string }) {
  const complete = sources.filter(source => isFilled(source.label) && isFilled(source.url) && !hasMissingFact(source));
  if (complete.length === 0) return null;

  return (
    <section data-component="sources" aria-labelledby={`${id}-heading`} className={sectionClass}>
      <h2 id={`${id}-heading`} className={h2Class}>Sources</h2>
      <ol className="max-w-3xl list-decimal pl-5 space-y-2 text-sm text-[#555555] leading-relaxed">
        {complete.map(source => (
          <li key={source.url}>
            <span className="text-[#0A0A0A]">{source.label}</span>
            {': '}
            <cite className="not-italic break-all">{source.url}</cite>
          </li>
        ))}
      </ol>
    </section>
  );
}
