/** The Trust Center at /trust. Copy lives in src/content/trust-page-source.ts. */
import type { ReactNode } from 'react';
import { Download } from 'lucide-react';
import type { TrustPage } from '../content/trust-page-source';
import { ORGANIZATION_REF, WEBSITE_REF } from '../utils/structuredData';
import SEO, { SITE_BASE_URL } from './SEO';
import ReviewNote from './marketing/ReviewNote';
import { h2Class, sectionClass } from './marketing/ui';
import AnswerBlock from './seo/AnswerBlock';

const bodyText = 'text-base text-[#555555] leading-relaxed';
const headCell = 'px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-[#555555] font-semibold';

function Section({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={sectionClass}>
      <h2 id={`${id}-heading`} className={`${h2Class} max-w-3xl`}>{heading}</h2>
      {children}
    </section>
  );
}

export default function TrustView({ page }: { page: TrustPage }) {
  const { company, certifications, clientData, documents } = page;
  const files = documents.slots.filter(slot => slot.file);
  const empty = documents.slots.filter(slot => !slot.file);

  const url = `${SITE_BASE_URL}${page.path}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: page.meta.title,
    description: page.meta.description,
    isPartOf: WEBSITE_REF,
    about: ORGANIZATION_REF,
  };

  return (
    <div className="bg-white animate-page-enter">
      <SEO title={page.meta.title} description={page.meta.description} canonical={page.path} breadcrumb={{ links: [], name: 'Trust Center' }} jsonLd={jsonLd} />

      <section aria-labelledby="trust-heading" className="pt-2 pb-12 md:pb-16 space-y-6">
        <h1 id="trust-heading" className="max-w-3xl text-4xl md:text-5xl font-display font-medium tracking-tight text-[#0A0A0A] leading-[1.08] text-balance">
          {page.h1}
        </h1>
        <AnswerBlock text={page.answer} />
      </section>

      <Section id="company" heading={company.heading}>
        <div className={`${bodyText} space-y-2`}>
          {company.lines.map(line => <p key={line}>{line}</p>)}
        </div>
      </Section>

      {certifications.rows.length > 0 && (
        <Section id="certifications" heading={certifications.heading}>
          <div className="overflow-x-auto rounded-2xl border border-zinc-200/85" role="region" aria-labelledby="certifications-heading" tabIndex={0}>
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50">
                <tr>
                  <th scope="col" className={headCell}>Item</th>
                  <th scope="col" className={headCell}>Status</th>
                </tr>
              </thead>
              <tbody>
                {certifications.rows.map(row => (
                  <tr key={row.item} className="border-t border-zinc-200/85">
                    <th scope="row" className="px-5 py-3 font-semibold text-[#0A0A0A] align-top">{row.item}</th>
                    <td className="px-5 py-3 text-[#555555] align-top">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      <Section id="client-data" heading={clientData.heading}>
        <ul className={`${bodyText} max-w-3xl list-disc pl-5 space-y-2`}>
          {clientData.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}
        </ul>
      </Section>

      <Section id="documents" heading={documents.heading}>
        <div>
          {files.length > 0 && (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {files.map(({ label, file }) => (
                <li key={label}>
                  <a href={file!} download className="flex items-center gap-3 border border-zinc-200/85 rounded-2xl p-5 text-sm font-semibold text-[#0066FF] hover:underline">
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {/* Local review only: a build never receives a slot without a file */}
          {empty.map(slot => <ReviewNote key={slot.label} slot={`"${slot.label}" download`} />)}
          <p className={bodyText}>{documents.line}</p>
        </div>
      </Section>
    </div>
  );
}
