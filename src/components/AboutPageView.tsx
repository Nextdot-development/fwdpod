/** The new /about, once published. Copy lives in src/content/about-page-source.ts. */
import type { ReactNode } from 'react';
import type { AboutPage } from '../content/about-page-source';
import SEO, { SITE_BASE_URL } from './SEO';
import { h2Class, sectionClass } from './marketing/ui';
import AnswerBlock from './seo/AnswerBlock';
import KeyFactsTable from './seo/KeyFactsTable';
import TeamCard from './seo/TeamCard';
import { ORGANIZATION_REF, WEBSITE_REF } from '../utils/structuredData';

const PAGE_URL = `${SITE_BASE_URL}/about`;
const bodyText = 'max-w-3xl text-base text-[#555555] leading-relaxed';

function Section({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={sectionClass}>
      <h2 id={`${id}-heading`} className={`${h2Class} max-w-3xl`}>{heading}</h2>
      {children}
    </section>
  );
}

export default function AboutPageView({ page }: { page: AboutPage }) {
  const { meta, founder, leads, story, center, partners } = page;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${PAGE_URL}#webpage`,
    'url': PAGE_URL,
    'name': meta.title,
    'description': meta.description,
    'isPartOf': WEBSITE_REF,
    'about': ORGANIZATION_REF,
  };

  return (
    <div className="bg-white animate-page-enter">
      <SEO title={meta.title} description={meta.description} canonical="/about" jsonLd={jsonLd} />

      <section aria-labelledby="about-heading" className="pt-2 pb-12 md:pb-16 space-y-6">
        <h1 id="about-heading" className="max-w-3xl text-4xl md:text-5xl font-display font-medium tracking-tight text-[#0A0A0A] leading-[1.08] text-balance">
          {page.h1}
        </h1>
        <AnswerBlock text={page.answer} />
      </section>

      <Section id="founder" heading={founder.heading}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-center">
          <TeamCard record={founder.record} />
          <p className={bodyText}>{founder.record.summary}</p>
        </div>
      </Section>

      {/* The home page's "Meet the team" link points to /about#team */}
      <Section id="team" heading={leads.heading}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {leads.records.map(dev => <TeamCard key={dev.id} record={dev} />)}
        </div>
      </Section>

      <Section id="story" heading={story.heading}>
        <p className={bodyText}>{story.text}</p>
      </Section>

      <Section id="capability-center" heading={center.heading}>
        <p className="max-w-3xl text-base md:text-lg text-[#0A0A0A] leading-relaxed">{center.answer}</p>
        <KeyFactsTable rows={center.keyFacts} />
      </Section>

      {partners.items.length > 0 && (
        <Section id="partners" heading={partners.heading}>
          <ul className="flex flex-wrap items-center gap-x-3 gap-y-2 text-lg font-display font-medium text-[#0A0A0A]">
            {partners.items.map(({ label, href }, i) => (
              <li key={label} className="flex items-center gap-3">
                {i > 0 && <span className="text-[#555555]" aria-hidden="true">·</span>}
                {/* Without a link only in a local review */}
                {href ? <a href={href} rel="noopener" className="text-[#0066FF] hover:underline">{label}</a> : <span>{label}</span>}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
