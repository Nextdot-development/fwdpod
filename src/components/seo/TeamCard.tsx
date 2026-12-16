import { Link } from 'react-router-dom';
import type { DevRecord } from '../../content/devs';
import { teamPath } from '../../content/record-templates';
import { card } from '../marketing/ui';
import { SHOW_UNPUBLISHED } from '../../config/unpublished';
import { hasMissingFact, isFilled } from './rules';

/** Photo, name, role and LinkedIn of a DEV record, linking to /team/<slug>. */
export default function TeamCard({ record }: { record: DevRecord }) {
  const { photo, fullName: name, role, slug, linkedin } = record;
  const ready = record.published && record.consentOnFile && !hasMissingFact(photo, name, role, slug, linkedin);
  if (!ready && !SHOW_UNPUBLISHED) return null;
  const href = teamPath(record);

  return (
    <article data-component="team-card" className={`${card} flex items-center gap-5`}>
      {isFilled(photo) ? (
        <img
          src={photo}
          alt={name}
          width={72}
          height={72}
          className="h-[72px] w-[72px] shrink-0 rounded-full object-cover bg-zinc-100"
          loading="lazy"
        />
      ) : (
        // Review only: a published record always has a photo
        <span className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[10px] text-[#555555]">{photo}</span>
      )}
      <div className="space-y-1 min-w-0">
        <h3 className="text-base font-semibold text-[#0A0A0A]">
          <Link to={href} className="hover:text-[#0066FF]">{name}</Link>
        </h3>
        <p className="text-sm text-[#555555]">{role}</p>
        <a href={linkedin} rel="noopener" className="text-xs font-semibold text-[#0066FF] hover:underline">
          LinkedIn<span className="sr-only">: {name}</span>
        </a>
      </div>
    </article>
  );
}
