/**
 * One place for how Sanity reads are cached. The revalidation webhook is the normal way content
 * goes live; the timer below is only a safety net if a webhook is missed.
 */
export const CONTENT_REVALIDATE_SECONDS = 3600;

export function contentFetchOptions(tags: string[]) {
  if (tags.length === 0) {
    throw new Error('A content fetch needs at least one cache tag so the webhook can reach it.');
  }
  const revalidate = process.env.NODE_ENV === 'development' ? 0 : CONTENT_REVALIDATE_SECONDS;
  return { next: { tags, revalidate } };
}
