import { fetchDocument, fetchList, type SanityDocument } from './contentFetch';
import { requireFields } from './contentGuards';
import { urlForImage } from './image';
import {
  PRODUCTS_QUERY,
  PRODUCTS_BY_CATEGORY_QUERY,
  FEATURED_PRODUCTS_QUERY,
  PARTNERS_QUERY,
  FEATURED_PARTNERS_QUERY,
  SERVICES_QUERY,
  QUALITY_CERTS_QUERY,
  COMPANY_PROFILE_QUERY,
  HOME_PAGE_QUERY,
  COMPANY_PAGE_QUERY,
  QUALITY_PAGE_QUERY,
  SERVICES_PAGE_QUERY,
  PARTNERS_PAGE_QUERY,
  CONTACT_PAGE_QUERY,
  PRODUCTS_PAGE_QUERY,
  CATEGORY_PAGE_QUERY,
  PRIVACY_PAGE_QUERY,
  TERMS_PAGE_QUERY,
} from './queries';
import type { ProductItem } from '@/data/products';
import type { PartnerItem } from '@/data/partners';
import type { HomeServiceCard } from '@/data/homeServiceCards';
import { resolveHomeServiceCards } from '@/lib/homeServiceCards';
import { resolveImageAlt, type LocalizedText } from '@/lib/imageAlt';
import type { HomeQualityStep } from '@/data/homeQuality';
import { resolveQualityCertificates, resolveQualitySteps } from '@/lib/homeQuality';
import { CompanyProfile, companyProfile } from '@/lib/config/company';
import type { InfraMetric } from '@/lib/config/infrastructure';

export interface ServiceData {
  id: string;
  title: string;
  titleAr: string;
  slug: string;
  description: string;
  descriptionAr: string;
  features: { en: string; ar: string }[];
  imageUrl: string;
  order: number;
}

export interface CertData {
  id: string;
  title: string;
  titleAr?: string;
  subtitle: string;
  subtitleAr?: string;
  description: string;
  descriptionAr?: string;
  order: number;
}

/** Fetch all products, or the products of one category. */
export async function getProducts(category?: string): Promise<ProductItem[]> {
  const documents = await fetchList<SanityDocument>(
    'products',
    category ? PRODUCTS_BY_CATEGORY_QUERY : PRODUCTS_QUERY,
    category ? { category } : {},
    ['products'],
  );
  return documents.map(toProductItem);
}

/** Fetch featured products for the homepage carousel. */
export async function getFeaturedProducts(): Promise<ProductItem[]> {
  const documents = await fetchList<SanityDocument>('featuredProducts', FEATURED_PRODUCTS_QUERY, {}, ['products']);
  return documents.map(toProductItem);
}

function toProductItem(doc: SanityDocument): ProductItem {
  return {
    id: doc.slug || doc._id,
    name: doc.name,
    nameAr: doc.nameAr || doc.name,
    variety: doc.variety || '',
    origin: doc.origin || '',
    temp: doc.temp || '',
    description: doc.description || '',
    imageUrl: urlForImage(doc.image),
  };
}

/** Fetch partners, or only the featured ones. */
export async function getPartners(featuredOnly = false): Promise<PartnerItem[]> {
  const documents = await fetchList<SanityDocument>(
    'partners',
    featuredOnly ? FEATURED_PARTNERS_QUERY : PARTNERS_QUERY,
    {},
    ['partners'],
  );
  return documents.map(toPartnerItem);
}

function toPartnerItem(doc: SanityDocument): PartnerItem {
  return {
    id: doc._id,
    name: doc.name,
    nameAr: doc.nameAr || doc.name,
    description: doc.description || doc.name,
    category: doc.category || 'hypermarket',
    image: urlForImage(doc.logo),
    featured: doc.featured ?? true,
  };
}

/** Fetch the company profile. Local config still supplies fields Sanity does not model. */
export async function getCompanyProfile(): Promise<CompanyProfile> {
  const data = requireFields(
    'companyProfile',
    await fetchDocument<SanityDocument>('companyProfile', COMPANY_PROFILE_QUERY, {}, ['company']),
    ['name'],
  );
  return {
    ...companyProfile,
    name: data.name || companyProfile.name,
    legalName: data.legalName || companyProfile.legalName,
    productLinesCount: data.productLinesCount || companyProfile.productLinesCount,
    originCountriesCore: data.originCountriesCore || companyProfile.originCountriesCore,
    dailyVolumeTonnes: data.dailyVolumeTonnes || companyProfile.dailyVolumeTonnes,
    retailBranchesSupplied: data.retailBranchesSupplied || companyProfile.retailBranchesSupplied,
    warehouseArea: data.warehouseArea || companyProfile.warehouseArea,
    warehouseLocation: data.warehouseLocation || companyProfile.warehouseLocation,
    fleetVehiclesCount: data.fleetVehiclesCount || companyProfile.fleetVehiclesCount,
    teamSize: data.teamSize || companyProfile.teamSize,
    certifications: data.certifications || companyProfile.certifications,
    certifiedScope: data.certifiedScope || companyProfile.certifiedScope,
    contact: {
      ...companyProfile.contact,
      phone: data.phone || companyProfile.contact.phone,
      email: data.email || companyProfile.contact.email,
      address: data.address || companyProfile.contact.address,
      poBox: data.poBox || companyProfile.contact.poBox,
    },
  };
}

/** Fetch quality certificates. */
export async function getQualityCertificates(): Promise<CertData[]> {
  const documents = await fetchList<SanityDocument>('qualityCertificates', QUALITY_CERTS_QUERY, {}, ['quality']);
  return documents.map(
    (doc, index): CertData => ({
      id: doc._id,
      title: doc.title,
      titleAr: doc.titleAr,
      subtitle: doc.subtitle || '',
      subtitleAr: doc.subtitleAr || '',
      description: doc.description || '',
      descriptionAr: doc.descriptionAr || '',
      order: doc.order ?? index,
    }),
  );
}

/** Fetch commercial services. */
export async function getServices(): Promise<ServiceData[]> {
  const documents = await fetchList<SanityDocument>('services', SERVICES_QUERY, {}, ['services']);
  return documents.map(
    (doc, index): ServiceData => ({
      id: doc.slug || doc._id,
      title: doc.title,
      titleAr: doc.titleAr || doc.title,
      slug: doc.slug || doc._id,
      description: doc.description || '',
      descriptionAr: doc.descriptionAr || doc.description || '',
      features: Array.isArray(doc.features) ? doc.features : [],
      imageUrl: urlForImage(doc.image),
      order: doc.order ?? index,
    }),
  );
}

// ==========================================
// 6 Page Singletons Data Fetchers & Contracts
// ==========================================

