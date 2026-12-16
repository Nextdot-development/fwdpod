/**
 * The case study page template. Order: breadcrumb, H1, answer block, byline, key facts,
 * problem, what was built, what made it hard, testimonial, call to action.
 * Built from a CASE record by src/content/case-page-sources.ts.
 */
import type { CasePage } from '../content/case-page-sources';
import { authorJsonLd, ORGANIZATION_REF } from '../utils/structuredData';
import SEO, { SITE_BASE_URL } from './SEO';
import Breadcrumb from './marketing/Breadcrumb';
import ReviewNote from './marketing/ReviewNote';
import { h2Class, sectionClass } from './marketing/ui';
import AnswerBlock from './seo/AnswerBlock';
import Byline from './seo/Byline';
import CallToAction from './seo/CallToAction';
import KeyFactsTable from './seo/KeyFactsTable';
import Testimonial from './seo/Testimonial';

export default function CasePageView({ page }: { page: CasePage }) {
  const trail = { links: [{ label: 'Case studies', href: '/case-studies' }], name: page.h1 };
  const url = `${SITE_BASE_URL}${page.path}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: page.h1,
    description: page.answer,
    author: authorJsonLd(page.byline.author),
    publisher: ORGANIZATION_REF,
    datePublished: page.byline.published,
    dateModified: page.byline.updated,
    mainEntityOfPage: url,
    url,
  };
  return (
    <div className="bg-white animate-page-enter">
      <SEO title={`${page.h1} | Fwdpod`} description={page.metaDescription} canonical={page.path} breadcrumb={trail} jsonLd={jsonLd} />

      <section aria-labelledby="case-heading" className="pt-2 pb-12 md:pb-16 space-y-6">
        <Breadcrumb {...trail} />
        <h1 id="case-heading" className="max-w-3xl text-4xl md:text-5xl font-display font-medium tracking-tight text-[#0A0A0A] leading-[1.08] text-balance">
          {page.h1}
        </h1>
        <AnswerBlock text={page.answer} />
        <Byline {...page.byline} />
        {/* This page's set list of facts is one longer than the usual 8 */}
        <KeyFactsTable rows={page.keyFacts} maxRows={9} />
      </section>

      {page.sections.map(section => (
        <section key={section.id} aria-labelledby={`${section.id}-heading`} className={sectionClass}>
          <div className="space-y-4 max-w-3xl">
            <h2 id={`${section.id}-heading`} className={h2Class}>{section.heading}</h2>
            {/* A blank line in the record starts a new paragraph */}
            {section.text.split(/\n\s*\n/).map(paragraph => (
              <p key={paragraph} className="text-base md:text-lg text-[#0A0A0A] leading-relaxed">{paragraph}</p>
            ))}
          </div>
        </section>
      ))}

      {page.testimonial
        ? <section aria-label="Testimonial" className="py-6"><Testimonial record={page.testimonial} /></section>
        : <ReviewNote slot="testimonial" />}

      <section aria-label="Next step" className="py-12 md:py-16">
        <CallToAction source={`case page ${page.path}`} />
      </section>
    </div>
  );
}
