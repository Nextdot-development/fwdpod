import type { ReactNode } from 'react';
import { h2Class, sectionClass } from '../marketing/ui';
import { fail, hasMissingFact, sentenceCount } from './rules';

export interface QuestionSectionProps {
  /** Unique on the page; used for the heading's id. */
  id: string;
  /** The H2, written as a question. */
  question: string;
  /** 2-3 sentences, shown right under the question. */
  answer: string;
  /** The rest of the section. */
  children?: ReactNode;
}

/** An H2 question, its short answer directly beneath, then the body. */
export default function QuestionSection({ id, question, answer, children }: QuestionSectionProps) {
  if (hasMissingFact(question, answer)) return null;
  if (!question.trim().endsWith('?')) fail('QuestionSection', `heading must be a question: "${question}"`);
  const sentences = sentenceCount(answer);
  if (sentences < 2 || sentences > 3) {
    fail('QuestionSection', `answer to "${question}" needs 2-3 sentences, has ${sentences}`);
  }

  return (
    <section data-component="question-section" aria-labelledby={`${id}-heading`} className={sectionClass}>
      <div className="space-y-4 max-w-3xl">
        <h2 id={`${id}-heading`} className={h2Class}>{question}</h2>
        <p className="text-base md:text-lg text-[#0A0A0A] leading-relaxed">{answer}</p>
      </div>
      {children && <div className="max-w-3xl space-y-4 text-base text-[#555555] leading-relaxed">{children}</div>}
    </section>
  );
}
