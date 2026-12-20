import type {
  CityId,
  FacilityKey,
  ListingCategory,
  ListingFilterState,
  ListingItem,
  PaginatedResult,
  SortOption,
} from "@/types/listing";

const VALID_CITIES: ReadonlySet<string> = new Set(["yogyakarta", "bandung"]);
const VALID_CATEGORIES: ReadonlySet<string> = new Set([
  "putra",
  "putri",
  "campur",
  "eksklusif",
  "apartemen",
]);
const VALID_FACILITIES: ReadonlySet<string> = new Set([
  "wifi",
  "ac",
  "kamar-mandi-dalam",
  "parkir-mobil",
  "dapur",
  "laundry",
  "akses-24-jam",
  "water-heater",
]);
const VALID_SORTS: ReadonlySet<string> = new Set([
  "featured",
  "price-asc",
  "price-desc",
  "rating-desc",
  "newest",
]);

export const DEFAULT_FILTER_STATE: ListingFilterState = {
  q: "",
  city: "",
  area: "",
  category: "",
  minPrice: null,
  maxPrice: null,
  facilities: [],
  verified: false,
  sort: "featured",
  page: 1,
};

export interface RawSearchParams {
  [key: string]: string | string[] | undefined;
}

function getFirstValue(
  value: string | string[] | undefined
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function parsePositiveInt(value: string | undefined): number | null {
  if (!value) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.floor(parsed);
}

/**
 * Parses URL query parameters into a normalized ListingFilterState object.
 */
export function parseFilterParams(params: RawSearchParams): ListingFilterState {
  const q = (getFirstValue(params.q) ?? "").trim();

  const rawCity = (getFirstValue(params.kota) ?? "").trim().toLowerCase();
  const city: CityId | "" = VALID_CITIES.has(rawCity)
    ? (rawCity as CityId)
    : "";

  const area = (getFirstValue(params.area) ?? "").trim().toLowerCase();

  const rawCategory = (getFirstValue(params.kategori) ?? "")
    .trim()
    .toLowerCase();
  const category: ListingCategory | "" = VALID_CATEGORIES.has(rawCategory)
    ? (rawCategory as ListingCategory)
    : "";

  const minPrice = parsePositiveInt(getFirstValue(params.min));
  const maxPrice = parsePositiveInt(getFirstValue(params.max));

  const rawFacilities = getFirstValue(params.fasilitas) ?? "";
  const facilities = rawFacilities
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter((item): item is FacilityKey => VALID_FACILITIES.has(item));

  const verified = getFirstValue(params.verified) === "1";

  const rawSort = (getFirstValue(params.urut) ?? "").trim().toLowerCase();
  const sort: SortOption = VALID_SORTS.has(rawSort)
    ? (rawSort as SortOption)
    : "featured";

  const rawPage = parsePositiveInt(getFirstValue(params.hal));
  const page = rawPage && rawPage >= 1 ? rawPage : 1;

  return {
    q,
    city,
    area,
    category,
    minPrice,
    maxPrice,
    facilities: Array.from(new Set(facilities)),
    verified,
    sort,
    page,
  };
}

/**
 * Serializes a ListingFilterState into a clean query string (omits defaults).
 */
export function buildFilterQueryString(
  state: Partial<ListingFilterState>
): string {
  const merged: ListingFilterState = {
    ...DEFAULT_FILTER_STATE,
    ...state,
  };
  const params = new URLSearchParams();

  if (merged.q.trim()) params.set("q", merged.q.trim());
  if (merged.city) params.set("kota", merged.city);
  if (merged.area) params.set("area", merged.area);
  if (merged.category) params.set("kategori", merged.category);
  if (merged.minPrice !== null && merged.minPrice > 0) {
    params.set("min", String(merged.minPrice));
  }
  if (merged.maxPrice !== null && merged.maxPrice > 0) {
    params.set("max", String(merged.maxPrice));
  }
  if (merged.facilities.length > 0) {
    params.set("fasilitas", Array.from(new Set(merged.facilities)).join(","));
  }
  if (merged.verified) params.set("verified", "1");
  if (merged.sort !== "featured") params.set("urut", merged.sort);
  if (merged.page > 1) params.set("hal", String(merged.page));

  return params.toString();
}

/**
 * Applies multi-filter combinations to listings.
 */
export function filterListings(
  listings: ListingItem[],
  state: ListingFilterState
): ListingItem[] {
  const keyword = state.q.trim().toLowerCase();

  return listings.filter((item) => {
    if (state.city && item.cityId !== state.city) return false;
    if (state.area && item.areaId !== state.area) return false;
    if (state.category && item.category !== state.category) return false;

    if (state.minPrice !== null && item.pricePerMonth < state.minPrice) {
      return false;
    }
    if (state.maxPrice !== null && item.pricePerMonth > state.maxPrice) {
      return false;
    }

    if (state.verified && !item.isVerified) return false;

    if (state.facilities.length > 0) {
      const hasAll = state.facilities.every((facility) =>
        item.facilities.includes(facility)
      );
      if (!hasAll) return false;
    }

    if (keyword) {
      const haystack = [
        item.title,
        item.cityName,
        item.areaName,
        item.address,
        item.category,
        item.description,
        ...item.nearbyLandmarks,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(keyword)) return false;
    }

    return true;
  });
}

function getTierRank(item: ListingItem): number {
  if (item.isBoostTop) return 3;
  if (item.isFeatured) return 2;
  return 1;
}

/**
 * Sorts listings with explicit Featured / Boost Top monetization priority.
 */
export function sortListings(
  listings: ListingItem[],
  sort: SortOption
): ListingItem[] {
  const copy = [...listings];

  copy.sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return a.pricePerMonth - b.pricePerMonth;
      case "price-desc":
        return b.pricePerMonth - a.pricePerMonth;
      case "rating-desc":
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.reviewCount - a.reviewCount;
      case "newest":
        return b.createdAt.localeCompare(a.createdAt);
      case "featured":
      default: {
        const tierDiff = getTierRank(b) - getTierRank(a);
        if (tierDiff !== 0) return tierDiff;
        if (b.isVerified !== a.isVerified) return b.isVerified ? 1 : -1;
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.createdAt.localeCompare(a.createdAt);
      }
    }
  });

  return copy;
}

