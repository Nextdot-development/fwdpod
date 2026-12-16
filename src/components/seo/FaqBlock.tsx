import { h2Class, sectionClass } from '../marketing/ui';
import { fail, hasMissingFact, mustHide } from './rules';

export interface FaqItem {
  question: string;
  answer: string;
}

/** FAQPage JSON-LD built from exactly the questions and answers shown. */
export function faqPageJsonLd(items: FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

/** The FAQPage script for the questions a page shows. A pair with a gap stays out of it. */
export function FaqJsonLd({ items }: { items: FaqItem[] }) {
  const complete = items.filter(item => !hasMissingFact(item) && item.question.trim() && item.answer.trim());
  if (!complete.length) return null;
  // '<' escaped so no answer text can close the script tag
  const jsonLd = JSON.stringify(faqPageJsonLd(complete)).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />;
}

/**
 * 4-6 questions and answers, all visible (nothing to click open), followed by
 * FAQPage JSON-LD generated from the same fields, so the schema can never say
 * something the page doesn't. Use one FAQ block per page.
 *
 * Pairs still holding a [[...]] placeholder are left out of both; the block
 * hides if fewer than 4 remain.
 */
export default function FaqBlock({
  items,
  id = 'faq',
  title = 'Frequently asked questions',
}: {
  items: FaqItem[];
  id?: string;
  title?: string;
}) {
  if (items.length > 6) fail('FaqBlock', `takes 4-6 questions, has ${items.length}`);
  const complete = items.filter(item => !mustHide(item) && item.question.trim() && item.answer.trim());
  if (complete.length < 4) {
    if (complete.length === items.length) fail('FaqBlock', `takes 4-6 questions, has ${items.length}`);
    return null;
  }

  return (
    <section data-component="faq" aria-labelledby={`${id}-heading`} className={sectionClass}>
      <h2 id={`${id}-heading`} className={h2Class}>{title}</h2>
      <div className="max-w-3xl divide-y divide-zinc-200/85 border-y border-zinc-200/85">
        {complete.map(item => (
          <div key={item.question} className="py-5 space-y-2">
            <h3 className="text-base font-semibold text-[#0A0A0A]">{item.question}</h3>
            <p className="text-base text-[#555555] leading-relaxed">{item.answer}</p>
          </div>
        ))}
      </div>
      {/* A pair with a gap only gets this far in a SHOW_UNPUBLISHED review; it stays out of the schema. */}
      <FaqJsonLd items={complete} />
    </section>
  );
}
