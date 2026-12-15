/**
 * TESTIMONIAL records: client quotes, for the testimonial component.
 *
 * A quote shows only when it is both approved (the client signed off the
 * quote and attribution) and published. Every record starts unpublished.
 */
import type { CaseId } from './cases';

export type TestimonialId = `TESTIMONIAL-${string}`;

export interface TestimonialRecord {
  id: TestimonialId;
  quote: string;
  name: string;
  /** The person's job title. */
  title: string;
  company: string;
  linkedin: string | null;
  /** YYYY-MM-DD the quote was given. */
  date: string;
  /** The CASE record this quote is about. */
  relatedCase: CaseId | null;
  /** True only once the client has approved the quote and attribution. */
  approved: boolean;
  published: boolean;
}

export const TESTIMONIALS: TestimonialRecord[] = [];
