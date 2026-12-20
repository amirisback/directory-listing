"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  FacilityIcon,
  SearchIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  XIcon,
} from "@/app/_components/icons";
import { ListingCard } from "@/app/_components/listing-card";
import {
  CATEGORIES,
  CITIES,
  FACILITIES,
  INITIAL_LISTINGS,
  getAreasByCity,
} from "@/lib/listing-data";
import {
  buildFilterQueryString,
  countActiveFilters,
  filterListings,
  formatRupiah,
  paginateListings,
  parseFilterParams,
  sortListings,
} from "@/lib/listing-utils";
import {
  getMergedListings,
  readSavedIds,
  subscribeStorageChange,
  toggleSavedId,
} from "@/lib/local-storage-listings";
import type {
  CityId,
  FacilityKey,
  ListingCategory,
  ListingFilterState,
  ListingItem,
  SortOption,
} from "@/types/listing";

const PAGE_SIZE = 9;

const PRICE_PRESETS: {
  label: string;
  min: number | null;
  max: number | null;
}[] = [
  { label: "< Rp 1 jt", min: null, max: 1000000 },
  { label: "Rp 1 - 1,8 jt", min: 1000000, max: 1800000 },
  { label: "Rp 1,8 - 3 jt", min: 1800000, max: 3000000 },
  { label: "> Rp 3 jt", min: 3000000, max: null },
];

export interface DirectoryExplorerLabels {
  resultsCount: string;
  featuredNotice: string;
  filterTitle: string;
  mobileFilterButton: string;
  resetFilters: string;
  keywordLabel: string;
  keywordPlaceholder: string;
  cityLabel: string;
  allCities: string;
  areaLabel: string;
  allAreas: string;
  categoryLabel: string;
  allCategories: string;
  priceRangeLabel: string;
  minPricePlaceholder: string;
  maxPricePlaceholder: string;
  facilitiesLabel: string;
  verifiedOnlyLabel: string;
  verifiedOnlyHint: string;
  sortLabel: string;
  sortFeatured: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  sortRating: string;
  sortNewest: string;
  emptyTitle: string;
  emptyDescription: string;
  applyFilters: string;
  perMonth: string;
  prevPage: string;
  nextPage: string;
  pageOf: string;
}

