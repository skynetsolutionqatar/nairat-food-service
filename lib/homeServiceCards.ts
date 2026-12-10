export interface HomeServiceCard {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  imageUrl: string;
}

type RawCard = Partial<HomeServiceCard> | null | undefined;

function toCard(raw: RawCard): HomeServiceCard | null {
  if (!raw?.title || !raw.imageUrl) return null;
  return {
    title: raw.title,
    titleAr: raw.titleAr || raw.title,
    description: raw.description || '',
    descriptionAr: raw.descriptionAr || raw.description || '',
    imageUrl: raw.imageUrl,
  };
}

/** Maps Sanity rows to home service cards. Rows without a title or image are skipped. */
export function resolveHomeServiceCards(rows: RawCard[] | null | undefined): HomeServiceCard[] {
  return (rows ?? []).map(toCard).filter((card): card is HomeServiceCard => card !== null);
}
