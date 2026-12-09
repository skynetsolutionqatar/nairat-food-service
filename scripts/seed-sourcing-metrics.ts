/**
 * Patches only qualityPage-singleton.sourcingMetrics.
 * Usage: npx tsx scripts/seed-sourcing-metrics.ts [--dry-run]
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

const metrics = [
  { icon: 'globe', value: '60+', valueAr: '60+', labelEn: 'Core Origins', labelAr: 'أصول رئيسية' },
  { icon: 'sprout', value: '1,200+', valueAr: '1,200+', labelEn: 'Active Lines', labelAr: 'خطوط نشطة' },
  { icon: 'calendar', value: 'Year-Round', valueAr: 'على مدار العام', labelEn: 'Availability', labelAr: 'التوافر' },
].map((m, i) => ({ _key: `sourcing-metric-${i + 1}`, _type: 'sourcingMetric', ...m }));

async function main() {
  console.log(`Target: ${projectId}/${dataset}`);
  if (process.argv.includes('--dry-run') || !token) {
    console.log('[Dry run]', JSON.stringify(metrics, null, 2));
    return;
  }
  const client = createClient({ projectId, dataset, token, apiVersion: '2024-01-01', useCdn: false });
  await client.createIfNotExists({ _id: 'qualityPage-singleton', _type: 'qualityPage' });
  await client.patch('qualityPage-singleton').set({ sourcingMetrics: metrics }).commit();
  // The Studio edits the draft when one exists, so keep it in sync too.
  await client.patch('drafts.qualityPage-singleton').set({ sourcingMetrics: metrics }).commit().catch(() => undefined);
  console.log('✓ sourcingMetrics updated');
}

main().catch((e) => { console.error(e); process.exit(1); });
