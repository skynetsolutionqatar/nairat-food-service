/**
 * Patches only homePage-singleton.whoWeAreStats. Nothing else is touched.
 * Usage: npx tsx scripts/seed-who-we-are-stats.ts [--dry-run]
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

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'chjf5z1y';
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_AUTH_TOKEN;

const stats = [
  { value: 1200, suffix: '+', suffixAr: '+', labelEn: 'Active fresh fruit and vegetable lines', labelAr: 'أصناف منتجات طازجة' },
  { value: 60, suffix: '+', suffixAr: '+', labelEn: 'Origin countries', labelAr: 'دولة منشأ' },
  { value: 100, suffix: '+', suffixAr: '+', labelEn: 'Retail branches supplied', labelAr: 'فرع تجزئة يتم تزويده' },
  { value: 100, prefix: '~', suffix: ' t', suffixAr: ' طن', labelEn: 'Delivered daily', labelAr: 'يتم تسليمها يومياً' },
].map((s, i) => ({ _key: `who-stat-${i + 1}`, _type: 'whoWeAreStat', ...s }));

async function main() {
  console.log(`Target: ${projectId}/${dataset}`);
  if (process.argv.includes('--dry-run') || !token) {
    console.log('[Dry run] would set homePage-singleton.whoWeAreStats to:');
    console.log(JSON.stringify(stats, null, 2));
    return;
  }
  const client = createClient({ projectId, dataset, token, apiVersion: '2024-01-01', useCdn: false });
  await client.createIfNotExists({ _id: 'homePage-singleton', _type: 'homePage' });
  await client.patch('homePage-singleton').set({ whoWeAreStats: stats }).commit();
  console.log('✓ whoWeAreStats updated');
}

main().catch((e) => { console.error(e); process.exit(1); });