export function DirectoryExplorer({
  labels,
}: {
  labels: DirectoryExplorerLabels;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const drawerRef = useRef<HTMLDialogElement>(null);

  const [allListings, setAllListings] =
    useState<ListingItem[]>(INITIAL_LISTINGS);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [keywordDraft, setKeywordDraft] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setAllListings(getMergedListings());
      setSavedIds(readSavedIds());
    };
    sync();
    return subscribeStorageChange(sync);
  }, []);

  const currentFilter = useMemo<ListingFilterState>(() => {
    const raw: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      raw[key] = value;
    });
    return parseFilterParams(raw);
  }, [searchParams]);

  const activeKeyword = keywordDraft ?? currentFilter.q;

  const updateUrl = (patch: Partial<ListingFilterState>) => {
    const next: ListingFilterState = {
      ...currentFilter,
      ...patch,
      page: patch.page ?? 1,
    };
    const qs = buildFilterQueryString(next);
    router.replace(qs ? `/listing?${qs}` : "/listing", { scroll: false });
  };

  const resetAll = () => {
    setKeywordDraft(null);
    router.replace("/listing", { scroll: false });
  };

  const toggleFacility = (key: FacilityKey) => {
    const exists = currentFilter.facilities.includes(key);
    const next = exists
      ? currentFilter.facilities.filter((item) => item !== key)
      : [...currentFilter.facilities, key];
    updateUrl({ facilities: next });
  };

  const handleToggleSave = (id: string) => {
    setSavedIds(toggleSavedId(id));
  };

  const availableAreas = useMemo(
    () => getAreasByCity(currentFilter.city),
    [currentFilter.city]
  );

  const filteredAndSorted = useMemo(() => {
    const filtered = filterListings(allListings, currentFilter);
    return sortListings(filtered, currentFilter.sort);
  }, [allListings, currentFilter]);

  const paginated = useMemo(
    () => paginateListings(filteredAndSorted, currentFilter.page, PAGE_SIZE),
    [filteredAndSorted, currentFilter.page]
  );

  const activeCount = countActiveFilters(currentFilter);

  const filterFormBody = (
    <div className="space-y-6">
      {/* Keyword */}
      <div>
        <label
          htmlFor="filter-keyword"
          className="text-xs font-semibold tracking-wider text-foreground uppercase"
        >
          {labels.keywordLabel}
        </label>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const submitted = activeKeyword;
            setKeywordDraft(null);
            updateUrl({ q: submitted });
          }}
          className="relative mt-2"
        >
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="filter-keyword"
            type="search"
            value={activeKeyword}
            onChange={(event) => setKeywordDraft(event.target.value)}
            onBlur={() => {
              if (keywordDraft !== null && keywordDraft !== currentFilter.q) {
                const submitted = keywordDraft;
                setKeywordDraft(null);
                updateUrl({ q: submitted });
              } else {
                setKeywordDraft(null);
              }
            }}
            placeholder={labels.keywordPlaceholder}
            className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
          />
        </form>
      </div>

      {/* City */}
      <div>
        <p className="text-xs font-semibold tracking-wider text-foreground uppercase">
          {labels.cityLabel}
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => updateUrl({ city: "", area: "" })}
            className={`cursor-pointer rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
              currentFilter.city === ""
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-foreground hover:bg-secondary"
            }`}
          >
            Semua
          </button>
          {CITIES.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => updateUrl({ city: city.id as CityId, area: "" })}
              className={`cursor-pointer rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                currentFilter.city === city.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-secondary"
              }`}
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>

      {/* Area */}
      <div>
        <label
          htmlFor="filter-area"
          className="text-xs font-semibold tracking-wider text-foreground uppercase"
        >
          {labels.areaLabel}
        </label>
        <select
          id="filter-area"
          value={currentFilter.area}
          onChange={(event) => updateUrl({ area: event.target.value })}
          className="mt-2 h-10 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
        >
          <option value="">{labels.allAreas}</option>
          {availableAreas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.name} ({area.cityId === "yogyakarta" ? "Jogja" : "Bandung"})
            </option>
          ))}
        </select>
      </div>

      {/* Category */}
      <div>
        <p className="text-xs font-semibold tracking-wider text-foreground uppercase">
          {labels.categoryLabel}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => updateUrl({ category: "" })}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              currentFilter.category === ""
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            {labels.allCategories}
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() =>
                updateUrl({ category: category.id as ListingCategory })
              }
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                currentFilter.category === category.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {category.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <p className="text-xs font-semibold tracking-wider text-foreground uppercase">
          {labels.priceRangeLabel}
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            step={50000}
            aria-label={labels.minPricePlaceholder}
            value={currentFilter.minPrice ?? ""}
            onChange={(event) => {
              const raw = event.target.value;
              updateUrl({ minPrice: raw ? Number(raw) : null });
            }}
            placeholder={labels.minPricePlaceholder}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground tabular-nums placeholder:text-muted-foreground focus:border-ring focus:outline-none"
          />
          <input
            type="number"
            min={0}
            step={50000}
            aria-label={labels.maxPricePlaceholder}
            value={currentFilter.maxPrice ?? ""}
            onChange={(event) => {
              const raw = event.target.value;
              updateUrl({ maxPrice: raw ? Number(raw) : null });
            }}
            placeholder={labels.maxPricePlaceholder}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground tabular-nums placeholder:text-muted-foreground focus:border-ring focus:outline-none"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const active =
              currentFilter.minPrice === preset.min &&
              currentFilter.maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  updateUrl({
                    minPrice: active ? null : preset.min,
                    maxPrice: active ? null : preset.max,
                  })
                }
                className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border bg-muted/50 text-muted-foreground hover:text-foreground"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Facilities */}
      <div>
        <p className="text-xs font-semibold tracking-wider text-foreground uppercase">
          {labels.facilitiesLabel}
        </p>
        <div className="mt-2 grid grid-cols-1 gap-2">
          {FACILITIES.map((facility) => {
            const checked = currentFilter.facilities.includes(facility.key);
            return (
              <label
                key={facility.key}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  checked
                    ? "border-primary bg-accent/60 text-accent-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted/60"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleFacility(facility.key)}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                <FacilityIcon
                  facility={facility.key}
                  className="h-4 w-4 shrink-0 text-primary"
                />
                <span className="truncate font-medium">{facility.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Verified Toggle */}
      <div className="rounded-xl border border-border bg-muted/40 p-3">
        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={currentFilter.verified}
            onChange={(event) => updateUrl({ verified: event.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-input accent-primary"
          />
          <span>
            <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <ShieldCheckIcon className="h-4 w-4 text-verified" />
              {labels.verifiedOnlyLabel}
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {labels.verifiedOnlyHint}
            </span>
          </span>
        </label>
      </div>

      {activeCount > 0 ? (
        <button
          type="button"
          onClick={resetAll}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
        >
          <XIcon className="h-4 w-4" />
          <span>{labels.resetFilters}</span>
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Desktop Sticky Filter Sidebar */}
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                <SlidersHorizontalIcon className="h-4 w-4 text-primary" />
                <span>{labels.filterTitle}</span>
              </h2>
              {activeCount > 0 ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
                  {activeCount}
                </span>
              ) : null}
            </div>
            {filterFormBody}
          </div>
        </aside>

        {/* Results Column */}
        <div className="min-w-0 flex-1">
          {/* Top toolbar */}
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground tabular-nums">
                {labels.resultsCount.replace(
                  "{count}",
                  String(paginated.total)
                )}
              </p>
              {currentFilter.sort === "featured" ? (
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <SparklesIcon className="h-3.5 w-3.5 shrink-0 text-featured" />
                  <span>{labels.featuredNotice}</span>
                </p>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => drawerRef.current?.showModal()}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary lg:hidden"
              >
                <SlidersHorizontalIcon className="h-4 w-4 text-primary" />
                <span>{labels.mobileFilterButton}</span>
                {activeCount > 0 ? (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
                    {activeCount}
                  </span>
                ) : null}
              </button>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort-select"
                  className="hidden text-xs font-medium text-muted-foreground sm:inline"
                >
                  {labels.sortLabel}:
                </label>
                <select
                  id="sort-select"
                  value={currentFilter.sort}
                  onChange={(event) =>
                    updateUrl({ sort: event.target.value as SortOption })
                  }
                  className="h-10 cursor-pointer rounded-lg border border-input bg-background px-3 text-sm font-medium text-foreground focus:border-ring focus:outline-none"
                >
                  <option value="featured">{labels.sortFeatured}</option>
                  <option value="price-asc">{labels.sortPriceAsc}</option>
                  <option value="price-desc">{labels.sortPriceDesc}</option>
                  <option value="rating-desc">{labels.sortRating}</option>
                  <option value="newest">{labels.sortNewest}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active filter chips */}
          {activeCount > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {currentFilter.q ? (
                <button
                  type="button"
                  onClick={() => updateUrl({ q: "" })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/30 bg-accent px-3 py-1 text-xs font-medium text-accent-foreground"
                >
                  <span>&ldquo;{currentFilter.q}&rdquo;</span>
                  <XIcon className="h-3 w-3" />
                </button>
              ) : null}
              {currentFilter.city ? (
                <button
                  type="button"
                  onClick={() => updateUrl({ city: "", area: "" })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/30 bg-accent px-3 py-1 text-xs font-medium text-accent-foreground capitalize"
                >
                  <span>{currentFilter.city}</span>
                  <XIcon className="h-3 w-3" />
                </button>
              ) : null}
              {currentFilter.area ? (
                <button
                  type="button"
                  onClick={() => updateUrl({ area: "" })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/30 bg-accent px-3 py-1 text-xs font-medium text-accent-foreground capitalize"
                >
                  <span>Area: {currentFilter.area}</span>
                  <XIcon className="h-3 w-3" />
                </button>
              ) : null}
              {currentFilter.category ? (
                <button
                  type="button"
                  onClick={() => updateUrl({ category: "" })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/30 bg-accent px-3 py-1 text-xs font-medium text-accent-foreground capitalize"
                >
                  <span>{currentFilter.category}</span>
                  <XIcon className="h-3 w-3" />
                </button>
              ) : null}
              {currentFilter.minPrice !== null ? (
                <button
                  type="button"
                  onClick={() => updateUrl({ minPrice: null })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/30 bg-accent px-3 py-1 text-xs font-medium text-accent-foreground"
                >
                  <span>Min {formatRupiah(currentFilter.minPrice)}</span>
                  <XIcon className="h-3 w-3" />
                </button>
              ) : null}
              {currentFilter.maxPrice !== null ? (
                <button
                  type="button"
                  onClick={() => updateUrl({ maxPrice: null })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/30 bg-accent px-3 py-1 text-xs font-medium text-accent-foreground"
                >
                  <span>Maks {formatRupiah(currentFilter.maxPrice)}</span>
                  <XIcon className="h-3 w-3" />
                </button>
              ) : null}
              {currentFilter.verified ? (
                <button
                  type="button"
                  onClick={() => updateUrl({ verified: false })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-verified/30 bg-verified-surface px-3 py-1 text-xs font-medium text-verified"
                >
                  <span>{labels.verifiedOnlyLabel}</span>
                  <XIcon className="h-3 w-3" />
                </button>
              ) : null}
              {currentFilter.facilities.map((facility) => (
                <button
                  key={facility}
                  type="button"
                  onClick={() => toggleFacility(facility)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-foreground capitalize"
                >
                  <span>{facility.replace(/-/g, " ")}</span>
                  <XIcon className="h-3 w-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={resetAll}
                className="cursor-pointer px-2 py-1 text-xs font-semibold text-primary hover:underline"
              >
                {labels.resetFilters}
              </button>
            </div>
          ) : null}

          {/* Listing Grid */}
          {paginated.items.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <SearchIcon className="mx-auto h-10 w-10 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                {labels.emptyTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                {labels.emptyDescription}
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                {labels.resetFilters}
              </button>
            </div>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {paginated.items.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    isSaved={savedIds.includes(listing.id)}
                    onToggleSave={handleToggleSave}
                    perMonthLabel={labels.perMonth}
                  />
                ))}
              </div>

              {/* Pagination */}
              {paginated.totalPages > 1 ? (
                <nav
                  aria-label="Paginasi listing"
                  className="mt-10 flex items-center justify-between gap-4 border-t border-border pt-6"
                >
                  <button
                    type="button"
                    disabled={paginated.page <= 1}
                    onClick={() => updateUrl({ page: paginated.page - 1 })}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <ChevronLeftIcon className="h-4 w-4" />
                    <span>{labels.prevPage}</span>
                  </button>

                  <span className="text-sm font-medium text-muted-foreground tabular-nums">
                    {labels.pageOf
                      .replace("{current}", String(paginated.page))
                      .replace("{total}", String(paginated.totalPages))}
                  </span>

                  <button
                    type="button"
                    disabled={paginated.page >= paginated.totalPages}
                    onClick={() => updateUrl({ page: paginated.page + 1 })}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>{labels.nextPage}</span>
                    <ChevronRightIcon className="h-4 w-4" />
                  </button>
                </nav>
              ) : null}
            </>
          )}
        </div>
      </div>

      {/* Mobile Native Filter Drawer */}
      <dialog
        ref={drawerRef}
        className="filter-drawer"
        aria-label={labels.filterTitle}
        onClick={(event) => {
          if (event.target === drawerRef.current) {
            drawerRef.current?.close();
          }
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
              <SlidersHorizontalIcon className="h-4 w-4 text-primary" />
              <span>{labels.filterTitle}</span>
            </h2>
            <button
              type="button"
              onClick={() => drawerRef.current?.close()}
              aria-label="Tutup filter"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border text-foreground hover:bg-secondary"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">{filterFormBody}</div>
          <div className="border-t border-border p-4">
            <button
              type="button"
              onClick={() => drawerRef.current?.close()}
              className="flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground"
            >
              {labels.applyFilters} ({paginated.total})
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
