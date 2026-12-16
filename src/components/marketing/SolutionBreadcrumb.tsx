import type { Trail } from '../../utils/structuredData';
import Breadcrumb from './Breadcrumb';

export interface BreadcrumbTrail {
  /** The page between Solutions and this one, if any. */
  parent?: { label: string; href: string };
  /** This page. */
  name: string;
}

/** Solutions / parent / page name: shown on the page, and passed to <SEO breadcrumb>. */
export function solutionTrail({ parent, name }: BreadcrumbTrail): Trail {
  const solutions = { label: 'Solutions', href: '/our-solutions' };
  return { links: parent ? [solutions, parent] : [solutions], name };
}

/** Above the H1 of every solution page. */
export default function SolutionBreadcrumb(trail: BreadcrumbTrail) {
  return <Breadcrumb {...solutionTrail(trail)} />;
}