export interface WhoWeAreStat {
  value: number;
  prefix?: string | null;
  suffix?: string | null;
  suffixAr?: string | null;
  labelEn: string;
  labelAr: string;
}

export interface HomePageContent {
  heroTitleLine1: string;
  heroTitleLine1Ar: string;
  heroTitleLine2: string;
  heroTitleLine2Ar: string;
  heroSubtitle: string;
  heroSubtitleAr: string;
  heroCtaPrimary: string;
  heroCtaPrimaryAr: string;
  heroCtaSecondary: string;
  heroCtaSecondaryAr: string;
  heroVideoUrl?: string;
  heroVideoWebmUrl?: string;
  heroVideoMobileUrl?: string;
  heroPosterUrl?: string;
  heroPosterMobileUrl?: string;
  partnersHeading: string;
  partnersHeadingAr: string;
  whoWeAreEyebrow: string;
  whoWeAreEyebrowAr: string;
  whoWeAreTitle: string;
  whoWeAreTitleAr: string;
  whoWeAreNarrative: string;
  whoWeAreNarrativeAr: string;
  whoWeArePillar1Title: string;
  whoWeArePillar1TitleAr: string;
  whoWeArePillar1Desc: string;
  whoWeArePillar1DescAr: string;
  whoWeArePillar2Title: string;
  whoWeArePillar2TitleAr: string;
  whoWeArePillar2Desc: string;
  whoWeArePillar2DescAr: string;
  whoWeArePillar3Title: string;
  whoWeArePillar3TitleAr: string;
  whoWeArePillar3Desc: string;
  whoWeArePillar3DescAr: string;
  whoWeAreStats: WhoWeAreStat[];
  strengthsEyebrow: string;
  strengthsEyebrowAr: string;
  strengthsTitle: string;
  strengthsTitleAr: string;
  strengthsLead: string;
  strengthsLeadAr: string;
  strengthsChillerTitle: string;
  strengthsChillerTitleAr: string;
  strengthsWarehouseTitle: string;
  strengthsWarehouseTitleAr: string;
  strengthsFleetTitle: string;
  strengthsFleetTitleAr: string;
  strengthsOriginTitle: string;
  strengthsOriginTitleAr: string;
  strengthsChillerFigure?: string;
  strengthsChillerFigureAr?: string;
  strengthsChillerHighlight?: string;
  strengthsChillerHighlightAr?: string;
  strengthsWarehouseFigure?: string;
  strengthsWarehouseFigureAr?: string;
  strengthsWarehouseHighlight?: string;
  strengthsWarehouseHighlightAr?: string;
  strengthsFleetFigure?: string;
  strengthsFleetFigureAr?: string;
  strengthsFleetHighlight?: string;
  strengthsFleetHighlightAr?: string;
  strengthsOriginFigure?: string;
  strengthsOriginFigureAr?: string;
  strengthsOriginHighlight?: string;
  strengthsOriginHighlightAr?: string;
  strengthsImageUrl: string;
  servicesEyebrow: string;
  servicesEyebrowAr: string;
  servicesTitle: string;
  servicesTitleAr: string;
  servicesCtaText: string;
  servicesCtaTextAr: string;
  servicesCards: HomeServiceCard[];
  productsEyebrow: string;
  productsEyebrowAr: string;
  productsTitle: string;
  productsTitleAr: string;
  sourcingMapEyebrow: string;
  sourcingMapEyebrowAr: string;
  sourcingMapTitle: string;
  sourcingMapTitleAr: string;
  qualityEyebrow: string;
  qualityEyebrowAr: string;
  qualityTitle: string;
  qualityTitleAr: string;
  qualitySteps: HomeQualityStep[];
  qualityCertificates: string[];
  qualityCertifiedNote: string;
  qualityCertifiedNoteAr: string;
  qualityCtaText: string;
  qualityCtaTextAr: string;
  ctaLine1: string;
  ctaLine1Ar: string;
  ctaLine2: string;
  ctaLine2Ar: string;
  ctaSubtext1: string;
  ctaSubtext1Ar: string;
  ctaSubtext2: string;
  ctaSubtext2Ar: string;
  ctaBackgroundImageUrl: string;
  ctaFlagsImageUrl: string;
  ctaBackgroundImageAlt: LocalizedText;
  ctaFlagsImageAlt: LocalizedText;
  ctaButtonText: string;
  ctaButtonTextAr: string;
}

