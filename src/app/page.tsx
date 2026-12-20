import Link from "next/link";
import { HomeListingsGrid } from "@/app/_components/home-listings-client";
import {
  ArrowRightIcon,
  BuildingIcon,
  HomeIcon,
  MapPinIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
} from "@/app/_components/icons";
import { SearchFilterBar } from "@/app/_components/search-filter-bar";
import { getCurrentDictionary } from "@/lib/i18n-server";
import {
  AREAS,
  CATEGORIES,
  CITIES,
  INITIAL_LISTINGS,
} from "@/lib/listing-data";
import { generateWebsiteJsonLd } from "@/lib/seo";

function getCategoryIcon(id: string) {
  switch (id) {
    case "apartemen":
      return <BuildingIcon className="h-5 w-5" />;
    case "eksklusif":
      return <SparklesIcon className="h-5 w-5" />;
    case "campur":
      return <UsersIcon className="h-5 w-5" />;
    default:
      return <HomeIcon className="h-5 w-5" />;
  }
}

export default async function Home() {
  const { locale, dict } = await getCurrentDictionary();
  const websiteJsonLd = generateWebsiteJsonLd(locale);

  const featuredListings = INITIAL_LISTINGS.filter(
    (item) => item.isFeatured || item.isBoostTop
  )
    .sort((a, b) => Number(b.isBoostTop) - Number(a.isBoostTop))
    .slice(0, 6);

  const latestListings = [...INITIAL_LISTINGS]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  const verifiedCount = INITIAL_LISTINGS.filter(
    (item) => item.isVerified
  ).length;

  const areaCounts = new Map<string, number>();
  for (const item of INITIAL_LISTINGS) {
    areaCounts.set(item.areaId, (areaCounts.get(item.areaId) ?? 0) + 1);
  }

  return (
    <div className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd),
        }}
      />

      {/* Hero Section with Search Bar */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-accent/45 via-background to-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-card/80 px-3.5 py-1 text-xs font-semibold text-primary shadow-xs">
              <ShieldCheckIcon className="h-3.5 w-3.5" />
              <span>{dict.home.badge}</span>
            </p>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
              {dict.home.subtitle}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {dict.home.description}
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-4xl">
            <SearchFilterBar
              labels={{
                searchPlaceholder: dict.home.searchPlaceholder,
                allCities: dict.home.allCities,
                allCategories: dict.home.allCategories,
                searchButton: dict.home.searchButton,
              }}
            />

            {/* Quick popular area links */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="font-medium text-muted-foreground">
                {dict.home.popularAreasLabel}
              </span>
              {["pogung", "seturan", "gejayan", "dago", "dipatiukur"].map(
                (areaId) => {
                  const area = AREAS.find((item) => item.id === areaId);
                  if (!area) return null;
                  return (
                    <Link
                      key={area.id}
                      href={`/listing?kota=${area.cityId}&area=${area.id}`}
                      className="rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      {area.name}
                    </Link>
                  );
                }
              )}
            </div>
          </div>

          {/* Compact Trust Metrics */}
          <dl className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-4 border-t border-border/80 pt-8 text-center">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                {dict.home.statsListings}
              </dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
                {INITIAL_LISTINGS.length}+
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                {dict.home.statsCities}
              </dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
                {CITIES.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                {dict.home.statsVerified}
              </dt>
              <dd className="mt-1 text-2xl font-bold tracking-tight text-verified tabular-nums sm:text-3xl">
                {verifiedCount}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {dict.home.categoriesTitle}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {dict.home.categoriesSubtitle}
            </p>
          </div>
          <Link
            href="/listing"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            <span>{dict.home.viewAll}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((category) => {
            const count = INITIAL_LISTINGS.filter(
              (item) => item.category === category.id
            ).length;
            return (
              <Link
                key={category.id}
                href={`/listing?kategori=${category.id}`}
                className="group flex flex-col rounded-xl border border-border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-sm"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  {getCategoryIcon(category.id)}
                </span>
                <h3 className="mt-3 text-sm font-bold text-foreground">
                  {category.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {count} listing tersedia
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured / Sponsored Listings */}
      <section className="border-y border-featured-border/35 bg-featured-surface/35 py-14 dark:bg-featured-surface/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-featured px-3 py-1 text-[11px] font-bold tracking-wider text-featured-foreground uppercase">
                <SparklesIcon className="h-3 w-3" />
                <span>{dict.home.featuredTag}</span>
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {dict.home.featuredTitle}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                {dict.home.featuredSubtitle}
              </p>
            </div>
            <Link
              href="/listing?urut=featured"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-featured hover:underline"
            >
              <span>{dict.home.viewAll}</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7">
            <HomeListingsGrid
              initialListings={featuredListings}
              variant="featured"
              limit={6}
              perMonthLabel={dict.directory.perMonth}
            />
          </div>
        </div>
      </section>

      {/* Latest Listings */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {dict.home.latestTitle}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              {dict.home.latestSubtitle}
            </p>
          </div>
          <Link
            href="/listing?urut=newest"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            <span>{dict.home.viewAll}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7">
          <HomeListingsGrid
            initialListings={latestListings}
            variant="latest"
            limit={6}
            perMonthLabel={dict.directory.perMonth}
          />
        </div>
      </section>

      {/* Browse by Area (Local SEO) */}
      <section className="border-t border-border bg-muted/40 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {dict.home.areasTitle}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {dict.home.areasSubtitle}
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {AREAS.map((area) => {
              const count = areaCounts.get(area.id) ?? 0;
              return (
                <Link
                  key={area.id}
                  href={`/listing?kota=${area.cityId}&area=${area.id}`}
                  className="group rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/50 hover:shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground group-hover:text-primary">
                      <MapPinIcon className="h-4 w-4 text-primary" />
                      {area.name}
                    </span>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-foreground tabular-nums">
                      {count}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                    {area.cityId === "yogyakarta" ? "Yogyakarta" : "Bandung"} ·{" "}
                    {area.district}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                    {area.campusNear}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Monetization CTA: Pasang Listing */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-primary px-6 py-10 text-primary-foreground shadow-md sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-white/10 blur-2xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-primary-foreground/80 uppercase">
                {dict.home.ctaEyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                {dict.home.ctaTitle}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-primary-foreground/90 sm:text-base">
                {dict.home.ctaDescription}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/pasang-listing"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-amber-400 px-6 text-sm font-bold text-slate-950 shadow-xs transition-colors hover:bg-amber-300"
              >
                {dict.home.ctaPrimary}
              </Link>
              <Link
                href="/pasang-listing#packages-heading"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-primary-foreground/30 bg-transparent px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-white/10"
              >
                {dict.home.ctaSecondary}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
