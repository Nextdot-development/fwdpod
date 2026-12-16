import { fail, hasMissingFact, mustHide, wordCount } from './rules';

export interface AnswerBlockProps {
  text: string;
  /**
   * Lower word minimum for one approved text that is shorter than 40 words.
   * Leave it out everywhere else; the rule is 40-60 words.
   */
  minWords?: number;
}

/**
 * The page's direct answer: one 40-60 word paragraph, in slightly larger type,
 * placed directly under the H1. No heading above it and no links inside it,
 * so it reads (and is quoted) as one self-contained answer. Plain text only.
 */
export default function AnswerBlock({ text, minWords = 40 }: AnswerBlockProps) {
  if (mustHide(text)) return null;
  const words = wordCount(text);
  // Text with a gap only gets this far in a SHOW_UNPUBLISHED review; its length is checked once filled
  if (!hasMissingFact(text) && (words < minWords || words > 60)) fail('AnswerBlock', `needs ${minWords}-60 words, has ${words}: "${text.slice(0, 60)}..."`);

  return (
    <p data-component="answer-block" className="max-w-3xl text-lg md:text-xl text-[#0A0A0A] leading-relaxed">
      {text}
    </p>
  );
}