export async function getHomePageContent(): Promise<HomePageContent> {
  const data = requireFields(
    'homePage',
    await fetchDocument<SanityDocument>('homePage', HOME_PAGE_QUERY, {}, ['homePage']),
    ['strengthsImageUrl'],
  );
  return {
    heroTitleLine1: data.heroTitleLine1,
    heroTitleLine1Ar: data.heroTitleLine1Ar,
    heroTitleLine2: data.heroTitleLine2,
    heroTitleLine2Ar: data.heroTitleLine2Ar,
    heroSubtitle: data.heroSubtitle,
    heroSubtitleAr: data.heroSubtitleAr,
    heroCtaPrimary: data.heroCtaPrimary,
    heroCtaPrimaryAr: data.heroCtaPrimaryAr,
    heroCtaSecondary: data.heroCtaSecondary,
    heroCtaSecondaryAr: data.heroCtaSecondaryAr,
    heroVideoUrl: data.heroVideoUrl || data.heroVideoFileUrl,
    heroVideoWebmUrl: data.heroVideoWebmFileUrl,
    heroVideoMobileUrl: data.heroVideoMobileFileUrl,
    heroPosterUrl: data.heroPosterUrl,
    heroPosterMobileUrl: data.heroPosterMobileUrl,
    partnersHeading: data.partnersHeading,
    partnersHeadingAr: data.partnersHeadingAr,
    whoWeAreEyebrow: data.whoWeAreEyebrow,
    whoWeAreEyebrowAr: data.whoWeAreEyebrowAr,
    whoWeAreTitle: data.whoWeAreTitle,
    whoWeAreTitleAr: data.whoWeAreTitleAr,
    whoWeAreNarrative: data.whoWeAreNarrative,
    whoWeAreNarrativeAr: data.whoWeAreNarrativeAr,
    whoWeArePillar1Title: data.whoWeArePillar1Title,
    whoWeArePillar1TitleAr: data.whoWeArePillar1TitleAr,
    whoWeArePillar1Desc: data.whoWeArePillar1Desc,
    whoWeArePillar1DescAr: data.whoWeArePillar1DescAr,
    whoWeArePillar2Title: data.whoWeArePillar2Title,
    whoWeArePillar2TitleAr: data.whoWeArePillar2TitleAr,
    whoWeArePillar2Desc: data.whoWeArePillar2Desc,
    whoWeArePillar2DescAr: data.whoWeArePillar2DescAr,
    whoWeArePillar3Title: data.whoWeArePillar3Title,
    whoWeArePillar3TitleAr: data.whoWeArePillar3TitleAr,
    whoWeArePillar3Desc: data.whoWeArePillar3Desc,
    whoWeArePillar3DescAr: data.whoWeArePillar3DescAr,
    whoWeAreStats: data.whoWeAreStats,
    strengthsEyebrow: data.strengthsEyebrow,
    strengthsEyebrowAr: data.strengthsEyebrowAr,
    strengthsTitle: data.strengthsTitle,
    strengthsTitleAr: data.strengthsTitleAr,
    strengthsLead: data.strengthsLead,
    strengthsLeadAr: data.strengthsLeadAr,
    strengthsChillerTitle: data.strengthsChillerTitle,
    strengthsChillerTitleAr: data.strengthsChillerTitleAr,
    strengthsWarehouseTitle: data.strengthsWarehouseTitle,
    strengthsWarehouseTitleAr: data.strengthsWarehouseTitleAr,
    strengthsFleetTitle: data.strengthsFleetTitle,
    strengthsFleetTitleAr: data.strengthsFleetTitleAr,
    strengthsOriginTitle: data.strengthsOriginTitle,
    strengthsOriginTitleAr: data.strengthsOriginTitleAr,
    strengthsChillerFigure: data.strengthsChillerFigure,
    strengthsChillerFigureAr: data.strengthsChillerFigureAr,
    strengthsChillerHighlight: data.strengthsChillerHighlight,
    strengthsChillerHighlightAr: data.strengthsChillerHighlightAr,
    strengthsWarehouseFigure: data.strengthsWarehouseFigure,
    strengthsWarehouseFigureAr: data.strengthsWarehouseFigureAr,
    strengthsWarehouseHighlight: data.strengthsWarehouseHighlight,
    strengthsWarehouseHighlightAr: data.strengthsWarehouseHighlightAr,
    strengthsFleetFigure: data.strengthsFleetFigure,
    strengthsFleetFigureAr: data.strengthsFleetFigureAr,
    strengthsFleetHighlight: data.strengthsFleetHighlight,
    strengthsFleetHighlightAr: data.strengthsFleetHighlightAr,
    strengthsOriginFigure: data.strengthsOriginFigure,
    strengthsOriginFigureAr: data.strengthsOriginFigureAr,
    strengthsOriginHighlight: data.strengthsOriginHighlight,
    strengthsOriginHighlightAr: data.strengthsOriginHighlightAr,
    strengthsImageUrl: data.strengthsImageUrl,
    servicesEyebrow: data.servicesEyebrow,
    servicesEyebrowAr: data.servicesEyebrowAr,
    servicesTitle: data.servicesTitle,
    servicesTitleAr: data.servicesTitleAr,
    servicesCtaText: data.servicesCtaText,
    servicesCtaTextAr: data.servicesCtaTextAr,
    servicesCards: resolveHomeServiceCards(data.servicesCards),
    productsEyebrow: data.productsEyebrow,
    productsEyebrowAr: data.productsEyebrowAr,
    productsTitle: data.productsTitle,
    productsTitleAr: data.productsTitleAr,
    sourcingMapEyebrow: data.sourcingMapEyebrow,
    sourcingMapEyebrowAr: data.sourcingMapEyebrowAr,
    sourcingMapTitle: data.sourcingMapTitle,
    sourcingMapTitleAr: data.sourcingMapTitleAr,
    qualityEyebrow: data.qualityEyebrow,
    qualityEyebrowAr: data.qualityEyebrowAr,
    qualityTitle: data.qualityTitle,
    qualityTitleAr: data.qualityTitleAr,
    qualityCertifiedNote: data.qualityCertifiedNote,
    qualityCertifiedNoteAr: data.qualityCertifiedNoteAr,
    qualityCtaText: data.qualityCtaText,
    qualityCtaTextAr: data.qualityCtaTextAr,
    qualitySteps: resolveQualitySteps(data.qualitySteps),
    qualityCertificates: resolveQualityCertificates(data.qualityCertificates),
    ctaLine1: data.ctaLine1,
    ctaLine1Ar: data.ctaLine1Ar,
    ctaLine2: data.ctaLine2,
    ctaLine2Ar: data.ctaLine2Ar,
    ctaSubtext1: data.ctaSubtext1,
    ctaSubtext1Ar: data.ctaSubtext1Ar,
    ctaSubtext2: data.ctaSubtext2,
    ctaSubtext2Ar: data.ctaSubtext2Ar,
    ctaBackgroundImageUrl: data.ctaBackgroundImageUrl,
    ctaFlagsImageUrl: data.ctaFlagsImageUrl,
    ctaBackgroundImageAlt: resolveImageAlt(data.ctaBackgroundImageAlt),
    ctaFlagsImageAlt: resolveImageAlt(data.ctaFlagsImageAlt),
    ctaButtonText: data.ctaButtonText,
    ctaButtonTextAr: data.ctaButtonTextAr,
  };
}

export interface CompanyPageContent {
  bannerTitle: string;
  bannerTitleAr: string;

  deliveringEyebrow: string;
  deliveringEyebrowAr: string;
  deliveringTitle: string;
  deliveringTitleAr: string;
  deliveringNarrative: string;
  deliveringNarrativeAr: string;
  deliveringCommitmentTitle: string;
  deliveringCommitmentTitleAr: string;
  deliveringCommitmentBody: string;
  deliveringCommitmentBodyAr: string;
  deliveringImageUrl: string;
  deliveringImageAlt: LocalizedText;
  deliveringBadgeEst?: string;
  deliveringBadgeEstAr?: string;
  deliveringBadgeLocation?: string;
  deliveringBadgeLocationAr?: string;

  visionMissionTitle: string;
  visionMissionTitleAr: string;
  visionMissionNarrative: string;
  visionMissionNarrativeAr: string;
  visionTitle: string;
  visionTitleAr: string;
  visionBody: string;
  visionBodyAr: string;
  missionTitle: string;
  missionTitleAr: string;
  missionBody: string;
  missionBodyAr: string;
  visionBadge: string;
  visionBadgeAr: string;
  missionBadge: string;
  missionBadgeAr: string;

  ceoEyebrow: string;
  ceoEyebrowAr: string;
  ceoHeading: string;
  ceoHeadingAr: string;
  ceoName: string;
  ceoNameAr: string;
  ceoTitle: string;
  ceoTitleAr: string;
  ceoQuote: string;
  ceoQuoteAr: string;
  ceoMessage: string;
  ceoMessageAr: string;
  ceoImageUrl: string;
  ceoCompanyLabel: string;
  ceoCompanyLabelAr: string;

