import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { HOME_GATED } from '../../config/home-gated';
import { SHOW_UNPUBLISHED } from '../../config/unpublished';
import { CTA_SETTINGS } from '../../content/cta-settings';
import { trackCtaClick } from '../../utils/analytics';
import AnswerBlock from '../seo/AnswerBlock';
import CallToAction from '../seo/CallToAction';
import CaseStudyCard from '../seo/CaseStudyCard';
import FaqBlock from '../seo/FaqBlock';
import ProofBar from '../seo/ProofBar';
import TeamCard from '../seo/TeamCard';
import { card, h2Class, sectionClass } from './ui';

// Each renders nothing until its section in src/content/home-gated-sections.ts
// is published, or SHOW_UNPUBLISHED=1 is set locally.

const textLink = 'text-sm font-semibold text-[#0066FF] hover:underline self-start';

/** The new hero, or `current` while it is unpublished. `visual` is the pod diagram. */
export function HomeHero({ current, visual }: { current: ReactNode; visual: ReactNode }) {
  const { hero } = HOME_GATED;
  if (!hero) return current;
  return (
    <section className="py-8 lg:pb-16 space-y-10" aria-labelledby="hero-heading">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16 items-center">
        <div className="lg:col-span-7 space-y-6">
          <h1 id="hero-heading" className="text-4xl sm:text-5xl font-display font-medium tracking-tight text-[#0A0A0A] leading-[1.10] text-balance">
            {hero.heading}
          </h1>
          <AnswerBlock text={hero.answer} />
          <p className="text-base text-[#555555] leading-relaxed">{hero.subline}</p>
          <CallToAction source="hero" />
        </div>
        {visual}
      </div>
      <ProofBar items={hero.proof} />
      {SHOW_UNPUBLISHED && hero.proof.length < 3 && (
        <p className="border border-dashed border-zinc-300 rounded-2xl p-4 text-xs text-[#555555]">
          Review note: the proof bar goes here. It needs at least 3 items (logo, label, link) and has {hero.proof.length}.
        </p>
      )}
    </section>
  );
}

export function HomePeople() {
  const { people } = HOME_GATED;
  if (!people) return null;
  return (
    <section id="people" aria-labelledby="people-heading" className={sectionClass}>
      <div className="space-y-4 max-w-3xl">
        <h2 id="people-heading" className={h2Class}>{people.heading}</h2>
        <p className="text-base md:text-lg text-[#0A0A0A] leading-relaxed">{people.answer}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {people.team.map(dev => <TeamCard key={dev.id} record={dev} />)}
      </div>
      <Link to={people.link.href} className={textLink}>{people.link.label}</Link>
    </section>
  );
}

export function HomeResults() {
  const { results } = HOME_GATED;
  if (!results) return null;
  return (
    <section id="results" aria-labelledby="results-heading" className={sectionClass}>
      <h2 id="results-heading" className={`${h2Class} max-w-3xl`}>{results.heading}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {results.cases.map(record => <CaseStudyCard key={record.id} record={record} />)}
      </div>
    </section>
  );
}

export function HomeStart() {
  const { start } = HOME_GATED;
  if (!start) return null;
  return (
    <section id="how-to-start" aria-labelledby="how-to-start-heading" className={sectionClass}>
      <h2 id="how-to-start-heading" className={`${h2Class} max-w-3xl`}>{start.heading}</h2>
      <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {start.steps.map(step => (
          <li key={step.name} className={`${card} text-base text-[#555555] leading-relaxed`}>
            <strong className="font-semibold text-[#0A0A0A]">{step.name}:</strong> {step.text}
          </li>
        ))}
      </ul>
      <Link
        to={CTA_SETTINGS.pricingHref}
        onClick={() => trackCtaClick('See pricing (home start)', CTA_SETTINGS.pricingHref)}
        className={textLink}
      >
        {start.linkLabel}
      </Link>
    </section>
  );
}

export function HomeFaq() {
  return HOME_GATED.faq && <FaqBlock items={HOME_GATED.faq.items} />;
}
