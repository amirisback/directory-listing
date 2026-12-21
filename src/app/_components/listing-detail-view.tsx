"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BoostTopBadge,
  FeaturedBadge,
  VerifiedBadge,
} from "@/app/_components/featured-badge";
import {
  BedIcon,
  BookmarkIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  FacilityIcon,
  InfoIcon,
  MapPinIcon,
  MessageCircleIcon,
  PhoneIcon,
  RulerIcon,
  ShareIcon,
  StarIcon,
  ZapIcon,
} from "@/app/_components/icons";
import { ListingCard } from "@/app/_components/listing-card";
import {
  getCategoryById,
  getFacilityLabel,
  getRelatedListings,
} from "@/lib/listing-data";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/listing-utils";
import {
  getMergedListings,
  readCustomListings,
  readSavedIds,
  subscribeStorageChange,
  toggleSavedId,
} from "@/lib/local-storage-listings";
import type { ListingItem } from "@/types/listing";

export interface ListingDetailLabels {
  backToListings: string;
  notFoundTitle: string;
  notFoundDescription: string;
  overviewTitle: string;
  facilitiesTitle: string;
  rulesTitle: string;
  locationTitle: string;
  reviewsTitle: string;
  noReviews: string;
  roomSize: string;
  availability: string;
  electricity: string;
  deposit: string;
  monthlyOption: string;
  yearlyOption: string;
  contactOwner: string;
  ownerLabel: string;
  whatsappCta: string;
  phoneCta: string;
  shareButton: string;
  shareCopied: string;
  relatedTitle: string;
  safetyNote: string;
  perMonth: string;
  perYear: string;
  saveListing: string;
  savedListing: string;
}

