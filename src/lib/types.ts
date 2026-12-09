export type MediaDTO = {
  _id: string;
  url: string;
  resourceType: "image" | "video";
  alt?: string;
  fileName?: string;
  width?: number;
  height?: number;
  provider?: "cloudinary" | "static";
};
export type Pair = { label: string; value: string };
export type Status = "published" | "draft";
export type Faq = { question: string; answer: string };
export type SeoDTO = {
  seoTitle: string;
  seoDescription: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: MediaDTO | null;
  canonicalUrl: string;
  noindex: boolean;
  faqs: Faq[];
  updatedAt?: string;
};

export type SettingsDTO = {
  siteName: string;
  shortName: string;
  tagline: string;
  logoLight: MediaDTO | null;
  logoDark: MediaDTO | null;
  showWordmark: boolean;
  phones: string[];
  whatsapp: string;
  email: string;
  address: string;
  locationLabel: string;
  mapsUrl: string;
  mapEmbedQuery: string;
  hours: string;
  instagram: string;
  youtube: string;
  facebook: string;
  footerDescription: string;
  footerNote: string;
  enquiryTemplate: string;
  siteUrl: string;
  geoLat: number | null;
  geoLng: number | null;
  openingHoursSpec: string;
  seoDefaultTitle: string;
  seoDefaultDescription: string;
  seoKeywords: string;
  ogImage: MediaDTO | null;
};

export type HomeDTO = {
  heroEyebrow: string;
  heroTitle: string;
  heroTagline: string;
  heroIntro: string;
  heroImage: MediaDTO | null;
  heroVideo: MediaDTO | null;
  ctaLabel: string;
  ctaHref: string;
  showStats: boolean;
  showIntro: boolean;
  introHeading: string;
  introBody: string;
  introHighlights: Pair[];
  showGoats: boolean;
  goatsHeading: string;
  goatsNote: string;
};

export type GoatDTO = {
  _id: string;
  tag: string;
  name: string;
  breed: { _id: string; name: string; slug: string } | null;
  sex: "male" | "female";
  saleStatus: "available" | "reserved" | "sold";
  price: number | null;
  showPrice: boolean;
  images: MediaDTO[];
  video: MediaDTO | null;
  details: Pair[];
  notes: string;
  status: Status;
  displayOrder: number;
};

export type BreedDTO = SeoDTO & {
  _id: string;
  name: string;
  slug: string;
  origin: string;
  shortDescription: string;
  content: string;
  isSpeciality: boolean;
  availability: "available" | "limited" | "on-request" | "unavailable";
  traits: Pair[];
  image: MediaDTO | null;
  gallery: MediaDTO[];
  status: Status;
  displayOrder: number;
  seoTitle: string;
  seoDescription: string;
};

export type ServiceDTO = SeoDTO & {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  content: string;
  features: string[];
  showPricing: boolean;
  priceFrom: number | null;
  priceTo: number | null;
  priceUnit: string;
  priceNote: string;
  image: MediaDTO | null;
  gallery: MediaDTO[];
  status: Status;
  displayOrder: number;
  seoTitle: string;
  seoDescription: string;
};

export type PageDTO = SeoDTO & {
  _id: string;
  title: string;
  slug: string;
  eyebrow: string;
  shortDescription: string;
  content: string;
  highlights: Pair[];
  coverImage: MediaDTO | null;
  images: MediaDTO[];
  videos: MediaDTO[];
  youtubeUrl: string;
  showInNav: boolean;
  showInFooter: boolean;
  status: Status;
  displayOrder: number;
  seoTitle: string;
  seoDescription: string;
};

export type GalleryDTO = {
  _id: string;
  media: MediaDTO | null;
  youtubeUrl: string;
  caption: string;
  category: string;
  status: Status;
  displayOrder: number;
};

export type NavLink = { href: string; label: string };
