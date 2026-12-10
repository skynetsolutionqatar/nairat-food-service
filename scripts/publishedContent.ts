/** Shared by the read-only Sanity check scripts. */
import fs from 'fs';
import path from 'path';
import { createClient } from '@sanity/client';

export function loadEnvironmentFile(): void {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf-8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...rest] = trimmed.split('=');
    if (key && rest.length && !process.env[key.trim()]) process.env[key.trim()] = rest.join('=').trim();
  }
}

export function describeTarget(): string {
  return `${projectId()} / ${dataset()}`;
}

function projectId(): string {
  return process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'chjf5z1y';
}

function dataset(): string {
  return process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
}

export function fetchPublishedDocuments<T>(): Promise<T[]> {
  const client = createClient({
    projectId: projectId(),
    dataset: dataset(),
    apiVersion: '2026-02-01',
    useCdn: false,
    perspective: 'published',
    token: process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN,
  });
  return client.fetch<T[]>('*[!(_type match "system.*") && !(_type match "sanity.*")]');
}
