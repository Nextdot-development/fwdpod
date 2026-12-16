/**
 * Rules shared by the SEO/GEO components in this folder.
 *
 * Missing facts: any text written like [[...]] is a fact still to be
 * confirmed. A component never shows it: the item, or the whole component,
 * renders nothing until the text is filled in.
 *
 * Shape rules (word counts, row counts): when the content is complete but the
 * wrong shape, the component throws. Every page is rendered at build time, so
 * the build fails and names the problem instead of publishing it.
 */
import { SHOW_UNPUBLISHED } from '../../config/unpublished';

// Written so that this file puts no literal double bracket in the public JavaScript
const GAP = /\[{2}/;

/** True when any of the values still holds a [[...]] placeholder. */
export function hasMissingFact(...values: unknown[]): boolean {
  return values.some(value => {
    if (typeof value === 'string') return GAP.test(value);
    if (Array.isArray(value)) return hasMissingFact(...value);
    if (value && typeof value === 'object') return hasMissingFact(...Object.values(value));
    return false;
  });
}

/** True when a component must hide: a fact is missing and this isn't a SHOW_UNPUBLISHED review. */
export function mustHide(...values: unknown[]): boolean {
  return !SHOW_UNPUBLISHED && hasMissingFact(...values);
}

/** True when the value is a non-empty string with no [[...]] placeholder. */
export function isFilled(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '' && !hasMissingFact(value);
}

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Sentences end in . ! or ? followed by a space or the end of the text. */
export function sentenceCount(text: string): number {
  return text.trim().split(/(?<=[.!?])\s+/).filter(Boolean).length;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * "2026-12-13" -> "13 December 2026". Done by hand rather than with
 * toLocaleDateString so the server and the browser always print the same text.
 */
export function formatLongDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) throw new Error(`Date ${JSON.stringify(isoDate)} is not YYYY-MM-DD`);
  const [, year, month, day] = match;
  const monthName = MONTHS[Number(month) - 1];
  if (!monthName || Number(day) < 1 || Number(day) > 31) {
    throw new Error(`Date ${JSON.stringify(isoDate)} is not a real date`);
  }
  return `${Number(day)} ${monthName} ${year}`;
}

/** Fails the build with a message that names the component. */
export function fail(component: string, message: string): never {
  throw new Error(`${component}: ${message}`);
}
