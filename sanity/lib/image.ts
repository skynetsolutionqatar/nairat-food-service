import { createImageUrlBuilder } from '@sanity/image-url';
import { compressedImageUrl } from '../../lib/compressedImageUrl';
import { dataset, projectId } from '../env';

const imageBuilder = createImageUrlBuilder({
  projectId: projectId || '',
  dataset: dataset || '',
});

/** Widest an image is ever asked for; next/image shrinks it further per screen, so the original is never fetched. */
export const MAX_IMAGE_WIDTH = 2000;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function urlForImage(source: any): string {
  if (!source) return '';
  if (typeof source === 'string') return compressedImageUrl(source, MAX_IMAGE_WIDTH) ?? '';
  if (source.asset?._ref || source.asset?.url) {
    return imageBuilder.image(source).auto('format').fit('max').width(MAX_IMAGE_WIDTH).url();
  }
  return '';
}
