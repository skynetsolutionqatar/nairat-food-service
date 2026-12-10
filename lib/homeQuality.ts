export interface HomeQualityStep {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
}

type RawStep = Partial<HomeQualityStep> | null | undefined;

function toStep(raw: RawStep): HomeQualityStep | null {
  if (!raw?.title) return null;
  return {
    title: raw.title,
    titleAr: raw.titleAr || raw.title,
    description: raw.description || '',
    descriptionAr: raw.descriptionAr || raw.description || '',
  };
}

/** Maps Sanity rows to quality steps. Rows without a title are skipped. */
export function resolveQualitySteps(rows: RawStep[] | null | undefined): HomeQualityStep[] {
  return (rows ?? []).map(toStep).filter((step): step is HomeQualityStep => step !== null);
}

/** Keeps non-empty certificate labels. */
export function resolveQualityCertificates(labels: (string | null)[] | null | undefined): string[] {
  return (labels ?? []).map((label) => label?.trim() ?? '').filter(Boolean);
}
