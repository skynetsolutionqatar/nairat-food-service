import type { PartnerItem } from './contentTypes';

/** The Partners page's retail section: every partner organisation except local farms. */
export function selectRetailPartners(partners: PartnerItem[]): PartnerItem[] {
  return partners.filter((partner) => partner.category !== 'agriculture');
}
