import { SHOW_UNPUBLISHED } from '../../config/unpublished';

/** Marks an empty slot during a local SHOW_UNPUBLISHED review; never rendered by a build. */
export default function ReviewNote({ slot }: { slot: string }) {
  if (!SHOW_UNPUBLISHED) return null;
  return (
    <p className="my-6 border border-dashed border-zinc-300 rounded-2xl p-4 text-xs text-[#555555]">
      Review note: the {slot} goes here. Nothing is set yet.
    </p>
  );
}
