/**
 * The engineer page template. Order: breadcrumb, photo, H1, role and base, summary, key facts,
 * certifications, systems shipped, public work, links, call to action.
 * Built from a DEV record by src/content/team-page-sources.ts.
 */
import type { ReactNode } from 'react';
import type { TeamPage } from '../content/team-page-sources';
import { ORGANIZATION_REF } from '../utils/structuredData';
import SEO, { SITE_BASE_URL } from './SEO';
import Breadcrumb from './marketing/Breadcrumb';
import ReviewNote from './marketing/ReviewNote';
import { h2Class, sectionClass } from './marketing/ui';
import CallToAction from './seo/CallToAction';
import CaseStudyCard from './seo/CaseStudyCard';
import KeyFactsTable from './seo/KeyFactsTable';
import PersonPhoto from './seo/PersonPhoto';
import { isFilled } from './seo/rules';

const linkClass = 'text-base font-semibold text-[#0066FF] hover:underline';

function Section({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={sectionClass}>
      <h2 id={`${id}-heading`} className={h2Class}>{heading}</h2>
      {children}
    </section>
  );
}

export default function TeamPageView({ page }: { page: TeamPage }) {
  const { fullName, certifications, cases, publicWork, linkedin, github } = page;
  const trail = { links: [{ label: 'About', href: '/about#team' }], name: fullName };
  const url = `${SITE_BASE_URL}${page.path}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${url}#person`,
    name: fullName,
    jobTitle: page.role,
    image: isFilled(page.photo) ? new URL(page.photo, SITE_BASE_URL).href : undefined,
    url,
    sameAs: [linkedin, github],
    worksFor: ORGANIZATION_REF,
  };
  return (
    <div className="bg-white animate-page-enter">
      <SEO title={page.meta.title} description={page.meta.description} canonical={page.path} breadcrumb={trail} jsonLd={jsonLd} />

      <section aria-labelledby="person-heading" className="pt-2 pb-12 md:pb-16 space-y-6">
        <Breadcrumb {...trail} />
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6">
          <PersonPhoto photo={page.photo} name={fullName} large />
          <div className="space-y-3">
            <h1 id="person-heading" className="max-w-3xl text-4xl md:text-5xl font-display font-medium tracking-tight text-[#0A0A0A] leading-[1.08] text-balance">
              {fullName}
            </h1>
            <p className="text-base text-[#555555]">{`${page.role} · Based at ${page.basedAt}`}</p>
          </div>
        </div>
        <p className="max-w-3xl text-base md:text-lg text-[#0A0A0A] leading-relaxed">{page.summary}</p>
        <KeyFactsTable rows={page.keyFacts} />
      </section>

      {certifications.length > 0 ? (
        <Section id="certifications" heading="Certifications">
          <ul className="space-y-2">
            {certifications.map(({ label, url }) => (
              <li key={label}><a href={url} target="_blank" rel="noopener noreferrer" className={linkClass}>{label}</a></li>
            ))}
          </ul>
        </Section>
      ) : <ReviewNote slot="certifications list" />}

      {cases.length > 0 ? (
        <Section id="systems-shipped" heading="Systems shipped">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cases.map(record => <CaseStudyCard key={record.id} record={record} />)}
          </div>
        </Section>
      ) : <ReviewNote slot="systems shipped section (case study cards)" />}

      {publicWork.length > 0 ? (
        <Section id="public-work" heading="Public work">
          <ul className="space-y-2">
            {publicWork.map(({ label, url }) => <li key={label}><a href={url} rel="noopener" className={linkClass}>{label}</a></li>)}
          </ul>
        </Section>
      ) : <ReviewNote slot="public work list" />}

      <Section id="links" heading="Links">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li><a href={linkedin} rel="noopener" className={linkClass}>LinkedIn</a></li>
          {github && <li><a href={github} rel="noopener" className={linkClass}>GitHub</a></li>}
        </ul>
      </Section>

      <section aria-label="Next step" className="py-12 md:py-16">
        <CallToAction source={`team page ${page.path}`} />
      </section>
    </div>
  );
}
