/**
 * SHOW_UNPUBLISHED=1: a local-only switch that renders items with
 * published: false, [[...]] gaps included, so they can be reviewed.
 *
 *   PowerShell:  $env:SHOW_UNPUBLISHED='1'; npm run dev
 *   Git Bash:    SHOW_UNPUBLISHED=1 npm run dev
 *
 * It works only in the local dev server. Every build ignores it, including a
 * local `npm run build`, and so does anything on Vercel or CI.
 * vite.config.ts reads it once and sets __SHOW_UNPUBLISHED__; code that runs
 * without Vite (node tests) sees false.
 */
export function canShowUnpublished(command: 'serve' | 'build', env: Record<string, string | undefined>): boolean {
  return command === 'serve' && env.SHOW_UNPUBLISHED === '1' && !env.VERCEL && !env.VERCEL_ENV && !env.CI;
}

declare const __SHOW_UNPUBLISHED__: boolean | undefined;

export const SHOW_UNPUBLISHED: boolean =
  typeof __SHOW_UNPUBLISHED__ !== 'undefined' ? __SHOW_UNPUBLISHED__ : false;
