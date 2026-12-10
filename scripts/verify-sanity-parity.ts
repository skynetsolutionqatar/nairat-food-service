/**
 * Checks that Sanity holds everything the local seed would write.
 * Read-only: nothing is written to Sanity.
 *
 * Usage:
 *   pnpm verify:parity
 *
 * Runs `seed-sanity.ts --dry-run --emit <file>`, fetches the published documents and prints a
 * report. Exits with code 1 when a document or field is missing in Sanity.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import {
  compareDocuments,
  hasFailures,
  type ParityDocument,
  type ParityFinding,
} from '../lib/sanityParity';
import { describeTarget, fetchPublishedDocuments, loadEnvironmentFile } from './publishedContent';

loadEnvironmentFile();

function emitExpectedDocuments(): ParityDocument[] {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'parity-'));
  const file = path.join(directory, 'expected.json');
  // Dry run never writes to Sanity, even when a write token is present.
  execFileSync('npx', ['tsx', 'scripts/seed-sanity.ts', '--dry-run', '--emit', file], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const documents = JSON.parse(fs.readFileSync(file, 'utf-8')) as ParityDocument[];
  fs.rmSync(directory, { recursive: true, force: true });
  return documents;
}

function groupByKind(findings: ParityFinding[]): Map<string, ParityFinding[]> {
  const groups = new Map<string, ParityFinding[]>();
  for (const finding of findings) {
    groups.set(finding.kind, [...(groups.get(finding.kind) ?? []), finding]);
  }
  return groups;
}

function printReport(findings: ParityFinding[], expectedCount: number, actualCount: number): void {
  console.log(`Project ${describeTarget()}`);
  console.log(`Seed documents: ${expectedCount}   Published in Sanity: ${actualCount}\n`);
  const groups = groupByKind(findings);
  for (const kind of ['missing-document', 'missing-field', 'duplicate-document', 'differs', 'extra-document']) {
    const items = groups.get(kind) ?? [];
    console.log(`${kind}: ${items.length}`);
    for (const item of items) console.log(`  ${item.documentId}${item.path ? `  ${item.path}` : ''}`);
  }
}

async function main(): Promise<void> {
  const expected = emitExpectedDocuments();
  const actual = await fetchPublishedDocuments<ParityDocument>();
  const findings = compareDocuments(expected, actual);
  printReport(findings, expected.length, actual.length);
  if (hasFailures(findings)) {
    console.log('\nFAIL: missing content or a duplicate singleton document (see above).');
    process.exit(1);
  }
  console.log('\nPASS: Sanity holds everything the local seed has.');
}

main().catch((error) => {
  console.error('Parity check failed to run:', error);
  process.exit(1);
});
