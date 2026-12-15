/**
 * Records for the case study card, testimonial and team card components
 * (src/components/seo/). Add real records to the arrays below.
 *
 * Nothing here shows on the site until it is ready:
 *  - a CASE or DEV record shows only with `published: true`;
 *  - a TESTIMONIAL shows only with `approved: true` (the client signed it off);
 *  - any field still written like [[...]] keeps the record hidden.
 */

/** CASE: one client project, for the case study card. */
export interface CaseRecord {
  slug: string;
  title: string;
  industry: string;
  /** Whole weeks from kickoff to the first release in production. */
  weeksToFirstLiveRelease: number;
  /** The one result the card leads with. */
  primaryResult: string;
  published: boolean;
}

/** TESTIMONIAL: a client quote, for the testimonial component. */
export interface TestimonialRecord {
  id: string;
  quote: string;
  name: string;
  role: string;
  company: string;
  /** True only once the client has approved the quote and attribution. */
  approved: boolean;
}

/** DEV: one engineer, for the team card. Their page is /team/<slug>. */
export interface DevRecord {
  slug: string;
  name: string;
  role: string;
  /** Site path or absolute URL of a square photo. */
  photo: string;
  linkedin: string;
  published: boolean;
}

export const CASES: CaseRecord[] = [];
export const TESTIMONIALS: TestimonialRecord[] = [];
export const DEVS: DevRecord[] = [];
