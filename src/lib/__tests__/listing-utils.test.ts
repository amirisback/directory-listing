import { describe, expect, it } from "vitest";
import { INITIAL_LISTINGS } from "@/lib/listing-data";
import {
  DEFAULT_FILTER_STATE,
  buildFilterQueryString,
  buildWhatsAppUrl,
  countActiveFilters,
  filterListings,
  formatRupiah,
  paginateListings,
  parseFilterParams,
  slugifyTitle,
  sortListings,
} from "@/lib/listing-utils";

describe("Listing Directory Utilities", () => {
  it("contains at least 16 rich seed listings across Yogyakarta and Bandung", () => {
    expect(INITIAL_LISTINGS.length).toBeGreaterThanOrEqual(16);
    const jogjaCount = INITIAL_LISTINGS.filter(
      (item) => item.cityId === "yogyakarta"
    ).length;
    const bandungCount = INITIAL_LISTINGS.filter(
      (item) => item.cityId === "bandung"
    ).length;
    expect(jogjaCount).toBeGreaterThanOrEqual(6);
    expect(bandungCount).toBeGreaterThanOrEqual(6);
  });

  it("parses and builds URL query strings accurately", () => {
    const parsed = parseFilterParams({
      q: "UGM",
      kota: "yogyakarta",
      area: "pogung",
      kategori: "eksklusif",
      min: "1000000",
      max: "2500000",
      fasilitas: "wifi,ac,invalid-key",
      verified: "1",
      urut: "price-asc",
      hal: "2",
    });

    expect(parsed.q).toBe("UGM");
    expect(parsed.city).toBe("yogyakarta");
    expect(parsed.area).toBe("pogung");
    expect(parsed.category).toBe("eksklusif");
    expect(parsed.minPrice).toBe(1000000);
    expect(parsed.maxPrice).toBe(2500000);
    expect(parsed.facilities).toEqual(["wifi", "ac"]);
    expect(parsed.verified).toBe(true);
    expect(parsed.sort).toBe("price-asc");
    expect(parsed.page).toBe(2);

    const qs = buildFilterQueryString(parsed);
    expect(qs).toContain("kota=yogyakarta");
    expect(qs).toContain("fasilitas=wifi%2Cac");
    expect(qs).toContain("verified=1");
    expect(qs).toContain("urut=price-asc");
    expect(qs).toContain("hal=2");
  });

  it("omits default values when serializing query string", () => {
    expect(buildFilterQueryString(DEFAULT_FILTER_STATE)).toBe("");
  });

  it("filters listings by combined city, category, price, facilities, and verified status", () => {
    const filtered = filterListings(INITIAL_LISTINGS, {
      ...DEFAULT_FILTER_STATE,
      city: "yogyakarta",
      category: "eksklusif",
      maxPrice: 2200000,
      facilities: ["wifi", "ac", "parkir-mobil"],
      verified: true,
    });

    expect(filtered.length).toBeGreaterThan(0);
    for (const item of filtered) {
      expect(item.cityId).toBe("yogyakarta");
      expect(item.category).toBe("eksklusif");
      expect(item.pricePerMonth).toBeLessThanOrEqual(2200000);
      expect(item.isVerified).toBe(true);
      expect(item.facilities).toContain("wifi");
      expect(item.facilities).toContain("ac");
      expect(item.facilities).toContain("parkir-mobil");
    }
  });

  it("prioritizes Boost Top Area and Featured listings under default featured sort", () => {
    const sorted = sortListings(INITIAL_LISTINGS, "featured");
    expect(sorted[0]?.isBoostTop).toBe(true);
    expect(sorted[0]?.isFeatured).toBe(true);

    const firstRegularIndex = sorted.findIndex((item) => !item.isFeatured);
    expect(firstRegularIndex).toBeGreaterThan(0);
    for (let i = 0; i < firstRegularIndex; i++) {
      expect(sorted[i]?.isFeatured).toBe(true);
    }
  });

  it("sorts accurately by price ascending, price descending, and rating", () => {
    const asc = sortListings(INITIAL_LISTINGS, "price-asc");
    expect(asc[0]!.pricePerMonth).toBeLessThanOrEqual(
      asc[asc.length - 1]!.pricePerMonth
    );

    const desc = sortListings(INITIAL_LISTINGS, "price-desc");
    expect(desc[0]!.pricePerMonth).toBeGreaterThanOrEqual(
      desc[desc.length - 1]!.pricePerMonth
    );

    const rated = sortListings(INITIAL_LISTINGS, "rating-desc");
    expect(rated[0]!.rating).toBeGreaterThanOrEqual(
      rated[rated.length - 1]!.rating
    );
  });

  it("paginates items safely and clamps out-of-range page numbers", () => {
    const page1 = paginateListings(INITIAL_LISTINGS, 1, 9);
    expect(page1.items.length).toBe(9);
    expect(page1.totalPages).toBe(Math.ceil(INITIAL_LISTINGS.length / 9));

    const overflow = paginateListings(INITIAL_LISTINGS, 99, 9);
    expect(overflow.page).toBe(page1.totalPages);
    expect(overflow.items.length).toBeGreaterThan(0);
  });

  it("counts active filters, formats Rupiah, slugifies titles, and builds WhatsApp URL", () => {
    const count = countActiveFilters({
      ...DEFAULT_FILTER_STATE,
      q: "ITB",
      city: "bandung",
      facilities: ["wifi", "ac"],
      verified: true,
    });
    expect(count).toBe(5);

    expect(formatRupiah(1500000)).toContain("1.500.000");
    expect(slugifyTitle("Griya Cendana Pogung #1!")).toBe(
      "griya-cendana-pogung-1"
    );

    const wa = buildWhatsAppUrl("081234567890", "Griya Cendana", "Pogung");
    expect(wa).toContain("https://wa.me/6281234567890?text=");
    expect(wa).toContain("Griya%20Cendana");
  });
});
