import { Link } from 'react-router-dom';
import { fail, hasMissingFact } from './seo/rules';
import {
  POD_TABLE_HEADINGS,
  POD_TABLE_ROWS,
  POD_TABLE_SETTINGS,
  type PodTableRow,
} from '../content/pod-table';

type Column = Exclude<keyof PodTableRow, 'pod' | 'href'>;

/** Columns after the pod name. "First live release" only when its setting is on. */
export function podTableColumns(showFirstLiveRelease = POD_TABLE_SETTINGS.showFirstLiveRelease): Column[] {
  return [
    'people',
    'startHereIf',
    ...(showFirstLiveRelease ? (['firstLiveRelease'] as const) : []),
    'fullProduction',
    'measuredAgainst',
  ];
}

/**
 * The pod comparison table: a real <table>, the pod name as each row's header.
 * A shown cell that is null or still holds "[[...]]" fails the build rather than publish it.
 */
export default function PodTable({
  rows = POD_TABLE_ROWS,
  showFirstLiveRelease = POD_TABLE_SETTINGS.showFirstLiveRelease,
}: {
  rows?: PodTableRow[];
  showFirstLiveRelease?: boolean;
}) {
  const columns = podTableColumns(showFirstLiveRelease);
  for (const row of rows) {
    const shown = [row.pod, ...columns.map(column => row[column])];
    if (shown.includes(null) || hasMissingFact(...shown)) fail('PodTable', `"${row.pod}" has a missing fact in a shown column`);
  }

  const cell = 'px-4 py-3 align-top text-sm text-[#555555] leading-relaxed';
  return (
    <div className="overflow-x-auto rounded-2xl border border-zinc-200/85">
      <table data-component="pod-table" className="w-full min-w-[720px] text-left border-collapse">
        <thead className="bg-zinc-50">
          <tr>
            {(['pod', ...columns] as const).map(column => (
              <th
                key={column}
                scope="col"
                className="px-4 py-3 text-[10px] font-mono uppercase tracking-wider text-[#0066FF] font-semibold align-bottom"
              >
                {POD_TABLE_HEADINGS[column]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.pod} className="border-t border-zinc-100">
              <th scope="row" className="px-4 py-3 align-top text-sm font-semibold text-[#0A0A0A] whitespace-nowrap">
                {row.href ? (
                  <Link to={row.href} className="hover:text-[#0066FF] hover:underline">{row.pod}</Link>
                ) : (
                  row.pod
                )}
              </th>
              {columns.map(column => (
                <td key={column} className={cell}>{row[column]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
