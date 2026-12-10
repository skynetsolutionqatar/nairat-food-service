import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId } from '../env';

const token = process.env.SANITY_API_READ_TOKEN || undefined;

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // The revalidation webhook refetches right after a publish; Sanity's CDN could still return the old copy.
  useCdn: false,
  perspective: 'published',
  token,
  stega: false,
});