  infraTitle: string;
  infraTitleAr: string;
  infraNarrative: string;
  infraNarrativeAr: string;
  infraImageUrl: string;
  infraImageAlt: LocalizedText;
  infraHubBadgeTitle: string;
  infraHubBadgeTitleAr: string;
  infraHubBadgeDesc: string;
  infraHubBadgeDescAr: string;
  infraMetrics: InfraMetric[];

  sourcingEyebrow: string;
  sourcingEyebrowAr: string;
  sourcingHeadline: string;
  sourcingHeadlineAr: string;
  sourcingNarrative: string;
  sourcingNarrativeAr: string;
  sourcingCard1Badge: string;
  sourcingCard1BadgeAr: string;
  sourcingCard1Title: string;
  sourcingCard1TitleAr: string;
  sourcingCard1Desc: string;
  sourcingCard1DescAr: string;
  sourcingCard2Badge: string;
  sourcingCard2BadgeAr: string;
  sourcingCard2Title: string;
  sourcingCard2TitleAr: string;
  sourcingCard2Desc: string;
  sourcingCard2DescAr: string;

  teamEyebrow: string;
  teamEyebrowAr: string;
  teamHeadline: string;
  teamHeadlineAr: string;
  teamNarrative: string;
  teamNarrativeAr: string;
  teamImageUrl: string;
  teamImageAlt: LocalizedText;

  qualityEyebrow: string;
  qualityEyebrowAr: string;
  qualityTitle: string;
  qualityTitleAr: string;
  qualityNarrative: string;
  qualityNarrativeAr: string;
  qualityImageUrl: string;
  qualityImageAlt: LocalizedText;
  qualityBadgeText: string;
  qualityBadgeTextAr: string;
  qualityBadgeSubtext: string;
  qualityBadgeSubtextAr: string;
  qualityCertificates: { label: string; labelAr: string }[];

  lookingAheadEyebrow: string;
  lookingAheadEyebrowAr: string;
  lookingAheadHeadline: string;
  lookingAheadHeadlineAr: string;
  lookingAheadNarrative: string;
  lookingAheadNarrativeAr: string;
  lookingAheadAmbitionLabel: string;
  lookingAheadAmbitionLabelAr: string;
  lookingAheadAmbitionQuote: string;
  lookingAheadAmbitionQuoteAr: string;
  lookingAheadImageUrl: string;
  lookingAheadImageAlt: LocalizedText;
  lookingAheadBadgeText: string;
  lookingAheadBadgeTextAr: string;
  lookingAheadBadgeSubtext: string;
  lookingAheadBadgeSubtextAr: string;
}

export async function getCompanyPageContent(): Promise<CompanyPageContent> {
  const data = requireFields(
    'companyPage',
    await fetchDocument<SanityDocument>('companyPage', COMPANY_PAGE_QUERY, {}, ['companyPage']),
    ['deliveringImage', 'ceoImage', 'infraImage', 'teamImage', 'qualityImage', 'lookingAheadImage'],
  );
  return {
    bannerTitle: data.bannerTitle,
    bannerTitleAr: data.bannerTitleAr,

    deliveringEyebrow: data.deliveringEyebrow,
    deliveringEyebrowAr: data.deliveringEyebrowAr,
    deliveringTitle: data.deliveringTitle,
    deliveringTitleAr: data.deliveringTitleAr,
    deliveringNarrative: data.deliveringNarrative,
    deliveringNarrativeAr: data.deliveringNarrativeAr,
    deliveringCommitmentTitle: data.deliveringCommitmentTitle,
    deliveringCommitmentTitleAr: data.deliveringCommitmentTitleAr,
    deliveringCommitmentBody: data.deliveringCommitmentBody,
    deliveringCommitmentBodyAr: data.deliveringCommitmentBodyAr,
    deliveringImageUrl: urlForImage(data.deliveringImage),
    deliveringImageAlt: resolveImageAlt(data.deliveringImage),
    deliveringBadgeEst: data.deliveringBadgeEst,
    deliveringBadgeEstAr: data.deliveringBadgeEstAr,
    deliveringBadgeLocation: data.deliveringBadgeLocation,
    deliveringBadgeLocationAr: data.deliveringBadgeLocationAr,

    visionMissionTitle: data.visionMissionTitle,
    visionMissionTitleAr: data.visionMissionTitleAr,
    visionMissionNarrative: data.visionMissionNarrative,
    visionMissionNarrativeAr: data.visionMissionNarrativeAr,
    visionTitle: data.visionTitle,
    visionTitleAr: data.visionTitleAr,
    visionBody: data.visionBody,
    visionBodyAr: data.visionBodyAr,
    missionTitle: data.missionTitle,
    missionTitleAr: data.missionTitleAr,
    missionBody: data.missionBody,
    missionBodyAr: data.missionBodyAr,
    visionBadge: data.visionBadge,
    visionBadgeAr: data.visionBadgeAr,
    missionBadge: data.missionBadge,
    missionBadgeAr: data.missionBadgeAr,

    ceoEyebrow: data.ceoEyebrow,
    ceoEyebrowAr: data.ceoEyebrowAr,
    ceoHeading: data.ceoHeading,
    ceoHeadingAr: data.ceoHeadingAr,
    ceoName: data.ceoName,
    ceoNameAr: data.ceoNameAr,
    ceoTitle: data.ceoTitle,
    ceoTitleAr: data.ceoTitleAr,
    ceoQuote: data.ceoQuote,
    ceoQuoteAr: data.ceoQuoteAr,
    ceoMessage: data.ceoMessage,
    ceoMessageAr: data.ceoMessageAr,
    ceoImageUrl: urlForImage(data.ceoImage),
    ceoCompanyLabel: data.ceoCompanyLabel,
    ceoCompanyLabelAr: data.ceoCompanyLabelAr,

    infraTitle: data.infraTitle,
    infraTitleAr: data.infraTitleAr,
    infraNarrative: data.infraNarrative,
    infraNarrativeAr: data.infraNarrativeAr,
    infraImageUrl: urlForImage(data.infraImage),
    infraImageAlt: resolveImageAlt(data.infraImage),
    infraHubBadgeTitle: data.infraHubBadgeTitle,
    infraHubBadgeTitleAr: data.infraHubBadgeTitleAr,
    infraHubBadgeDesc: data.infraHubBadgeDesc,
    infraHubBadgeDescAr: data.infraHubBadgeDescAr,
    infraMetrics: data.infraMetrics,

    sourcingEyebrow: data.sourcingEyebrow,
    sourcingEyebrowAr: data.sourcingEyebrowAr,
    sourcingHeadline: data.sourcingHeadline,
    sourcingHeadlineAr: data.sourcingHeadlineAr,
    sourcingNarrative: data.sourcingNarrative,
    sourcingNarrativeAr: data.sourcingNarrativeAr,
    sourcingCard1Badge: data.sourcingCard1Badge,
    sourcingCard1BadgeAr: data.sourcingCard1BadgeAr,
    sourcingCard1Title: data.sourcingCard1Title,
    sourcingCard1TitleAr: data.sourcingCard1TitleAr,
    sourcingCard1Desc: data.sourcingCard1Desc,
    sourcingCard1DescAr: data.sourcingCard1DescAr,
    sourcingCard2Badge: data.sourcingCard2Badge,
    sourcingCard2BadgeAr: data.sourcingCard2BadgeAr,
    sourcingCard2Title: data.sourcingCard2Title,
    sourcingCard2TitleAr: data.sourcingCard2TitleAr,
    sourcingCard2Desc: data.sourcingCard2Desc,
    sourcingCard2DescAr: data.sourcingCard2DescAr,

    teamEyebrow: data.teamEyebrow,
    teamEyebrowAr: data.teamEyebrowAr,
    teamHeadline: data.teamHeadline,
    teamHeadlineAr: data.teamHeadlineAr,
    teamNarrative: data.teamNarrative,
    teamNarrativeAr: data.teamNarrativeAr,
    teamImageUrl: urlForImage(data.teamImage),
    teamImageAlt: resolveImageAlt(data.teamImage),

    qualityEyebrow: data.qualityEyebrow,
    qualityEyebrowAr: data.qualityEyebrowAr,
    qualityTitle: data.qualityTitle,
    qualityTitleAr: data.qualityTitleAr,
    qualityNarrative: data.qualityNarrative,
    qualityNarrativeAr: data.qualityNarrativeAr,
    qualityImageUrl: urlForImage(data.qualityImage),
    qualityBadgeText: data.qualityBadgeText,
    qualityBadgeTextAr: data.qualityBadgeTextAr,
    qualityBadgeSubtext: data.qualityBadgeSubtext,
    qualityBadgeSubtextAr: data.qualityBadgeSubtextAr,
    qualityCertificates: data.qualityCertificates,
    qualityImageAlt: resolveImageAlt(data.qualityImage),

    lookingAheadEyebrow: data.lookingAheadEyebrow,
    lookingAheadEyebrowAr: data.lookingAheadEyebrowAr,
    lookingAheadHeadline: data.lookingAheadHeadline,
    lookingAheadHeadlineAr: data.lookingAheadHeadlineAr,
    lookingAheadNarrative: data.lookingAheadNarrative,
    lookingAheadNarrativeAr: data.lookingAheadNarrativeAr,
    lookingAheadAmbitionLabel: data.lookingAheadAmbitionLabel,
    lookingAheadAmbitionLabelAr: data.lookingAheadAmbitionLabelAr,
    lookingAheadAmbitionQuote: data.lookingAheadAmbitionQuote,
    lookingAheadAmbitionQuoteAr: data.lookingAheadAmbitionQuoteAr,
    lookingAheadImageUrl: urlForImage(data.lookingAheadImage),
    lookingAheadImageAlt: resolveImageAlt(data.lookingAheadImage),
    lookingAheadBadgeText: data.lookingAheadBadgeText,
    lookingAheadBadgeTextAr: data.lookingAheadBadgeTextAr,
    lookingAheadBadgeSubtext: data.lookingAheadBadgeSubtext,
    lookingAheadBadgeSubtextAr: data.lookingAheadBadgeSubtextAr,
  };
}

