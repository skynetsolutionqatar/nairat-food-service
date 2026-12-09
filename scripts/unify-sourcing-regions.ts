/**
 * One-off: rewrites old sourcing-region wording inside existing Sanity documents.
 * Only string fields that contain an old phrase are patched.
 * Usage: npx tsx scripts/unify-sourcing-regions.ts [--apply]
 */
import fs from 'fs';
import path from 'path';
import { createClient } from '@sanity/client';

const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf-8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const [key, ...v] = t.split('=');
    if (key && v.length && !process.env[key.trim()]) process.env[key.trim()] = v.join('=').trim();
  }
}

const R: [string, string][] = [
  ['Levant, Gulf, Africa, Asia and beyond', 'Middle East, Africa, Asia and Europe'],
  ['The Levant, Gulf, Africa & Asia', 'The Middle East, Africa, Asia & Europe'],
  ['بلاد الشام، والخليج، وإفريقيا، وآسيا وما وراءها', 'الشرق الأوسط وإفريقيا وآسيا وأوروبا'],
  ['بلاد الشام، والخليج، وإفريقيا وآسيا', 'الشرق الأوسط وإفريقيا وآسيا وأوروبا'],
  ['across Europe, the Middle East and Asia', 'across the Middle East, Africa, Asia and Europe'],
  ['across Europe, Middle East & Asia', 'across the Middle East, Africa, Asia & Europe'],
  ['عبر أوروبا والشرق الأوسط وآسيا', 'عبر الشرق الأوسط وإفريقيا وآسيا وأوروبا'],
];

const apply = process.argv.includes('--apply');
const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_AUTH_TOKEN;
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'chjf5z1y',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  token, apiVersion: '2024-01-01', useCdn: false, perspective: 'raw',
});

function walk(node: unknown, p: string, out: Record<string, string>) {
  if (typeof node === 'string') {
    let n = node;
    for (const [a, b] of R) n = n.split(a).join(b);
    if (n !== node) out[p] = n;
  } else if (Array.isArray(node)) {
    node.forEach((item: any, i) => walk(item, item?._key ? `${p}[_key=="${item._key}"]` : `${p}[${i}]`, out));
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) if (!k.startsWith('_')) walk(v, p ? `${p}.${k}` : k, out);
  }
}

async function main() {
  const docs = await client.fetch<any[]>(`*[!(_type match "system.*")]`);
  for (const doc of docs) {
    const set: Record<string, string> = {};
    walk(doc, '', set);
    const keys = Object.keys(set);
    if (!keys.length) continue;
    console.log(`${doc._id}: ${keys.join(', ')}`);
    if (apply) await client.patch(doc._id).set(set).commit();
  }
  console.log(apply ? 'Applied.' : 'Dry run only. Re-run with --apply.');
}
main().catch((e) => { console.error(e); process.exit(1); });
