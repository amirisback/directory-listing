export type CityId = "yogyakarta" | "bandung";

export type ListingCategory =
  "putra" | "putri" | "campur" | "eksklusif" | "apartemen";

export type FacilityKey =
  | "wifi"
  | "ac"
  | "kamar-mandi-dalam"
  | "parkir-mobil"
  | "dapur"
  | "laundry"
  | "akses-24-jam"
  | "water-heater";

export type SortOption =
  "featured" | "price-asc" | "price-desc" | "rating-desc" | "newest";

export type ListingPackageId = "gratis" | "featured-30" | "boost-top";

export interface CityOption {
  id: CityId;
  name: string;
  province: string;
  tagline: string;
  highlights: string[];
}

export interface AreaOption {
  id: string;
  cityId: CityId;
  name: string;
  district: string;
  campusNear: string;
  description: string;
}

export interface CategoryOption {
  id: ListingCategory;
  name: string;
  shortName: string;
  description: string;
}

export interface FacilityOption {
  key: FacilityKey;
  label: string;
}

export interface PricingPackage {
  id: ListingPackageId;
  name: string;
  price: number;
  durationLabel: string;
  tagline: string;
  badgeLabel: string | null;
  highlighted: boolean;
  isFeatured: boolean;
  isBoostTop: boolean;
  features: string[];
}

export interface ListingReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  comment: string;
}

export interface ListingOwner {
  name: string;
  phone: string;
  whatsapp: string;
  responseRate: string;
  joinedYear: number;
}

export interface ListingItem {
  id: string;
  slug: string;
  title: string;
  category: ListingCategory;
  cityId: CityId;
  cityName: string;
  areaId: string;
  areaName: string;
  address: string;
  nearbyLandmarks: string[];
  pricePerMonth: number;
  pricePerYear: number;
  deposit: number;
  electricityIncluded: boolean;
  roomSize: string;
  roomsAvailable: number;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isBoostTop: boolean;
  isVerified: boolean;
  packageId: ListingPackageId;
  facilities: FacilityKey[];
  images: string[];
  description: string;
  rules: string[];
  owner: ListingOwner;
  reviews: ListingReview[];
  createdAt: string;
  isCustom?: boolean;
}

export interface ListingFilterState {
  q: string;
  city: CityId | "";
  area: string;
  category: ListingCategory | "";
  minPrice: number | null;
  maxPrice: number | null;
  facilities: FacilityKey[];
  verified: boolean;
  sort: SortOption;
  page: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