/**
 * Paginates an array of items safely, clamping out-of-range page numbers.
 */
export function paginateListings<T>(
  items: T[],
  requestedPage: number,
  pageSize = 9
): PaginatedResult<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, requestedPage), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

/**
 * Counts active user-applied filters (excluding sort and pagination).
 */
export function countActiveFilters(state: ListingFilterState): number {
  let count = 0;
  if (state.q.trim()) count += 1;
  if (state.city) count += 1;
  if (state.area) count += 1;
  if (state.category) count += 1;
  if (state.minPrice !== null && state.minPrice > 0) count += 1;
  if (state.maxPrice !== null && state.maxPrice > 0) count += 1;
  count += state.facilities.length;
  if (state.verified) count += 1;
  return count;
}

/**
 * Formats an IDR numeric value into readable Indonesian currency.
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Creates a clean URL slug from a listing title.
 */
export function slugifyTitle(title: string): string {
  const cleaned = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return cleaned || "listing-kos";
}

/**
 * Builds a clean WhatsApp deep link for contacting a property owner.
 */
export function buildWhatsAppUrl(
  whatsappNumber: string,
  listingTitle: string,
  areaName: string
): string {
  const digits = whatsappNumber.replace(/\D/g, "");
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const message = encodeURIComponent(
    `Halo, saya melihat iklan "${listingTitle}" (${areaName}) di KosLokal.id. Apakah kamar masih tersedia?`
  );
  return `https://wa.me/${normalized}?text=${message}`;
}
