import { Link } from 'react-router-dom';

export interface BreadcrumbTrail {
  /** The page between Solutions and this one, if any. */
  parent?: { label: string; href: string };
  /** This page. */
  name: string;
}

/** Solutions / parent / page name, above the H1 of every solution page. */
export default function SolutionBreadcrumb({ parent, name }: BreadcrumbTrail) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs font-mono uppercase tracking-widest">
      <Link to="/our-solutions" className="text-[#555555] hover:text-[#0066FF]">Solutions</Link>
      {parent && (
        <>
          <span className="text-[#555555]"> / </span>
          <Link to={parent.href} className="text-[#555555] hover:text-[#0066FF]">{parent.label}</Link>
        </>
      )}
      <span className="text-[#555555]"> / </span>
      <span className="text-[#0066FF]" aria-current="page">{name}</span>
    </nav>
  );
}
