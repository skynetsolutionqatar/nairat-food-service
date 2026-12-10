/**
 * Lists every `object.field || 'text'` fallback written in the code and says whether Sanity has a
 * value for that field. Read-only.
 *
 * Usage:
 *   pnpm inventory:fallbacks            summary and the fields Sanity lacks
 *   pnpm inventory:fallbacks --all      also list fallbacks that differ from, or equal, Sanity
 */
import fs from 'fs';
import path from 'path';
import {
  classifyFallbacks,
  extractFallbacks,
  indexFieldValues,
  type ClassifiedFallback,
  type FallbackStatus,
} from '../lib/fallbackInventory';
import { describeTarget, fetchPublishedDocuments, loadEnvironmentFile } from './publishedContent';

const SOURCE_DIRECTORIES = ['components', 'app'];
const SOURCE_EXTENSION = /\.tsx?$/;

loadEnvironmentFile();

function listSourceFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listSourceFiles(fullPath);
    return SOURCE_EXTENSION.test(entry.name) && !entry.name.includes('.test.') ? [fullPath] : [];
  });
}

function collectFallbacks() {
  return SOURCE_DIRECTORIES.flatMap(listSourceFiles).flatMap((file) =>
    extractFallbacks(fs.readFileSync(file, 'utf-8'), file),
  );
}

function countBy<T>(items: T[], key: (item: T) => string): Map<string, number> {
  const counts = new Map<string, number>();
  items.forEach((item) => counts.set(key(item), (counts.get(key(item)) ?? 0) + 1));
  return counts;
}

function printItems(title: string, items: ClassifiedFallback[]): void {
  console.log(`\n${title} (${items.length})`);
  for (const item of items) console.log(`  ${item.file}:${item.line}  ${item.field}  "${shorten(item.literal)}"`);
}

function shorten(text: string): string {
  return text.length > 60 ? `${text.slice(0, 57)}...` : text;
}

async function main(): Promise<void> {
  const documents = await fetchPublishedDocuments<unknown>();
  const classified = classifyFallbacks(collectFallbacks(), indexFieldValues(documents));
  const byStatus = (status: FallbackStatus) => classified.filter((item) => item.status === status);

  console.log(`Project ${describeTarget()}`);
  console.log(`Fallbacks found in code: ${classified.length}`);
  for (const status of ['same', 'differs', 'not-in-sanity'] as FallbackStatus[]) {
    console.log(`  ${status}: ${byStatus(status).length}`);
  }
  console.log('\nPer file (not-in-sanity / total):');
  const totals = countBy(classified, (item) => item.file);
  const missing = countBy(byStatus('not-in-sanity'), (item) => item.file);
  [...totals.entries()]
    .sort((a, b) => (missing.get(b[0]) ?? 0) - (missing.get(a[0]) ?? 0))
    .forEach(([file, total]) => console.log(`  ${missing.get(file) ?? 0} / ${total}  ${file}`));

  printItems('NOT IN SANITY: removing the fallback would blank this text', byStatus('not-in-sanity'));
  if (process.argv.includes('--all')) {
    printItems('DIFFERS from Sanity: Sanity wins today', byStatus('differs'));
    printItems('SAME as Sanity: safe to delete', byStatus('same'));
  }
}

main().catch((error) => {
  console.error('Inventory failed to run:', error);
  process.exit(1);
});
