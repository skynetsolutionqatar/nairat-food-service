import { existsSync, readdirSync, readFileSync } from 'node:fs';

/** The pages `pnpm build` pre-rendered: what search engines receive without running JavaScript. */
const BUILT_PAGES = '.next/server/app';

export const skipWithoutBuild = existsSync(BUILT_PAGES) ? false : 'run `pnpm build` first';

/** [file, html] for every page a visitor can be shown; redirects and framework pages are left out. */
export function builtPages(): Array<[string, string]> {
  return readdirSync(BUILT_PAGES, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.html') && !file.startsWith('_'))
    .map((file): [string, string] => [file, readFileSync(`${BUILT_PAGES}/${file}`, 'utf8')])
    // A page that only redirects is answered with a 307; its HTML is never shown.
    .filter(([, html]) => !html.includes('NEXT_REDIRECT'));
}
