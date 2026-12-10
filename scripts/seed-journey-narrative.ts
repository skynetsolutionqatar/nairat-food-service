/**
 * Patches only companyPage-singleton.visionMissionNarrative and visionMissionNarrativeAr (Journey section). Nothing else is touched.
 * Usage: npx tsx scripts/seed-journey-narrative.ts [--dry-run]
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

const fields = {
  visionMissionNarrative: "Since 2020, Nairat Food has grown its services, warehouse and fleet to keep pace with Qatar's demand for fresh fruit and vegetables.",
  visionMissionNarrativeAr: 'منذ عام 2020، وسّعت نيرات للأغذية خدماتها ومستودعها وأسطولها لمواكبة طلب قطر المتزايد على المنتجات الطازجة.',
};

async function main() {
  console.log(`Target: ${projectId}/${dataset}`);
  if (process.argv.includes('--dry-run') || !token) {
    console.log('[Dry run] would set companyPage-singleton to:');
    console.log(JSON.stringify(fields, null, 2));
    return;
  }
  const client = createClient({ projectId, dataset, token, apiVersion: '2024-01-01', useCdn: false });
  await client.createIfNotExists({ _id: 'companyPage-singleton', _type: 'companyPage' });
  await client.patch('companyPage-singleton').set(fields).commit();
  console.log('✓ visionMissionNarrative / visionMissionNarrativeAr updated');
}

main().catch((e) => { console.error(e); process.exit(1); });