export interface SourcingMetric {
  icon?: 'globe' | 'sprout' | 'calendar' | string | null;
  value: string;
  valueAr?: string | null;
  labelEn: string;
  labelAr: string;
}

export interface QualityPageContent {
  bannerTitle: string;
  bannerTitleAr: string;
  philosophyEyebrow: string;
  philosophyEyebrowAr: string;
  philosophyTitle: string;
  philosophyTitleAr: string;
  philosophyNarrative: string;
  philosophyNarrativeAr: string;
  philosophyPillar1Title: string;
  philosophyPillar1TitleAr: string;
  philosophyPillar1Desc: string;
  philosophyPillar1DescAr: string;
  philosophyPillar2Title: string;
  philosophyPillar2TitleAr: string;
  philosophyPillar2Desc: string;
  philosophyPillar2DescAr: string;
  philosophyPillar3Title: string;
  philosophyPillar3TitleAr: string;
  philosophyPillar3Desc: string;
  philosophyPillar3DescAr: string;
  sourcingCardImageUrl: string;
  sourcingCardTitle?: string;
  sourcingCardTitleAr?: string;
  sourcingCardDesc?: string;
  sourcingCardDescAr?: string;
  sourcingMetrics: SourcingMetric[];
  foodSafetyEyebrow: string;
  foodSafetyEyebrowAr: string;
  foodSafetyTitle: string;
  foodSafetyTitleAr: string;
  foodSafetyNarrative: string;
  foodSafetyNarrativeAr: string;
  foodSafetyCtaText: string;
  foodSafetyCtaTextAr: string;
  inspectionEyebrow: string;
  inspectionEyebrowAr: string;
  inspectionTitle: string;
  inspectionTitleAr: string;
  inspectionImageUrl: string;
  inspectionBadgeTitle: string;
  inspectionBadgeTitleAr: string;
  inspectionBadgeDesc: string;
  inspectionBadgeDescAr: string;
  inspectionPillar1Title: string;
  inspectionPillar1TitleAr: string;
  inspectionPillar1Desc: string;
  inspectionPillar1DescAr: string;
  inspectionPillar2Title: string;
  inspectionPillar2TitleAr: string;
  inspectionPillar2Desc: string;
  inspectionPillar2DescAr: string;
  supplyChainEyebrow: string;
  supplyChainEyebrowAr: string;
  supplyChainTitle: string;
  supplyChainTitleAr: string;
  supplyChainSubtitle: string;
  supplyChainSubtitleAr: string;
  supplyChainSteps?: Array<{
    _key?: string;
    number?: string;
    title: string;
    titleAr?: string;
    description?: string;
    descriptionAr?: string;
  }>;
}

