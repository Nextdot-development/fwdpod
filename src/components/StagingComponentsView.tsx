/**
 * /staging/components: every SEO/GEO component in src/components/seo/ with
 * sample content, for review. Built only when VERCEL_ENV is not "production"
 * (src/config/staging.ts), noindex, and never in the sitemap.
 *
 * The two ownership and replacement FAQ answers are approved copy; everything
 * else here is sample text describing the components, not claims about Fwdpod.
 */
import type { ReactNode } from 'react';
import SEO from './SEO';
import AnswerBlock from './seo/AnswerBlock';
import Byline from './seo/Byline';
import KeyFactsTable from './seo/KeyFactsTable';
import QuestionSection from './seo/QuestionSection';
import FaqBlock from './seo/FaqBlock';
import ProofBar from './seo/ProofBar';
import CaseStudyCard from './seo/CaseStudyCard';
import Testimonial from './seo/Testimonial';
import TeamCard from './seo/TeamCard';
import CallToAction from './seo/CallToAction';
import SourcesList from './seo/SourcesList';
import { emptyCase, emptyDev } from '../content/record-templates';
import type { TestimonialRecord } from '../content/testimonials';

// Sample records for this page only: not in CASES, TESTIMONIALS or DEVS. Made in
// a function, not at the top of the file, so that a production build, which has
// no /staging route, drops this whole file from the JavaScript.
function samples() {
  const SAMPLE_CASE = emptyCase('CASE-SAMPLE', {
    title: 'Sample case study title',
    industry: 'Sample industry',
    weeksToFirstLiveRelease: 6,
    primaryResult: 'Sample primary result, written as one short sentence.',
    published: true,
  });

  const SAMPLE_TESTIMONIAL: TestimonialRecord = {
    id: 'TESTIMONIAL-SAMPLE',
    quote: 'Sample testimonial text. This record is approved, so it is shown.',
    name: 'Sample Name',
    title: 'Sample title',
    company: 'Sample company',
    linkedin: null,
    date: '2026-12-01',
    relatedCase: null,
    approved: true,
    published: true,
  };

  const UNAPPROVED_TESTIMONIAL: TestimonialRecord = {
    ...SAMPLE_TESTIMONIAL,
    id: 'TESTIMONIAL-SAMPLE-UNAPPROVED',
    quote: 'This record is not approved, so this text must not appear.',
    approved: false,
  };

  const SAMPLE_DEV = emptyDev('DEV-SAMPLE', {
    fullName: 'Sample Engineer',
    role: 'Sample role',
    photo: '/favicon.svg',
    slug: 'sample-engineer',
    linkedin: 'https://www.linkedin.com/',
    consentOnFile: true,
    published: true,
  });

  return { SAMPLE_CASE, SAMPLE_TESTIMONIAL, UNAPPROVED_TESTIMONIAL, SAMPLE_DEV };
}

function Demo({ n, name, note, children }: { n: number; name: string; note?: string; children: ReactNode }) {
  return (
    <div className="py-10 border-t border-dashed border-zinc-300 space-y-5">
      <div className="space-y-1">
        <span className="block text-[11px] font-mono uppercase tracking-widest text-[#0066FF]">
          {n}. {name}
        </span>
        {note && <span className="block text-xs text-[#555555]">{note}</span>}
      </div>
      {children}
    </div>
  );
}

