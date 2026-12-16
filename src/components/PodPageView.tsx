/**
 * The pod page template. Order: breadcrumb, H1, answer block, byline, key facts, question
 * sections, case study card, team card (pod lead), FAQ, call to action.
 * Copy lives in src/content/pod-page-sources.ts.
 */
import type { PodPage } from '../content/pod-page-sources';
import { serviceJsonLd } from '../utils/structuredData';
import SEO from './SEO';
import ReviewNote from './marketing/ReviewNote';
import SolutionBreadcrumb, { solutionTrail } from './marketing/SolutionBreadcrumb';
import { h2Class, sectionClass } from './marketing/ui';
import AnswerBlock from './seo/AnswerBlock';
import Byline from './seo/Byline';
import CallToAction from './seo/CallToAction';
import CaseStudyCard from './seo/CaseStudyCard';
import FaqBlock from './seo/FaqBlock';
import KeyFactsTable from './seo/KeyFactsTable';
import TeamCard from './seo/TeamCard';

export default function PodPageView({ page }: { page: PodPage }) {
  return (
    <div className="bg-white animate-page-enter">
      <SEO
        title={page.meta.title}
        description={page.meta.description}
        canonical={page.path}
        breadcrumb={solutionTrail(page.breadcrumb)}
        jsonLd={serviceJsonLd({ path: page.path, name: page.breadcrumb.name, description: page.meta.description })}
      />

      <section aria-labelledby="pod-heading" className="pt-2 pb-12 md:pb-16 space-y-6">
        <SolutionBreadcrumb {...page.breadcrumb} />
        <h1 id="pod-heading" className="max-w-3xl text-4xl md:text-5xl font-display font-medium tracking-tight text-[#0A0A0A] leading-[1.08] text-balance">
          {page.h1}
        </h1>
        <AnswerBlock text={page.answer} />
        <Byline {...page.byline} />
        <KeyFactsTable rows={page.keyFacts} />
      </section>

      {page.sections.map(section => (
        <section key={section.id} aria-labelledby={`${section.id}-heading`} className={sectionClass}>
          <div className="space-y-4 max-w-3xl">
            <h2 id={`${section.id}-heading`} className={h2Class}>{section.heading}</h2>
            {section.answer && <p className="text-base md:text-lg text-[#0A0A0A] leading-relaxed">{section.answer}</p>}
            {section.bullets && (
              <ul className="list-disc pl-5 space-y-2 text-base text-[#555555] leading-relaxed">
                {section.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}
              </ul>
            )}
          </div>
        </section>
      ))}

      {page.caseStudy
        ? <section aria-label="Case study" className="py-6 max-w-xl"><CaseStudyCard record={page.caseStudy} /></section>
        : <ReviewNote slot="case study card" />}
      {page.lead
        ? <section aria-label="Pod lead" className="py-6 max-w-xl"><TeamCard record={page.lead} /></section>
        : <ReviewNote slot="team card (pod lead)" />}
      {page.faqs.length > 0 ? <FaqBlock items={page.faqs} /> : <ReviewNote slot="FAQ block" />}

      <section aria-label="Next step" className="py-12 md:py-16">
        <CallToAction source={`pod page ${page.path}`} />
      </section>
    </div>
  );
}
