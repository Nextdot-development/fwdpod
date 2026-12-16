import Breadcrumb from './Breadcrumb';

export interface BreadcrumbTrail {
  /** The page between Solutions and this one, if any. */
  parent?: { label: string; href: string };
  /** This page. */
  name: string;
}

/** Solutions / parent / page name, above the H1 of every solution page. */
export default function SolutionBreadcrumb({ parent, name }: BreadcrumbTrail) {
  const solutions = { label: 'Solutions', href: '/our-solutions' };
  return <Breadcrumb links={parent ? [solutions, parent] : [solutions]} name={name} />;
}
