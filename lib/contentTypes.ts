import type { LocalizedText } from './imageAlt';

/** Shapes of content records the site renders. The values come from Sanity. */

export interface ProductRail {
  slug: string;
  label: LocalizedText;
  tone: 'green' | 'forest';
  products: ProductItem[];
}

export interface StrengthCardContent {
  id: 'chiller-rooms' | 'warehouse' | 'fleet' | 'sourced-origin';
  figure: LocalizedText;
  title: LocalizedText;
  highlight: LocalizedText;
  description: LocalizedText;
}

export interface ProductItem {
  id: string;
  name: string;
  nameAr?: string;
  variety: string;
  origin: string;
  temp: string;
  description: string;
  descriptionAr: string;
  imageUrl: string;
}

export interface PartnerItem {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  category: 'hypermarket' | 'supermarket' | 'quick-commerce' | 'wholesale' | 'agriculture';
  image: string;
  className?: string;
  featured?: boolean;
}

export interface InfraMetric {
  value: string;
  valueAr?: string;
  label: string;
  labelAr?: string;
}

export interface NavLink {
  label: LocalizedText;
  path: string;
}

export interface NavItem {
  label: LocalizedText;
  /** Absent for a dropdown heading that only opens its children. */
  path?: string;
  children: NavLink[];
}

export interface SocialLink {
  platform: 'instagram' | 'linkedin';
  url: string;
  label: LocalizedText;
}

export interface SiteSettings {
  navigation: NavItem[];
  headerCtaLabel: LocalizedText;
  footer: {
    headline: LocalizedText;
    ctaLabel: LocalizedText;
    ctaPath: string;
    navigation: NavLink[];
    socialLinks: SocialLink[];
    /** Contains `{year}`; fill it with renderCopyright. */
    copyright: LocalizedText;
    privacyLabel: LocalizedText;
    termsLabel: LocalizedText;
    designCredit: LocalizedText | null;
  };
  breadcrumbs: { home: LocalizedText; products: LocalizedText };
  whatsappLabel: LocalizedText;
  accessibility: { languageToggle: LocalizedText; menuToggle: LocalizedText; productsMenuToggle: LocalizedText };
}

export interface CompanyProfile {
  name: string;
  legalName: string;
  establishedYear: string;
  productLinesCount: string;
  dailyVolumeTonnes: string;
  retailBranchesSupplied: string;
  warehouseArea: string;
  warehouseLocation: string;
  fleetVehiclesCount: string;
  teamSize: string;
  originCountriesCore: string;
  originCountriesGlobal: string;
  certifications: string[];
  certifiedScope: string;
  whatsapp: string;
  contact: {
    address: string;
    addressAr: string;
    poBox: string;
    poBoxAr: string;
    phone: string;
    email: string;
  };
}
