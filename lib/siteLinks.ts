/** Builds a page link for the current language. `prefix` is '' for English and '/ar' for Arabic. */
export function localizedHref(prefix: string, path: string | undefined): string {
  if (!path) return '#';
  if (path === '/') return prefix || '/';
  return `${prefix}${path}`;
}
