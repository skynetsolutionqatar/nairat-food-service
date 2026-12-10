import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function listPageFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listPageFiles(fullPath);
    return /^(page|layout)\.tsx$/.test(entry.name) ? [fullPath] : [];
  });
}

test('no page or layout sets its own revalidate timer; the shared content timer governs', () => {
  const offenders = listPageFiles('app').filter((file) =>
    /export const revalidate\s*=/.test(fs.readFileSync(file, 'utf-8')),
  );
  assert.deepEqual(offenders, []);
});

test('the server client never reads through the Sanity CDN, even in production without a token', () => {
  const output = execFileSync(
    'npx',
    ['tsx', '-e', "import { client } from './sanity/lib/client'; console.log(client.config().useCdn);"],
    { env: { ...process.env, NODE_ENV: 'production', SANITY_API_READ_TOKEN: '' }, encoding: 'utf-8' },
  );
  assert.equal(output.trim().split('\n').pop(), 'false');
});
