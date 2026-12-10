import { CONTACT_FORM_LABEL_FIELDS } from '../../lib/contactFormLabels';

/**
 * What each Sanity document must hold before the site can render it. The data layer refuses to load
 * a document or list item without these (the last good page stays live), and a test checks that the
 * Studio schema marks every one of them as required, so an editor cannot publish without them.
 */
export const REQUIRED_FIELDS = {
  homePage: [
    'heroTitleLine1',
    'heroTitleLine1Ar',
    'heroTitleLine2',
    'heroTitleLine2Ar',
    'heroSubtitle',
    'heroSubtitleAr',
    'heroCtaPrimary',
    'heroCtaPrimaryAr',
    'ctaButtonText',
    'ctaButtonTextAr',
    'servicesCtaText',
    'servicesCtaTextAr',
    'strengthsImage',
    'productRails',
    'strengthsChillerDescription',
    'strengthsWarehouseDescription',
    'strengthsFleetDescription',
    'strengthsOriginDescription',
    'strengthsChillerDescriptionAr',
    'strengthsWarehouseDescriptionAr',
    'strengthsFleetDescriptionAr',
    'strengthsOriginDescriptionAr',
  ],
  companyPage: ['deliveringImage', 'ceoImage', 'infraImage', 'teamImage', 'qualityImage', 'lookingAheadImage'],
  qualityPage: ['sourcingCardImage', 'inspectionImage'],
  partnersPage: ['localPartnerImage'],
  contactPage: CONTACT_FORM_LABEL_FIELDS,
  companyProfile: ['name', 'phone', 'email', 'address', 'addressAr', 'poBox', 'poBoxAr', 'warehouseArea', 'whatsapp'],
  siteSettings: [
    'navigation',
    'footerCtaPath',
    'footerNavigation',
    'headerCtaLabel', 'headerCtaLabelAr',
    'footerHeadline', 'footerHeadlineAr',
    'footerCtaLabel', 'footerCtaLabelAr',
    'copyrightText', 'copyrightTextAr',
    'privacyLabel', 'privacyLabelAr',
    'termsLabel', 'termsLabelAr',
    'breadcrumbHomeLabel', 'breadcrumbHomeLabelAr',
    'breadcrumbProductsLabel', 'breadcrumbProductsLabelAr',
    'whatsappLabel', 'whatsappLabelAr',
    'languageToggleLabel', 'languageToggleLabelAr',
    'menuToggleLabel', 'menuToggleLabelAr',
    'productsMenuToggleLabel', 'productsMenuToggleLabelAr',
  ],
  categoryPage: ['title'],
  product: ['name', 'image'],
  partner: ['name', 'logo'],
  service: ['title', 'image', 'actionLabel', 'actionLabelAr', 'enquiryType'],
  qualityCert: ['title'],
} as const;

export type RequiredFieldsKey = keyof typeof REQUIRED_FIELDS;

/** Mutable copy for helpers that take `string[]`. */
export function requiredFieldsFor(key: RequiredFieldsKey): string[] {
  return [...REQUIRED_FIELDS[key]];
}
