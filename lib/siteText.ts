/** Fills the `{year}` placeholder in a copyright line. */
export function renderCopyright(text: string, year: number): string {
  return text.replace('{year}', String(year));
}
