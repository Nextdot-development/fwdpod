import { RELEASE_DEFINITIONS } from '../content/release-definitions';

/** The two release definitions as short paragraphs (text in src/content/release-definitions.ts). */
export default function ReleaseDefinitions({ className = '' }: { className?: string }) {
  return (
    <div data-component="release-definitions" className={`space-y-2 text-sm text-[#555555] max-w-3xl leading-relaxed ${className}`}>
      <p>{RELEASE_DEFINITIONS.firstLiveRelease}</p>
      <p>{RELEASE_DEFINITIONS.fullProduction}</p>
    </div>
  );
}
