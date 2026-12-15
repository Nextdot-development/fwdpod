import type { CaseRecord } from '../../content/records';
import { card } from '../marketing/ui';
import { hasMissingFact } from './rules';

const label = 'text-[10px] font-mono uppercase tracking-wider text-[#0066FF] block';

/** Title, industry, weeks to first live release and the primary result of a CASE. */
export default function CaseStudyCard({ record }: { record: CaseRecord }) {
  if (!record.published || hasMissingFact(record)) return null;
  const weeks = record.weeksToFirstLiveRelease;

  return (
    <article data-component="case-study-card" className={`${card} space-y-5`}>
      <h3 className="text-xl font-display font-medium text-[#0A0A0A] tracking-tight">{record.title}</h3>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <dt className={label}>Industry</dt>
          <dd className="text-sm text-[#0A0A0A]">{record.industry}</dd>
        </div>
        <div className="space-y-1">
          <dt className={label}>First live release</dt>
          <dd className="text-sm text-[#0A0A0A]">{weeks} {weeks === 1 ? 'week' : 'weeks'}</dd>
        </div>
        <div className="space-y-1 sm:col-span-2">
          <dt className={label}>Result</dt>
          <dd className="text-sm font-semibold text-[#0A0A0A] leading-relaxed">{record.primaryResult}</dd>
        </div>
      </dl>
    </article>
  );
}
