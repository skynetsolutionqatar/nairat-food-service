export interface LocalizedText {
  en: string;
  ar: string;
}

interface SanityImageAlt {
  alt?: string | null;
  altAr?: string | null;
}

/** Alt text from a Sanity image's `alt` / `altAr` sub-fields. */
export function resolveImageAlt(
  image: SanityImageAlt | null | undefined,
  fallback: LocalizedText = { en: '', ar: '' },
): LocalizedText {
  return {
    en: image?.alt?.trim() || fallback.en,
    ar: image?.altAr?.trim() || fallback.ar,
  };
}

