import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import type { Trail } from '../../utils/structuredData';

/** The links above this page, then this page's own name, above the H1. Pass the same trail to <SEO breadcrumb>. */
export default function Breadcrumb({ links, name }: Trail) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs font-mono uppercase tracking-widest">
      {links.map(link => (
        <Fragment key={link.href}>
          <Link to={link.href} className="text-[#555555] hover:text-[#0066FF]">{link.label}</Link>
          <span className="text-[#555555]"> / </span>
        </Fragment>
      ))}
      <span className="text-[#0066FF]" aria-current="page">{name}</span>
    </nav>
  );
}