export function ListingDetailView({
  slug,
  initialListing,
  initialRelated,
  labels,
}: {
  slug: string;
  initialListing: ListingItem | null;
  initialRelated: ListingItem[];
  labels: ListingDetailLabels;
}) {
  const [listing, setListing] = useState<ListingItem | null>(initialListing);
  const [related, setRelated] = useState<ListingItem[]>(initialRelated);
  const [checkedStorage, setCheckedStorage] = useState(initialListing !== null);
  const [activeImage, setActiveImage] = useState(0);
  const [billingMode, setBillingMode] = useState<"monthly" | "yearly">(
    "monthly"
  );
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sync = () => {
      setSavedIds(readSavedIds());
      if (!initialListing) {
        const customMatch = readCustomListings().find(
          (item) => item.slug === slug
        );
        if (customMatch) {
          setListing(customMatch);
          setRelated(getRelatedListings(customMatch, getMergedListings(), 3));
        }
        setCheckedStorage(true);
      }
    };
    sync();
    return subscribeStorageChange(sync);
  }, [initialListing, slug]);

  if (!listing) {
    if (!checkedStorage) {
      return (
        <div className="mx-auto max-w-5xl px-4 py-16">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
          <div className="mt-6 h-80 w-full animate-pulse rounded-2xl bg-muted" />
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          {labels.notFoundTitle}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {labels.notFoundDescription}
        </p>
        <Link
          href="/listing"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          <span>{labels.backToListings}</span>
        </Link>
      </div>
    );
  }

  const category = getCategoryById(listing.category);
  const isSaved = savedIds.includes(listing.id);
  const images =
    listing.images.length > 0
      ? listing.images
      : ["/images/kos-eksklusif-1.webp"];
  const selectedImage = images[activeImage] ?? images[0];
  const whatsappUrl = buildWhatsAppUrl(
    listing.owner.whatsapp,
    listing.title,
    listing.areaName
  );

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.clipboard && url) {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        // Ignore clipboard denial in restricted contexts
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground"
      >
        <Link href="/" className="hover:text-primary">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/listing" className="hover:text-primary">
          Listing
        </Link>
        <span>/</span>
        <Link
          href={`/listing?kota=${listing.cityId}`}
          className="hover:text-primary"
        >
          {listing.cityName}
        </Link>
        <span>/</span>
        <Link
          href={`/listing?kota=${listing.cityId}&area=${listing.areaId}`}
          className="hover:text-primary"
        >
          {listing.areaName}
        </Link>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Detail Column */}
        <div className="space-y-8 lg:col-span-8">
          {/* Gallery */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
            <div className="relative aspect-[16/10] w-full bg-muted">
              <Image
                src={selectedImage}
                alt={`${listing.title} - foto ${activeImage + 1}`}
                fill
                unoptimized
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                {listing.isBoostTop ? (
                  <BoostTopBadge label="Top Area" size="md" />
                ) : null}
                {listing.isFeatured ? (
                  <FeaturedBadge label="Featured" size="md" />
                ) : null}
              </div>
            </div>

            {images.length > 1 ? (
              <div className="flex gap-3 overflow-x-auto border-t border-border p-3">
                {images.map((img, index) => (
                  <button
                    key={`${img}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-all ${
                      activeImage === index
                        ? "border-primary ring-2 ring-primary/20"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`Thumbnail ${index + 1}`}
                      fill
                      unoptimized
                      sizes="96px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Heading & Badges */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                {category?.name ?? listing.category}
              </span>
              {listing.isVerified ? (
                <VerifiedBadge label="Terverifikasi" size="md" />
              ) : null}
              {listing.isCustom ? (
                <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-800 dark:bg-sky-900/40 dark:text-sky-200">
                  Listing Baru Anda
                </span>
              ) : null}
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {listing.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPinIcon className="h-4 w-4 text-primary" />
                <span>{listing.address}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-foreground tabular-nums">
                <StarIcon className="h-4 w-4 text-amber-500" />
                <span>{listing.rating.toFixed(1)}</span>
                <span className="font-normal text-muted-foreground">
                  ({listing.reviewCount} ulasan)
                </span>
              </span>
            </div>

            {/* Key Spec Strip */}
            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-5 sm:grid-cols-4">
              <div className="rounded-xl bg-muted/60 p-3">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <RulerIcon className="h-3.5 w-3.5 text-primary" />
                  <span>{labels.roomSize}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {listing.roomSize}
                </p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <BedIcon className="h-3.5 w-3.5 text-primary" />
                  <span>{labels.availability}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {listing.roomsAvailable} kamar
                </p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ZapIcon className="h-3.5 w-3.5 text-primary" />
                  <span>{labels.electricity}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {listing.electricityIncluded ? "Termasuk" : "Token sendiri"}
                </p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <InfoIcon className="h-3.5 w-3.5 text-primary" />
                  <span>{labels.deposit}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground tabular-nums">
                  {formatRupiah(listing.deposit)}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-lg font-bold text-foreground">
              {labels.overviewTitle}
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              {listing.description}
            </p>
          </section>

          {/* Facilities */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-lg font-bold text-foreground">
              {labels.facilitiesTitle}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {listing.facilities.map((facility) => (
                <div
                  key={facility}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 px-3 py-3 text-sm font-medium text-foreground"
                >
                  <FacilityIcon
                    facility={facility}
                    className="h-4 w-4 shrink-0 text-primary"
                  />
                  <span>{getFacilityLabel(facility)}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Location & Landmarks */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-lg font-bold text-foreground">
              {labels.locationTitle}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {listing.address} · {listing.areaName}, {listing.cityName}
            </p>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {listing.nearbyLandmarks.map((landmark) => (
                <li
                  key={landmark}
                  className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2.5 text-sm text-foreground"
                >
                  <MapPinIcon className="h-4 w-4 shrink-0 text-primary" />
                  <span>{landmark}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Rules */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-lg font-bold text-foreground">
              {labels.rulesTitle}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {listing.rules.map((rule) => (
                <li
                  key={rule}
                  className="flex items-start gap-2.5 text-sm text-muted-foreground"
                >
                  <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Reviews */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-foreground">
                {labels.reviewsTitle}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 tabular-nums">
                <StarIcon className="h-3.5 w-3.5" />
                {listing.rating.toFixed(1)} ({listing.reviewCount})
              </span>
            </div>

            {listing.reviews.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                {labels.noReviews}
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {listing.reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-xl border border-border bg-muted/30 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {review.author}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {review.role} · {review.date}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                        <StarIcon className="h-3.5 w-3.5" />
                        {review.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sticky Sidebar CTA */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-4">
            <div
              className={`rounded-2xl border bg-card p-6 shadow-sm ${
                listing.isFeatured
                  ? "border-2 border-featured-border/70"
                  : "border-border"
              }`}
            >
              {/* Billing toggle */}
              <div className="grid grid-cols-2 rounded-lg bg-muted p-1">
                <button
                  type="button"
                  onClick={() => setBillingMode("monthly")}
                  className={`cursor-pointer rounded-md py-2 text-xs font-semibold transition-colors ${
                    billingMode === "monthly"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {labels.monthlyOption}
                </button>
                <button
                  type="button"
                  onClick={() => setBillingMode("yearly")}
                  className={`cursor-pointer rounded-md py-2 text-xs font-semibold transition-colors ${
                    billingMode === "yearly"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {labels.yearlyOption}
                </button>
              </div>

              <div className="mt-5">
                <p className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                  {formatRupiah(
                    billingMode === "monthly"
                      ? listing.pricePerMonth
                      : listing.pricePerYear
                  )}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {billingMode === "monthly" ? labels.perMonth : labels.perYear}{" "}
                  ·{" "}
                  {listing.electricityIncluded
                    ? "Listrik termasuk"
                    : "Belum termasuk listrik"}
                </p>
              </div>

              {/* Owner Card */}
              <div className="mt-5 rounded-xl border border-border bg-muted/40 p-3.5">
                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {labels.ownerLabel}
                </p>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {listing.owner.name}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Respons: {listing.owner.responseRate} · Bergabung{" "}
                  {listing.owner.joinedYear}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 space-y-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
                >
                  <MessageCircleIcon className="h-4 w-4" />
                  <span>{labels.whatsappCta}</span>
                </a>

                <a
                  href={`tel:${listing.owner.phone.replace(/[^+\d]/g, "")}`}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
                >
                  <PhoneIcon className="h-4 w-4 text-primary" />
                  <span>{labels.phoneCta}</span>
                </a>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setSavedIds(toggleSavedId(listing.id))}
                    className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      isSaved
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border bg-background text-foreground hover:bg-secondary"
                    }`}
                  >
                    <BookmarkIcon className="h-4 w-4" filled={isSaved} />
                    <span>{isSaved ? "Tersimpan" : "Simpan"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
                  >
                    <ShareIcon className="h-4 w-4 text-primary" />
                    <span>
                      {copied ? labels.shareCopied : labels.shareButton}
                    </span>
                  </button>
                </div>
              </div>

              <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {labels.safetyNote}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Listings */}
      {related.length > 0 ? (
        <section className="mt-14 border-t border-border pt-10">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              {labels.relatedTitle}
            </h2>
            <Link
              href={`/listing?kota=${listing.cityId}`}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Lihat semua di {listing.cityName}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ListingCard
                key={item.id}
                listing={item}
                isSaved={savedIds.includes(item.id)}
                onToggleSave={(id) => setSavedIds(toggleSavedId(id))}
                perMonthLabel={labels.perMonth}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
