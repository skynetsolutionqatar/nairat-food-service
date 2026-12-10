import { client } from './client';
import { contentFetchOptions } from './contentCache';
import { ContentFetchError, requireDocument, requireItems } from './contentGuards';

type QueryParams = Record<string, unknown>;

/** A document as Sanity returns it. Fields are read defensively by the mappers. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SanityDocument = Record<string, any>;

/** Fetches one document. Throws when the fetch fails or the document does not exist. */
export async function fetchDocument<T>(
  name: string,
  query: string,
  params: QueryParams,
  tags: string[],
): Promise<T> {
  return requireDocument(name, await runQuery<T>(name, query, params, tags));
}

/** Fetches a list. Throws when the fetch fails or the list is empty. */
export async function fetchList<T>(
  name: string,
  query: string,
  params: QueryParams,
  tags: string[],
): Promise<T[]> {
  return requireItems(name, await runQuery<T[]>(name, query, params, tags));
}

async function runQuery<T>(
  name: string,
  query: string,
  params: QueryParams,
  tags: string[],
): Promise<T | null> {
  try {
    return await client.fetch<T | null>(query, params, contentFetchOptions(tags));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ContentFetchError(`Could not fetch "${name}" from Sanity: ${reason}`, { cause: error });
  }
}
