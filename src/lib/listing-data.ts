import categoriesJson from "@/data/categories.json";
import facilitiesJson from "@/data/facilities.json";
import listingsJson from "@/data/listings.json";
import locationsJson from "@/data/locations.json";
import packagesJson from "@/data/packages.json";
import type {
  AreaOption,
  CategoryOption,
  CityId,
  CityOption,
  FacilityOption,
  ListingCategory,
  ListingItem,
  PricingPackage,
} from "@/types/listing";

export const CITIES: CityOption[] = locationsJson.cities as CityOption[];
export const AREAS: AreaOption[] = locationsJson.areas as AreaOption[];
export const CATEGORIES: CategoryOption[] = categoriesJson as CategoryOption[];
export const FACILITIES: FacilityOption[] = facilitiesJson as FacilityOption[];
export const PACKAGES: PricingPackage[] = packagesJson as PricingPackage[];
export const INITIAL_LISTINGS: ListingItem[] = listingsJson as ListingItem[];

export const LISTING_IMAGE_OPTIONS: { value: string; label: string }[] = [
  { value: "/images/kos-eksklusif-1.webp", label: "Kamar Eksklusif Kayu" },
  { value: "/images/kos-eksklusif-2.webp", label: "Studio Loft Modern" },
  { value: "/images/kos-putri-1.webp", label: "Kamar Putri Terang" },
  { value: "/images/kos-putra-1.webp", label: "Kamar Putra Minimalis" },
  { value: "/images/kos-campur-1.webp", label: "Coliving Tropis" },
  { value: "/images/apartemen-1.webp", label: "Apartemen Studio" },
  { value: "/images/fasilitas-komunal.webp", label: "Ruang Komunal" },
  { value: "/images/eksterior-kos.webp", label: "Fasad Bangunan" },
];

export function getCityById(id: CityId | string): CityOption | undefined {
  return CITIES.find((city) => city.id === id);
}

export function getAreasByCity(cityId: CityId | ""): AreaOption[] {
  if (!cityId) return AREAS;
  return AREAS.filter((area) => area.cityId === cityId);
}

export function getAreaById(areaId: string): AreaOption | undefined {
  return AREAS.find((area) => area.id === areaId);
}

export function getCategoryById(
  id: ListingCategory | string
): CategoryOption | undefined {
  return CATEGORIES.find((category) => category.id === id);
}

export function getFacilityLabel(key: string): string {
  return FACILITIES.find((item) => item.key === key)?.label ?? key;
}

export function getPackageById(id: string): PricingPackage | undefined {
  return PACKAGES.find((pkg) => pkg.id === id);
}

export function getStaticListingBySlug(slug: string): ListingItem | undefined {
  return INITIAL_LISTINGS.find((item) => item.slug === slug);
}

export function getRelatedListings(
  target: ListingItem,
  allListings: ListingItem[] = INITIAL_LISTINGS,
  limit = 3
): ListingItem[] {
  return allListings
    .filter((item) => item.id !== target.id && item.cityId === target.cityId)
    .sort((a, b) => {
      const aScore =
        (a.areaId === target.areaId ? 4 : 0) +
        (a.category === target.category ? 2 : 0) +
        (a.isBoostTop ? 3 : 0) +
        (a.isFeatured ? 2 : 0);
      const bScore =
        (b.areaId === target.areaId ? 4 : 0) +
        (b.category === target.category ? 2 : 0) +
        (b.isBoostTop ? 3 : 0) +
        (b.isFeatured ? 2 : 0);
      if (bScore !== aScore) return bScore - aScore;
      return b.rating - a.rating;
    })
    .slice(0, limit);
}