export async function getQualityPageContent(): Promise<QualityPageContent> {
  const data = requireFields(
    'qualityPage',
    await fetchDocument<SanityDocument>('qualityPage', QUALITY_PAGE_QUERY, {}, ['qualityPage']),
    ['sourcingCardImage', 'inspectionImage'],
  );
  return {
    bannerTitle: data.bannerTitle,
    bannerTitleAr: data.bannerTitleAr,
    philosophyEyebrow: data.philosophyEyebrow,
    philosophyEyebrowAr: data.philosophyEyebrowAr,
    philosophyTitle: data.philosophyTitle,
    philosophyTitleAr: data.philosophyTitleAr,
    philosophyNarrative: data.philosophyNarrative,
    philosophyNarrativeAr: data.philosophyNarrativeAr,
    philosophyPillar1Title: data.philosophyPillar1Title,
    philosophyPillar1TitleAr: data.philosophyPillar1TitleAr,
    philosophyPillar1Desc: data.philosophyPillar1Desc,
    philosophyPillar1DescAr: data.philosophyPillar1DescAr,
    philosophyPillar2Title: data.philosophyPillar2Title,
    philosophyPillar2TitleAr: data.philosophyPillar2TitleAr,
    philosophyPillar2Desc: data.philosophyPillar2Desc,
    philosophyPillar2DescAr: data.philosophyPillar2DescAr,
    philosophyPillar3Title: data.philosophyPillar3Title,
    philosophyPillar3TitleAr: data.philosophyPillar3TitleAr,
    philosophyPillar3Desc: data.philosophyPillar3Desc,
    philosophyPillar3DescAr: data.philosophyPillar3DescAr,
    sourcingCardImageUrl: urlForImage(data.sourcingCardImage),
    sourcingCardTitle: data.sourcingCardTitle,
    sourcingCardTitleAr: data.sourcingCardTitleAr,
    sourcingCardDesc: data.sourcingCardDesc,
    sourcingCardDescAr: data.sourcingCardDescAr,
    sourcingMetrics: data.sourcingMetrics,
    foodSafetyEyebrow: data.foodSafetyEyebrow,
    foodSafetyEyebrowAr: data.foodSafetyEyebrowAr,
    foodSafetyTitle: data.foodSafetyTitle,
    foodSafetyTitleAr: data.foodSafetyTitleAr,
    foodSafetyNarrative: data.foodSafetyNarrative,
    foodSafetyNarrativeAr: data.foodSafetyNarrativeAr,
    foodSafetyCtaText: data.foodSafetyCtaText,
    foodSafetyCtaTextAr: data.foodSafetyCtaTextAr,
    inspectionEyebrow: data.inspectionEyebrow,
    inspectionEyebrowAr: data.inspectionEyebrowAr,
    inspectionTitle: data.inspectionTitle,
    inspectionTitleAr: data.inspectionTitleAr,
    inspectionImageUrl: urlForImage(data.inspectionImage),
    inspectionBadgeTitle: data.inspectionBadgeTitle,
    inspectionBadgeTitleAr: data.inspectionBadgeTitleAr,
    inspectionBadgeDesc: data.inspectionBadgeDesc,
    inspectionBadgeDescAr: data.inspectionBadgeDescAr,
    inspectionPillar1Title: data.inspectionPillar1Title,
    inspectionPillar1TitleAr: data.inspectionPillar1TitleAr,
    inspectionPillar1Desc: data.inspectionPillar1Desc,
    inspectionPillar1DescAr: data.inspectionPillar1DescAr,
    inspectionPillar2Title: data.inspectionPillar2Title,
    inspectionPillar2TitleAr: data.inspectionPillar2TitleAr,
    inspectionPillar2Desc: data.inspectionPillar2Desc,
    inspectionPillar2DescAr: data.inspectionPillar2DescAr,
    supplyChainEyebrow: data.supplyChainEyebrow,
    supplyChainEyebrowAr: data.supplyChainEyebrowAr,
    supplyChainTitle: data.supplyChainTitle,
    supplyChainTitleAr: data.supplyChainTitleAr,
    supplyChainSubtitle: data.supplyChainSubtitle,
    supplyChainSubtitleAr: data.supplyChainSubtitleAr,
    supplyChainSteps: data.supplyChainSteps,
  };
}

export interface ServicesPageContent {
  bannerTitle: string;
  bannerTitleAr: string;
  bannerSubtitle: string;
  bannerSubtitleAr: string;
}

export async function getServicesPageContent(): Promise<ServicesPageContent> {
  const data = await fetchDocument<SanityDocument>('servicesPage', SERVICES_PAGE_QUERY, {}, ['servicesPage']);
  return {
    bannerTitle: data.bannerTitle,
    bannerTitleAr: data.bannerTitleAr,
    bannerSubtitle: data.bannerSubtitle,
    bannerSubtitleAr: data.bannerSubtitleAr,
  };
}

export interface RetailPartnerItem {
  _key?: string;
  id?: string;
  name: string;
  nameAr?: string;
  image: string;
  category?: string;
}

export interface SourcingCountryItem {
  _key?: string;
  name: string;
  nameAr: string;
  flag: string;
  crops?: string;
  cropsAr?: string;
}

export interface PartnersPageContent {
  bannerTitle: string;
  bannerTitleAr: string;
  bannerSubtitle: string;
  bannerSubtitleAr: string;
  retailEyebrow: string;
  retailEyebrowAr: string;
  retailTitle: string;
  retailTitleAr: string;
  retailPartners?: RetailPartnerItem[];
  localEyebrow: string;
  localEyebrowAr: string;
  localTitle: string;
  localTitleAr: string;
  localNarrative: string;
  localNarrativeAr: string;
  localPartnerImageUrl: string;
  localBadge?: string;
  localBadgeAr?: string;
  localTag1: string;
  localTag1Ar: string;
  localTag2: string;
  localTag2Ar: string;
  localTag3: string;
  localTag3Ar: string;
  globalEyebrow: string;
  globalEyebrowAr: string;
  globalTitle: string;
  globalTitleAr: string;
  globalSubtitle: string;
  globalSubtitleAr: string;
  globalCountries?: SourcingCountryItem[];
}

interface SanityRetailPartner {
  _key?: string;
  name: string;
  nameAr?: string;
  logo?: unknown;
  category?: string;
}

interface SanitySourcingCountry {
  _key?: string;
  name: string;
  nameAr?: string;
  flag?: unknown;
  crops?: string;
  cropsAr?: string;
}

