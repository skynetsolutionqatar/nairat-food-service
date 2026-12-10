import type { LocalizedText } from '@/lib/imageAlt';
import type { NavItem, NavLink, SiteSettings, SocialLink } from '@/lib/contentTypes';
import { fetchDocument, type SanityDocument } from './contentFetch';
import { requireFields } from './contentGuards';
import { SITE_SETTINGS_QUERY } from './queries';
import { requiredFieldsFor } from './requiredFields';

/** The text shown on every page: menu, footer and shared labels. */
export async function getSiteSettings(): Promise<SiteSettings> {
  const data = requireFields(
    'siteSettings',
    await fetchDocument<SanityDocument>('siteSettings', SITE_SETTINGS_QUERY, {}, ['siteSettings']),
    requiredFieldsFor('siteSettings'),
  );
  return {
    navigation: data.navigation.map(toNavItem),
    headerCtaLabel: localized(data, 'headerCtaLabel'),
    footer: {
      headline: localized(data, 'footerHeadline'),
      ctaLabel: localized(data, 'footerCtaLabel'),
      ctaPath: data.footerCtaPath,
      navigation: data.footerNavigation.map(toNavLink),
      socialLinks: (data.socialLinks ?? []).map(toSocialLink),
      copyright: localized(data, 'copyrightText'),
      privacyLabel: localized(data, 'privacyLabel'),
      termsLabel: localized(data, 'termsLabel'),
      designCredit: data.designCredit && data.designCreditAr ? localized(data, 'designCredit') : null,
    },
    breadcrumbs: { home: localized(data, 'breadcrumbHomeLabel'), products: localized(data, 'breadcrumbProductsLabel') },
    whatsappLabel: localized(data, 'whatsappLabel'),
    accessibility: {
      languageToggle: localized(data, 'languageToggleLabel'),
      menuToggle: localized(data, 'menuToggleLabel'),
      productsMenuToggle: localized(data, 'productsMenuToggleLabel'),
    },
  };
}

function localized(data: SanityDocument, field: string): LocalizedText {
  return { en: data[field], ar: data[`${field}Ar`] };
}

function toNavLink(link: SanityDocument): NavLink {
  return { label: { en: link.label, ar: link.labelAr }, path: link.path };
}

function toNavItem(item: SanityDocument): NavItem {
  return {
    label: { en: item.label, ar: item.labelAr },
    path: item.path || undefined,
    children: (item.children ?? []).map(toNavLink),
  };
}

function toSocialLink(link: SanityDocument): SocialLink {
  return { platform: link.platform, url: link.url, label: { en: link.label, ar: link.labelAr } };
}
