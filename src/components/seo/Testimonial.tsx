import type { TestimonialRecord } from '../../content/records';
import { hasMissingFact } from './rules';

/** A client quote from a TESTIMONIAL record. Renders nothing unless approved. */
export default function Testimonial({ record }: { record: TestimonialRecord }) {
  if (!record.approved || hasMissingFact(record)) return null;

  return (
    <figure data-component="testimonial" className="max-w-3xl border-l-2 border-[#0066FF] pl-6 space-y-3">
      <blockquote className="text-lg text-[#0A0A0A] leading-relaxed">
        <p>&ldquo;{record.quote}&rdquo;</p>
      </blockquote>
      <figcaption className="text-sm text-[#555555]">
        <span className="font-semibold text-[#0A0A0A]">{record.name}</span>, {record.role}, {record.company}
      </figcaption>
    </figure>
  );
}
