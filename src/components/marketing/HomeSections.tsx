import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import QuestionSection from '../seo/QuestionSection';
import SourcesList from '../seo/SourcesList';
import { HomePeople, HomeResults, HomeStart } from './HomeGatedSections';
import { h2Class, sectionClass } from './ui';
import { HOME_COMPARE, HOME_HOW_PODS_WORK, HOME_STALL, HOME_WHICH_POD } from '../../content/home-sections';

// Same table look as "Start where you are"; scrolls sideways inside its box on narrow screens
const tableWrap = 'overflow-x-auto border border-zinc-200/85 rounded-2xl';
const tableClass = 'w-full text-sm text-left';
const headRow = 'bg-zinc-50 text-[11px] font-mono uppercase tracking-wider text-[#555555]';
const headCell = 'px-5 py-3 font-semibold';
const cell = 'px-5 py-4 align-top';

function PlainSection({ id, heading, children }: { id: string; heading: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={sectionClass}>
      <h2 id={`${id}-heading`} className={`${h2Class} max-w-3xl`}>{heading}</h2>
      {children}
    </section>
  );
}

/** Four sections under the home page hero. Copy: src/content/home-sections.ts. */
export default function HomeSections() {
  return (
    <>
      {/* 1. Why projects stall: question, short answer, body, sources */}
      <QuestionSection id="why-ai-stalls" question={HOME_STALL.question} answer={HOME_STALL.answer}>
        <p>{HOME_STALL.body}</p>
        <SourcesList id="why-ai-stalls-sources" sources={HOME_STALL.sources} embedded />
      </QuestionSection>

      {/* 2. Which pod to start with */}
      <PlainSection id="which-pod" heading={HOME_WHICH_POD.heading}>
        <div className={tableWrap}>
          <table data-component="which-pod-table" className={tableClass}>
            <thead className={headRow}>
              <tr>
                {HOME_WHICH_POD.columns.map(column => (
                  <th key={column} scope="col" className={headCell}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOME_WHICH_POD.rows.map(row => (
                <tr key={row.start} className="border-t border-zinc-200/85">
                  <td className={`${cell} text-[#555555]`}>{row.have}</td>
                  <td className={`${cell} font-medium text-[#0A0A0A]`}>
                    {row.href ? (
                      <Link to={row.href} className="hover:text-[#0066FF] hover:underline">{row.start}</Link>
                    ) : (
                      row.start
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PlainSection>

      <HomePeople />

      {/* 3. How every pod works */}
      <PlainSection id="how-pods-work" heading={HOME_HOW_PODS_WORK.heading}>
        <ul className="max-w-3xl space-y-3">
          {HOME_HOW_PODS_WORK.points.map(point => (
            <li key={point} className="flex gap-2.5 text-base text-[#555555] leading-relaxed">
              <Check className="w-4 h-4 mt-1 text-[#0066FF] shrink-0" aria-hidden="true" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </PlainSection>

      <HomeResults />

      {/* 4. Comparison */}
      <PlainSection id="compare" heading={HOME_COMPARE.heading}>
        <div className={tableWrap}>
          <table data-component="compare-table" className={`${tableClass} min-w-[640px]`}>
            <thead className={headRow}>
              <tr>
                <td className={headCell} />
                {HOME_COMPARE.columns.map(column => (
                  <th key={column} scope="col" className={headCell}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOME_COMPARE.rows.map(row => (
                <tr key={row.label} className="border-t border-zinc-200/85">
                  <th scope="row" className={`${cell} font-medium text-[#0A0A0A]`}>{row.label}</th>
                  {row.values.map((value, i) => (
                    <td key={HOME_COMPARE.columns[i]} className={`${cell} text-[#555555]`}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PlainSection>

      <HomeStart />
    </>
  );
}
