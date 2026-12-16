import type { DevRecord } from './devs';

/**
 * The address of an engineer's page, used by the page and by every link to it.
 * A record with no slug yet is at /team/<id>, e.g. /team/dev-00; that only
 * happens in a local review, since a published record must have a slug.
 */
export function teamPath({ id, slug }: Pick<DevRecord, 'id' | 'slug'>): string {
  return `/team/${/\[{2}/.test(slug) ? id.toLowerCase() : slug}`;
}
