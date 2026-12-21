"use client";

import Image from "next/image";
import Link from "next/link";
import {
  BoostTopBadge,
  FeaturedBadge,
  VerifiedBadge,
} from "@/app/_components/featured-badge";
import {
  BookmarkIcon,
  FacilityIcon,
  MapPinIcon,
  StarIcon,
} from "@/app/_components/icons";
import { getCategoryById, getFacilityLabel } from "@/lib/listing-data";
import { formatRupiah } from "@/lib/listing-utils";
import type { ListingItem } from "@/types/listing";

export interface ListingCardProps {
  listing: ListingItem;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  disableLink?: boolean;
  perMonthLabel?: string;
}

export function ListingCard({
  listing,
  isSaved = false,
  onToggleSave,
  disableLink = false,
  perMonthLabel = "/bulan",
}: ListingCardProps) {
  const category = getCategoryById(listing.category);
  const coverImage = listing.images[0] ?? "/images/kos-eksklusif-1.webp";
  const topFacilities = listing.facilities.slice(0, 4);
  const isPromoted = listing.isFeatured || listing.isBoostTop;

  const cardClasses = isPromoted
    ? "group relative flex flex-col overflow-hidden rounded-xl border-2 border-featured-border/70 bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    : "group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md";

  const imageBlock = (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
      <Image
        src={coverImage}
        alt={listing.title}
        fill
        unoptimized
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {listing.isBoostTop ? <BoostTopBadge label="Top Area" /> : null}
          {listing.isFeatured ? <FeaturedBadge label="Featured" /> : null}
        </div>
        {onToggleSave ? (
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onToggleSave(listing.id);
            }}
            aria-label={isSaved ? "Hapus dari favorit" : "Simpan ke favorit"}
            aria-pressed={isSaved}
            className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${
              isSaved
                ? "border-primary bg-primary text-primary-foreground"
                : "border-white/60 bg-slate-900/55 text-white backdrop-blur-xs hover:bg-slate-900/80"
            }`}
          >
            <BookmarkIcon className="h-4 w-4" filled={isSaved} />
          </button>
        ) : null}
      </div>

      <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5">
        <span className="rounded-md bg-slate-950/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
          {category?.shortName ?? listing.category}
        </span>
        {listing.roomsAvailable <= 2 ? (
          <span className="rounded-md bg-rose-600/90 px-2 py-0.5 text-[11px] font-medium text-white">
            Sisa {listing.roomsAvailable} kamar
          </span>
        ) : null}
      </div>
    </div>
  );

  const contentBlock = (
    <div className="flex flex-1 flex-col p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="inline-flex min-w-0 items-center gap-1 text-xs font-medium text-muted-foreground">
          <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span className="truncate">
            {listing.areaName}, {listing.cityName}
          </span>
        </p>
        <div className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-foreground tabular-nums">
          <StarIcon className="h-3.5 w-3.5 text-amber-500" />
          <span>{listing.rating.toFixed(1)}</span>
          <span className="font-normal text-muted-foreground">
            ({listing.reviewCount})
          </span>
        </div>
      </div>

      <h3 className="mt-2 line-clamp-1 text-base font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
        {listing.title}
      </h3>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {listing.isVerified ? <VerifiedBadge label="Terverifikasi" /> : null}
        {listing.isFeatured ? (
          <span className="rounded-full bg-featured-surface px-2 py-0.5 text-[11px] font-medium text-featured">
            Sponsored
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border/80 pt-3 text-xs text-muted-foreground">
        {topFacilities.map((facility) => (
          <span key={facility} className="inline-flex items-center gap-1">
            <FacilityIcon
              facility={facility}
              className="h-3.5 w-3.5 text-primary/80"
            />
            <span>{getFacilityLabel(facility)}</span>
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-end justify-between gap-2 pt-4">
        <div>
          <p className="text-lg font-bold tracking-tight text-foreground tabular-nums">
            {formatRupiah(listing.pricePerMonth)}
            <span className="ml-0.5 text-xs font-normal text-muted-foreground">
              {perMonthLabel}
            </span>
          </p>
        </div>
        <span className="text-xs font-medium text-muted-foreground">
          {listing.roomSize}
        </span>
      </div>
    </div>
  );

  if (disableLink) {
    return (
      <article className={cardClasses}>
        {imageBlock}
        {contentBlock}
      </article>
    );
  }

  return (
    <article className={cardClasses}>
      <Link href={`/listing/${listing.slug}`} className="flex flex-1 flex-col">
        {imageBlock}
        {contentBlock}
      </Link>
    </article>
  );
}
