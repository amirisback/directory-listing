import Link from "next/link";
import { HomeIcon } from "@/app/_components/icons";
import { AREAS, CATEGORIES } from "@/lib/listing-data";

export interface SiteFooterLabels {
  brand: string;
  tagline: string;
  colYogyakarta: string;
  colBandung: string;
  colCategories: string;
  colPortal: string;
  listings: string;
  postListing: string;
  saved: string;
  copyright: string;
}

export function SiteFooter({ labels }: { labels: SiteFooterLabels }) {
  const jogjaAreas = AREAS.filter((area) => area.cityId === "yogyakarta");
  const bandungAreas = AREAS.filter((area) => area.cityId === "bandung");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-foreground"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <HomeIcon className="h-4 w-4" />
              </span>
              <span className="text-base font-bold tracking-tight">
                {labels.brand}
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {labels.tagline}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider text-foreground uppercase">
              {labels.colYogyakarta}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {jogjaAreas.map((area) => (
                <li key={area.id}>
                  <Link
                    href={`/listing?kota=yogyakarta&area=${area.id}`}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    Kos {area.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider text-foreground uppercase">
              {labels.colBandung}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {bandungAreas.map((area) => (
                <li key={area.id}>
                  <Link
                    href={`/listing?kota=bandung&area=${area.id}`}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    Kos {area.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider text-foreground uppercase">
              {labels.colCategories}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/listing?kategori=${category.id}`}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider text-foreground uppercase">
              {labels.colPortal}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/listing"
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  {labels.listings}
                </Link>
              </li>
              <li>
                <Link
                  href="/pasang-listing"
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  {labels.postListing}
                </Link>
              </li>
              <li>
                <Link
                  href="/tersimpan"
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  {labels.saved}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>{labels.copyright.replace("{year}", String(year))}</p>
          <p>Yogyakarta &amp; Bandung · Info Kos &amp; Hunian Sewa</p>
        </div>
      </div>
    </footer>
  );
}
