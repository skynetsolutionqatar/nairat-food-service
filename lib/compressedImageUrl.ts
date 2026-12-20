const SANITY_IMAGES = 'https://cdn.sanity.io/images/';

/** For images used outside next/image, such as CSS backgrounds: Sanity compresses them itself. */
export function compressedImageUrl(url: string | undefined, width: number): string | undefined {
  if (!url?.startsWith(SANITY_IMAGES) || url.includes('?')) return url;
  return `${url}?auto=format&fit=max&w=${width}&q=70`;
}
