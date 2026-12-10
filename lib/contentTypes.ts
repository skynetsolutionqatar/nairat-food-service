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
    poBox: string;
    phone: string;
    email: string;
  };
}