export default function StagingComponentsView() {
  const { SAMPLE_CASE, SAMPLE_TESTIMONIAL, UNAPPROVED_TESTIMONIAL, SAMPLE_DEV } = samples();
  return (
    <div className="bg-white">
      <SEO
        title="Staging: SEO components | Fwdpod"
        description="Every reusable SEO component with sample content. Staging only."
        noindex
      />

      <section className="pt-2 pb-8 space-y-5">
        <span className="block text-[11px] font-mono uppercase tracking-widest text-[#0066FF]">
          Staging only. Not built in production.
        </span>
        <h1 className="text-4xl md:text-5xl font-display font-medium tracking-tight text-[#0A0A0A] leading-[1.08]">
          SEO components
        </h1>
        {/* 1. Answer block: directly under the H1 */}
        <AnswerBlock text="This page shows every reusable SEO component with sample content, so each one can be reviewed before it is used on a real page. All of the text is rendered into the page's HTML at build time, and the page is built only for local and preview builds, never for production." />
      </section>

      <Demo n={1} name="Answer block" note="Shown above, directly under the H1: one 40-60 word paragraph, no heading, no links." >
        <p className="text-xs text-[#555555]">See the paragraph under the page title.</p>
      </Demo>

      <Demo n={2} name="Byline strip">
        <Byline
          author={{ name: 'Sample Author', href: '/about' }}
          reviewer={{ name: 'Sample Reviewer', href: '/about' }}
          published="2026-11-24"
          updated="2026-12-13"
        />
        <p className="text-xs text-[#555555]">No author link, and updated on the day it was published:</p>
        <Byline author={{ name: 'Sample Author' }} published="2026-12-13" updated="2026-12-13" />
      </Demo>

      <Demo n={3} name="Key facts table" note="Scrolls sideways on narrow screens.">
        <KeyFactsTable
          caption="Component rules"
          rows={[
            { fact: 'Answer block', value: 'One paragraph of 40-60 words' },
            { fact: 'Question section answer', value: '2-3 sentences' },
            { fact: 'Key facts table', value: '5-8 rows' },
            { fact: 'FAQ block', value: '4-6 questions, with FAQPage JSON-LD' },
            { fact: 'Proof bar', value: 'Up to 6 items, shown from 3' },
            { fact: 'This page', value: 'noindex, not in the sitemap' },
          ]}
        />
      </Demo>

      <Demo n={4} name="Question section">
        <QuestionSection
          id="sample-question"
          question="What does a question section look like?"
          answer="It starts with an H2 written as a question. A short answer of two or three sentences follows directly under it."
        >
          <p>The body of the section comes after the short answer. It can hold any content: paragraphs, lists, tables or other components.</p>
        </QuestionSection>
      </Demo>

      <Demo n={5} name="FAQ block" note="Questions 1 and 2 are approved copy; 3 and 4 are sample text about the component.">
        <FaqBlock
          items={[
            {
              question: 'Who owns the code and IP?',
              answer: 'The client does. Every fwdpod engineer signs an NDA and a full IP assignment before day one.',
            },
            {
              question: 'What happens if an engineer is not the right fit?',
              answer: 'fwdpod replaces them free within 14 days, with a written handover.',
            },
            {
              question: 'Where does the FAQPage JSON-LD come from?',
              answer: 'It is generated from the same questions and answers shown on the page, so the two always match.',
            },
            {
              question: 'How many questions can the FAQ block hold?',
              answer: 'Between four and six. The build fails outside that range.',
            },
          ]}
        />
      </Demo>

      <Demo n={6} name="Proof bar" note="Three filled items, so it shows. A second bar below has two and renders nothing.">
        <ProofBar
          label="Sample proof"
          items={[
            { logo: '/favicon.svg', label: 'Sample proof one', href: '/case-studies' },
            { logo: '/favicon.svg', label: 'Sample proof two', href: '/security' },
            { logo: '/favicon.svg', label: 'Sample proof three', href: '/about' },
            { logo: '', label: 'Unfilled item (no logo), not shown', href: '/about' },
          ]}
        />
        <ProofBar
          items={[
            { logo: '/favicon.svg', label: 'Hidden bar item one', href: '/about' },
            { logo: '/favicon.svg', label: 'Hidden bar item two', href: '/about' },
          ]}
        />
      </Demo>

      <Demo n={7} name="Case study card">
        <div className="max-w-xl">
          <CaseStudyCard record={SAMPLE_CASE} />
        </div>
      </Demo>

      <Demo n={8} name="Testimonial" note="An approved record shows; an unapproved one below renders nothing.">
        <Testimonial record={SAMPLE_TESTIMONIAL} />
        <Testimonial record={UNAPPROVED_TESTIMONIAL} />
      </Demo>

      <Demo n={9} name="Team card" note="Links to /team/sample-engineer (a sample record, so it has no page).">
        <div className="max-w-md">
          <TeamCard record={SAMPLE_DEV} />
        </div>
      </Demo>

      <Demo n={10} name="Call to action">
        <CallToAction source="staging components" />
      </Demo>

      <Demo n={11} name="Sources list" note="Goes at the end of a page.">
        <SourcesList
          sources={[
            { label: 'Google Search Central: FAQPage structured data', url: 'https://developers.google.com/search/docs/appearance/structured-data/faqpage' },
            { label: 'Sitemaps protocol', url: 'https://www.sitemaps.org/protocol.html' },
            { label: 'IndexNow documentation', url: 'https://www.indexnow.org/documentation' },
          ]}
        />
      </Demo>
    </div>
  );
}
