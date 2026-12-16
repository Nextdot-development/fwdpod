import { SHOW_UNPUBLISHED } from '../../config/unpublished';
import { isFilled } from './rules';

/** An engineer's round photo, with their full name as alt text. Nothing while the photo is missing. */
export default function PersonPhoto({ photo, name, large = false }: {
  photo: string;
  name: string;
  /** For the top of a page: bigger, and loaded at once. */
  large?: boolean;
}) {
  const px = large ? 112 : 72;
  const size = large ? 'h-[112px] w-[112px]' : 'h-[72px] w-[72px]';
  if (isFilled(photo)) {
    return (
      <img
        src={photo}
        alt={name}
        width={px}
        height={px}
        className={`${size} shrink-0 rounded-full object-cover bg-zinc-100`}
        loading={large ? 'eager' : 'lazy'}
      />
    );
  }
  if (!SHOW_UNPUBLISHED) return null;
  return <span className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[10px] text-[#555555]`}>{photo}</span>;
}
