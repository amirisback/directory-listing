import type { Metadata } from "next";
import { Suspense } from "react";
import { DirectoryExplorer } from "@/app/_components/directory-explorer";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.directory.pageTitle,
    description: dict.directory.pageDescription,
    locale,
    pathname: "/listing",
  });
}

export default async function ListingDirectoryPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <div className="flex-1 bg-background">
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {dict.directory.pageTitle}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            {dict.directory.pageDescription}
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-80 animate-pulse rounded-xl bg-muted" />
              <div className="h-80 animate-pulse rounded-xl bg-muted" />
              <div className="h-80 animate-pulse rounded-xl bg-muted" />
            </div>
          </div>
        }
      >
        <DirectoryExplorer
          labels={{
            resultsCount: dict.directory.resultsCount,
            featuredNotice: dict.directory.featuredNotice,
            filterTitle: dict.directory.filterTitle,
            mobileFilterButton: dict.directory.mobileFilterButton,
            resetFilters: dict.directory.resetFilters,
            keywordLabel: dict.directory.keywordLabel,
            keywordPlaceholder: dict.directory.keywordPlaceholder,
            cityLabel: dict.directory.cityLabel,
            allCities: dict.home.allCities,
            areaLabel: dict.directory.areaLabel,
            allAreas: dict.directory.allAreas,
            categoryLabel: dict.directory.categoryLabel,
            allCategories: dict.home.allCategories,
            priceRangeLabel: dict.directory.priceRangeLabel,
            minPricePlaceholder: dict.directory.minPricePlaceholder,
            maxPricePlaceholder: dict.directory.maxPricePlaceholder,
            facilitiesLabel: dict.directory.facilitiesLabel,
            verifiedOnlyLabel: dict.directory.verifiedOnlyLabel,
            verifiedOnlyHint: dict.directory.verifiedOnlyHint,
            sortLabel: dict.directory.sortLabel,
            sortFeatured: dict.directory.sortFeatured,
            sortPriceAsc: dict.directory.sortPriceAsc,
            sortPriceDesc: dict.directory.sortPriceDesc,
            sortRating: dict.directory.sortRating,
            sortNewest: dict.directory.sortNewest,
            emptyTitle: dict.directory.emptyTitle,
            emptyDescription: dict.directory.emptyDescription,
            applyFilters: dict.directory.applyFilters,
            perMonth: dict.directory.perMonth,
            prevPage: dict.directory.prevPage,
            nextPage: dict.directory.nextPage,
            pageOf: dict.directory.pageOf,
          }}
        />
      </Suspense>
    </div>
  );
}
