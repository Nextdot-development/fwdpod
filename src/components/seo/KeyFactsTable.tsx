import { fail, hasMissingFact, mustHide } from './rules';

export interface KeyFact {
  fact: string;
  value: string;
}

/**
 * A real <table> of 5-8 Fact | Value rows. Rows still holding a [[...]]
 * placeholder are left out; the table hides if fewer than 5 rows remain.
 * On narrow screens the table scrolls sideways inside its own box.
 */
export default function KeyFactsTable({ rows, caption, maxRows = 8 }: {
  rows: KeyFact[];
  caption?: string;
  /** Higher limit for one approved table with more rows. Leave it out everywhere else. */
  maxRows?: number;
}) {
  if (rows.length > maxRows) fail('KeyFactsTable', `takes 5-${maxRows} rows, has ${rows.length}`);
  const complete = rows.filter(row => !mustHide(row));
  if (complete.length < 5) {
    if (complete.length === rows.length) fail('KeyFactsTable', `takes 5-8 rows, has ${rows.length}`);
    return null;
  }
  const label = caption && !hasMissingFact(caption) ? caption : 'Key facts';

  return (
    <div
      data-component="key-facts"
      className="overflow-x-auto rounded-2xl border border-zinc-200/85"
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table className="w-full min-w-[32rem] text-left text-sm">
        <caption className="sr-only">{label}</caption>
        <thead className="bg-zinc-50">
          <tr>
            <th scope="col" className="px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-[#555555] font-semibold">Fact</th>
            <th scope="col" className="px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-[#555555] font-semibold">Value</th>
          </tr>
        </thead>
        <tbody>
          {complete.map(row => (
            <tr key={row.fact} className="border-t border-zinc-200/85">
              <th scope="row" className="px-5 py-3 font-semibold text-[#0A0A0A] align-top">{row.fact}</th>
              <td className="px-5 py-3 text-[#555555] align-top">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
