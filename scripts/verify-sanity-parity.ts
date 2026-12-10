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
import { createClient } from '@sanity/client';
import {
  compareDocuments,
  hasFailures,
  type ParityDocument,
  type ParityFinding,
} from '../lib/sanityParity';

loadEnvironmentFile();

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'chjf5z1y';
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
const token = process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN;

function loadEnvironmentFile(): void {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf-8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...rest] = trimmed.split('=');
    if (key && rest.length && !process.env[key.trim()]) process.env[key.trim()] = rest.join('=').trim();
  }
}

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

function fetchPublishedDocuments(): Promise<ParityDocument[]> {
  const client = createClient({
    projectId,
    dataset,
    apiVersion: '2026-02-01',
    useCdn: false,
    perspective: 'published',
    token,
  });
  return client.fetch<ParityDocument[]>('*[!(_type match "system.*") && !(_type match "sanity.*")]');
}

function groupByKind(findings: ParityFinding[]): Map<string, ParityFinding[]> {
  const groups = new Map<string, ParityFinding[]>();
  for (const finding of findings) {
    groups.set(finding.kind, [...(groups.get(finding.kind) ?? []), finding]);
  }
  return groups;
}

function printReport(findings: ParityFinding[], expectedCount: number, actualCount: number): void {
  console.log(`Project ${projectId} / ${dataset}`);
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
  const actual = await fetchPublishedDocuments();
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
