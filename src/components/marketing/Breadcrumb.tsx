import { Fragment } from 'react';
import { Link } from 'react-router-dom';

/** The links above this page, then this page's own name, above the H1. */
export default function Breadcrumb({ links, name }: { links: { label: string; href: string }[]; name: string }) {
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
