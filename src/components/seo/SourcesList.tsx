import { useLocation } from 'react-router-dom';
import { h2Class, sectionClass } from '../marketing/ui';
import { hasMissingFact, isFilled } from './rules';

export interface Source {
  label: string;
  url: string;
}

/**
 * The page's sources, at the end of the page: each label with its URL, the
 * URL a link that opens in a new tab.
 *
 * Under /insights/ the URL stays plain text: articles don't link off
 * fwdpod.com, and the build fails on an external link there
 * (scripts/prerender.mjs). A written-out URL still names the source.
 */
export default function SourcesList({
  sources,
  id = 'sources',
  embedded = false,
}: {
  sources: Source[];
  id?: string;
  /**
   * Inside another section (sources for that section's figures): an H3 and no
   * section padding. Off: the page's own Sources section with an H2.
   */
  embedded?: boolean;
}) {
  const { pathname } = useLocation();
  const complete = sources.filter(source => isFilled(source.label) && isFilled(source.url) && !hasMissingFact(source));
  if (complete.length === 0) return null;
  const linkUrls = !pathname.startsWith('/insights/');
  const Wrapper = embedded ? 'div' : 'section';
  const Heading = embedded ? 'h3' : 'h2';

  return (
    <Wrapper data-component="sources" aria-labelledby={`${id}-heading`} className={embedded ? 'space-y-3' : sectionClass}>
      <Heading
        id={`${id}-heading`}
        className={embedded ? 'text-[11px] font-mono uppercase tracking-wider text-[#555555] font-semibold' : h2Class}
      >
        Sources
      </Heading>
      <ol className="max-w-3xl list-decimal pl-5 space-y-2 text-sm text-[#555555] leading-relaxed">
        {complete.map(source => (
          <li key={source.url}>
            <span className="text-[#0A0A0A]">{source.label}</span>
            {': '}
            <cite className="not-italic break-all">
              {linkUrls ? (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0066FF] hover:underline underline-offset-2"
                >
                  {source.url}
                </a>
              ) : (
                source.url
              )}
            </cite>
          </li>
        ))}
      </ol>
    </Wrapper>
  );
}