export async function getPartnersPageContent(): Promise<PartnersPageContent> {
  const data = requireFields(
    'partnersPage',
    await fetchDocument<SanityDocument>('partnersPage', PARTNERS_PAGE_QUERY, {}, ['partnersPage']),
    ['localPartnerImage'],
  );
  return {
    bannerTitle: data.bannerTitle,
    bannerTitleAr: data.bannerTitleAr,
    bannerSubtitle: data.bannerSubtitle,
    bannerSubtitleAr: data.bannerSubtitleAr,
    retailEyebrow: data.retailEyebrow,
    retailEyebrowAr: data.retailEyebrowAr,
    retailTitle: data.retailTitle,
    retailTitleAr: data.retailTitleAr,
    retailPartners: (data.retailPartners ?? []).map((item: SanityRetailPartner) => ({
          _key: item._key,
          id: item._key || item.name?.toLowerCase().replace(/\s+/g, '-'),
          name: item.name,
          nameAr: item.nameAr || item.name,
          image: item.logo ? urlForImage(item.logo) : '/partners/almeera-logo-b.svg',
          category: item.category || 'hypermarket',
      })),
    localEyebrow: data.localEyebrow,
    localEyebrowAr: data.localEyebrowAr,
    localTitle: data.localTitle,
    localTitleAr: data.localTitleAr,
    localNarrative: data.localNarrative,
    localNarrativeAr: data.localNarrativeAr,
    localPartnerImageUrl: urlForImage(data.localPartnerImage),
    localBadge: data.localBadge,
    localBadgeAr: data.localBadgeAr,
    localTag1: data.localTag1,
    localTag1Ar: data.localTag1Ar,
    localTag2: data.localTag2,
    localTag2Ar: data.localTag2Ar,
    localTag3: data.localTag3,
    localTag3Ar: data.localTag3Ar,
    globalEyebrow: data.globalEyebrow,
    globalEyebrowAr: data.globalEyebrowAr,
    globalTitle: data.globalTitle,
    globalTitleAr: data.globalTitleAr,
    globalSubtitle: data.globalSubtitle,
    globalSubtitleAr: data.globalSubtitleAr,
    globalCountries: (data.globalCountries ?? []).map((item: SanitySourcingCountry) => ({
          _key: item._key,
          name: item.name,
          nameAr: item.nameAr || item.name,
          flag: item.flag ? urlForImage(item.flag) : '/flags/jordan.svg',
          crops: item.crops || '',
          cropsAr: item.cropsAr || '',
      })),
  };
}

export interface ContactPageContent {
  bannerTitle: string;
  bannerTitleAr: string;
  inquiryEyebrow: string;
  inquiryEyebrowAr: string;
  inquiryTitle: string;
  inquiryTitleAr: string;
  inquirySubtitle: string;
  inquirySubtitleAr: string;
  addressLabel: string;
  addressLabelAr: string;
  addressText: string;
  addressTextAr: string;
  crNumber: string;
  crNumberAr: string;
  emailLabel: string;
  emailLabelAr: string;
  emailAddress: string;
  callLabel: string;
  callLabelAr: string;
  phoneTel: string;
  phoneMobile: string;
  phoneWhatsApp: string;
  formSubmitText: string;
  formSubmitTextAr: string;
  formSuccessMessage: string;
  formSuccessMessageAr: string;
  facilityEyebrow: string;
  facilityEyebrowAr: string;
  facilityTitle: string;
  facilityTitleAr: string;
  badgeLocationLabel: string;
  badgeLocationLabelAr: string;
  badgeLocationValue: string;
  badgeLocationValueAr: string;
  badgeCapacityLabel: string;
  badgeCapacityLabelAr: string;
  badgeCapacityValue: string;
  badgeCapacityValueAr: string;
  badgeOperationsLabel: string;
  badgeOperationsLabelAr: string;
  badgeOperationsValue: string;
  badgeOperationsValueAr: string;
  badgeComplianceLabel: string;
  badgeComplianceLabelAr: string;
  badgeComplianceValue: string;
  badgeComplianceValueAr: string;
  googleMapsEmbedUrl: string;
  directionsUrl: string;
  facilityCardTitle: string;
  facilityCardTitleAr: string;
  facilityCardAddress: string;
  facilityCardAddressAr: string;
}

export async function getContactPageContent(): Promise<ContactPageContent> {
  const data = await fetchDocument<SanityDocument>('contactPage', CONTACT_PAGE_QUERY, {}, ['contactPage']);
  return {
    bannerTitle: data.bannerTitle,
    bannerTitleAr: data.bannerTitleAr,
    inquiryEyebrow: data.inquiryEyebrow,
    inquiryEyebrowAr: data.inquiryEyebrowAr,
    inquiryTitle: data.inquiryTitle,
    inquiryTitleAr: data.inquiryTitleAr,
    inquirySubtitle: data.inquirySubtitle,
    inquirySubtitleAr: data.inquirySubtitleAr,
    addressLabel: data.addressLabel,
    addressLabelAr: data.addressLabelAr,
    addressText: data.addressText,
    addressTextAr: data.addressTextAr,
    crNumber: data.crNumber,
    crNumberAr: data.crNumberAr,
    emailLabel: data.emailLabel,
    emailLabelAr: data.emailLabelAr,
    emailAddress: data.emailAddress,
    callLabel: data.callLabel,
    callLabelAr: data.callLabelAr,
    phoneTel: data.phoneTel,
    phoneMobile: data.phoneMobile,
    phoneWhatsApp: data.phoneWhatsApp,
    formSubmitText: data.formSubmitText,
    formSubmitTextAr: data.formSubmitTextAr,
    formSuccessMessage: data.formSuccessMessage,
    formSuccessMessageAr: data.formSuccessMessageAr,
    facilityEyebrow: data.facilityEyebrow,
    facilityEyebrowAr: data.facilityEyebrowAr,
    facilityTitle: data.facilityTitle,
    facilityTitleAr: data.facilityTitleAr,
    badgeLocationLabel: data.badgeLocationLabel,
    badgeLocationLabelAr: data.badgeLocationLabelAr,
    badgeLocationValue: data.badgeLocationValue,
    badgeLocationValueAr: data.badgeLocationValueAr,
    badgeCapacityLabel: data.badgeCapacityLabel,
    badgeCapacityLabelAr: data.badgeCapacityLabelAr,
    badgeCapacityValue: data.badgeCapacityValue,
    badgeCapacityValueAr: data.badgeCapacityValueAr,
    badgeOperationsLabel: data.badgeOperationsLabel,
    badgeOperationsLabelAr: data.badgeOperationsLabelAr,
    badgeOperationsValue: data.badgeOperationsValue,
    badgeOperationsValueAr: data.badgeOperationsValueAr,
    badgeComplianceLabel: data.badgeComplianceLabel,
    badgeComplianceLabelAr: data.badgeComplianceLabelAr,
    badgeComplianceValue: data.badgeComplianceValue,
    badgeComplianceValueAr: data.badgeComplianceValueAr,
    googleMapsEmbedUrl: data.googleMapsEmbedUrl,
    directionsUrl: data.directionsUrl,
    facilityCardTitle: data.facilityCardTitle,
    facilityCardTitleAr: data.facilityCardTitleAr,
    facilityCardAddress: data.facilityCardAddress,
    facilityCardAddressAr: data.facilityCardAddressAr,
  };
}

export interface CategorySectionItem {
  _key?: string;
  slug: string;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  description: string;
  descriptionAr: string;
  badge?: string;
  badgeAr?: string;
  heroImageUrl?: string;
}

export interface ProductsPageContent {
  bannerTitle: string;
  bannerTitleAr: string;
  bannerSubtitle: string;
  bannerSubtitleAr: string;
  categorySections: CategorySectionItem[];
  vegTitle: string;
  vegTitleAr: string;
  vegSubtitle: string;
  vegSubtitleAr: string;
  vegDescription: string;
  vegDescriptionAr: string;
  fruitsTitle: string;
  fruitsTitleAr: string;
  fruitsSubtitle: string;
  fruitsSubtitleAr: string;
  fruitsDescription: string;
  fruitsDescriptionAr: string;
  leafyTitle: string;
  leafyTitleAr: string;
  leafySubtitle: string;
  leafySubtitleAr: string;
  leafyDescription: string;
  leafyDescriptionAr: string;
  specialtyTitle: string;
  specialtyTitleAr: string;
  specialtySubtitle: string;
  specialtySubtitleAr: string;
  specialtyDescription: string;
  specialtyDescriptionAr: string;
}

export async function getProductsPageContent(): Promise<ProductsPageContent> {
  const data = await fetchDocument<SanityDocument>('productsPage', PRODUCTS_PAGE_QUERY, {}, ['productsPage']);
  const rawCategories = Array.isArray(data.categorySections) ? data.categorySections : [];
  const categorySections: CategorySectionItem[] = rawCategories.map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (item: any): CategorySectionItem => ({
      _key: item._key || item.slug,
      slug: item.slug,
      title: item.title || '',
      titleAr: item.titleAr || item.title || '',
      subtitle: item.subtitle || '',
      subtitleAr: item.subtitleAr || '',
      description: item.description || '',
      descriptionAr: item.descriptionAr || '',
      badge: item.badge || 'OUR FRESH FRUIT AND VEGETABLES',
      badgeAr: item.badgeAr || 'منتجاتنا',
      heroImageUrl: item.heroImage ? urlForImage(item.heroImage) : undefined,
    })
  );

  return {
    bannerTitle: data.bannerTitle,
    bannerTitleAr: data.bannerTitleAr,
    bannerSubtitle: data.bannerSubtitle,
    bannerSubtitleAr: data.bannerSubtitleAr,
    categorySections:
      categorySections,
    vegTitle: data.vegTitle,
    vegTitleAr: data.vegTitleAr,
    vegSubtitle: data.vegSubtitle,
    vegSubtitleAr: data.vegSubtitleAr,
    vegDescription: data.vegDescription,
    vegDescriptionAr: data.vegDescriptionAr,
    fruitsTitle: data.fruitsTitle,
    fruitsTitleAr: data.fruitsTitleAr,
    fruitsSubtitle: data.fruitsSubtitle,
    fruitsSubtitleAr: data.fruitsSubtitleAr,
    fruitsDescription: data.fruitsDescription,
    fruitsDescriptionAr: data.fruitsDescriptionAr,
    leafyTitle: data.leafyTitle,
    leafyTitleAr: data.leafyTitleAr,
    leafySubtitle: data.leafySubtitle,
    leafySubtitleAr: data.leafySubtitleAr,
    leafyDescription: data.leafyDescription,
    leafyDescriptionAr: data.leafyDescriptionAr,
    specialtyTitle: data.specialtyTitle,
    specialtyTitleAr: data.specialtyTitleAr,
    specialtySubtitle: data.specialtySubtitle,
    specialtySubtitleAr: data.specialtySubtitleAr,
    specialtyDescription: data.specialtyDescription,
    specialtyDescriptionAr: data.specialtyDescriptionAr,
  };
}

export async function getCategorySection(categorySlug: string): Promise<CategorySectionItem> {
  const catDoc = requireFields(
    'categoryPage',
    await fetchDocument<SanityDocument>(
      'categoryPage',
      CATEGORY_PAGE_QUERY,
      { id: `categoryPage-${categorySlug}`, slug: categorySlug },
      ['categoryPage', 'productsPage', `category-${categorySlug}`],
    ),
    ['title'],
  );
  return {
    _key: catDoc._id || `cat-${categorySlug}`,
    slug: catDoc.category || categorySlug,
    title: catDoc.title,
    titleAr: catDoc.titleAr || catDoc.title,
    subtitle: catDoc.subtitle || '',
    subtitleAr: catDoc.subtitleAr || '',
    description: catDoc.subtitle || '',
    descriptionAr: catDoc.subtitleAr || '',
    badge: catDoc.badge || 'OUR FRESH FRUIT AND VEGETABLES',
    badgeAr: catDoc.badgeAr || 'منتجاتنا',
    heroImageUrl: catDoc.bannerImage ? urlForImage(catDoc.bannerImage) : undefined,
  };
}

export interface LegalBulletPoint {
  _key?: string;
  text: string;
  textAr?: string;
}

export interface LegalSectionItem {
  _key?: string;
  title: string;
  titleAr?: string;
  body: string;
  bodyAr?: string;
  bulletPoints?: LegalBulletPoint[];
}

export interface LegalPageContent {
  bannerTitle: string;
  bannerTitleAr: string;
  badge: string;
  badgeAr: string;
  title: string;
  titleAr: string;
  lastUpdated: string;
  lastUpdatedAr: string;
  sections: LegalSectionItem[];
}

export async function getPrivacyPageContent(): Promise<LegalPageContent> {
  const data = await fetchDocument<SanityDocument>('privacyPage', PRIVACY_PAGE_QUERY, {}, ['privacyPage']);
  return {
    bannerTitle: data.bannerTitle,
    bannerTitleAr: data.bannerTitleAr,
    badge: data.badge,
    badgeAr: data.badgeAr,
    title: data.title,
    titleAr: data.titleAr,
    lastUpdated: data.lastUpdated,
    lastUpdatedAr: data.lastUpdatedAr,
    sections: data.sections,
  };
}

export async function getTermsPageContent(): Promise<LegalPageContent> {
  const data = await fetchDocument<SanityDocument>('termsPage', TERMS_PAGE_QUERY, {}, ['termsPage']);
  return {
    bannerTitle: data.bannerTitle,
    bannerTitleAr: data.bannerTitleAr,
    badge: data.badge,
    badgeAr: data.badgeAr,
    title: data.title,
    titleAr: data.titleAr,
    lastUpdated: data.lastUpdated,
    lastUpdatedAr: data.lastUpdatedAr,
    sections: data.sections,
  };
}


