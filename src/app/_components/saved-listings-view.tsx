"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BookmarkIcon,
  CheckIcon,
  MessageCircleIcon,
  StarIcon,
  TrashIcon,
  XIcon,
} from "@/app/_components/icons";
import { ListingCard } from "@/app/_components/listing-card";
import { FACILITIES, getCategoryById } from "@/lib/listing-data";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/listing-utils";
import {
  clearSavedIds,
  getMergedListings,
  readSavedIds,
  subscribeStorageChange,
  toggleSavedId,
} from "@/lib/local-storage-listings";
import type { ListingItem } from "@/types/listing";

export interface SavedListingsLabels {
  savedCount: string;
  clearAll: string;
  compareTitle: string;
  compareSubtitle: string;
  emptyTitle: string;
  emptyDescription: string;
  exploreCta: string;
  perMonth: string;
}

export function SavedListingsView({ labels }: { labels: SavedListingsLabels }) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [allListings, setAllListings] = useState<ListingItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      setSavedIds(readSavedIds());
      setAllListings(getMergedListings());
      setHydrated(true);
    };
    sync();
    return subscribeStorageChange(sync);
  }, []);

  const savedListings = useMemo(() => {
    return savedIds
      .map((id) => allListings.find((item) => item.id === id))
      .filter((item): item is ListingItem => Boolean(item));
  }, [allListings, savedIds]);

  const compareList = savedListings.slice(0, 4);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-80 animate-pulse rounded-xl bg-muted" />
          <div className="h-80 animate-pulse rounded-xl bg-muted" />
          <div className="h-80 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (savedListings.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-primary">
          <BookmarkIcon className="h-8 w-8" />
        </div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
          {labels.emptyTitle}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {labels.emptyDescription}
        </p>
        <Link
          href="/listing"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
        >
          {labels.exploreCta}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      {/* Saved Grid */}
      <section>
        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-foreground tabular-nums">
            {labels.savedCount.replace("{count}", String(savedListings.length))}
          </p>
          <button
            type="button"
            onClick={() => {
              clearSavedIds();
              setSavedIds([]);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            <span>{labels.clearAll}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {savedListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              isSaved
              onToggleSave={(id) => setSavedIds(toggleSavedId(id))}
              perMonthLabel={labels.perMonth}
            />
          ))}
        </div>
      </section>

      {/* Side-by-side comparison table */}
      {compareList.length >= 2 ? (
        <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {labels.compareTitle}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {labels.compareSubtitle}
          </p>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="w-44 py-3 pr-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Kriteria
                  </th>
                  {compareList.map((item) => (
                    <th key={item.id} className="min-w-44 px-3 py-3 align-top">
                      <Link
                        href={`/listing/${item.slug}`}
                        className="font-bold text-foreground hover:text-primary"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                        {item.areaName}, {item.cityName}
                      </p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-3 pr-4 text-xs font-medium text-muted-foreground">
                    Harga / Bulan
                  </td>
                  {compareList.map((item) => (
                    <td
                      key={item.id}
                      className="px-3 py-3 font-bold text-foreground tabular-nums"
                    >
                      {formatRupiah(item.pricePerMonth)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-medium text-muted-foreground">
                    Harga / Tahun
                  </td>
                  {compareList.map((item) => (
                    <td
                      key={item.id}
                      className="px-3 py-3 text-muted-foreground tabular-nums"
                    >
                      {formatRupiah(item.pricePerYear)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-medium text-muted-foreground">
                    Kategori
                  </td>
                  {compareList.map((item) => (
                    <td key={item.id} className="px-3 py-3">
                      {getCategoryById(item.category)?.shortName ??
                        item.category}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-medium text-muted-foreground">
                    Luas Kamar
                  </td>
                  {compareList.map((item) => (
                    <td key={item.id} className="px-3 py-3">
                      {item.roomSize}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-medium text-muted-foreground">
                    Status
                  </td>
                  {compareList.map((item) => (
                    <td key={item.id} className="px-3 py-3 text-xs">
                      <span className="font-medium text-foreground">
                        {item.isVerified ? "Terverifikasi" : "Standar"}
                      </span>
                      {item.isFeatured ? (
                        <span className="ml-1.5 rounded-full bg-featured-surface px-2 py-0.5 text-[10px] font-semibold text-featured">
                          Featured
                        </span>
                      ) : null}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 text-xs font-medium text-muted-foreground">
                    Rating
                  </td>
                  {compareList.map((item) => (
                    <td key={item.id} className="px-3 py-3 tabular-nums">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <StarIcon className="h-3.5 w-3.5 text-amber-500" />
                        {item.rating.toFixed(1)}
                      </span>
                    </td>
                  ))}
                </tr>
                {FACILITIES.map((facility) => (
                  <tr key={facility.key}>
                    <td className="py-2.5 pr-4 text-xs font-medium text-muted-foreground">
                      {facility.label}
                    </td>
                    {compareList.map((item) => {
                      const has = item.facilities.includes(facility.key);
                      return (
                        <td key={item.id} className="px-3 py-2.5">
                          {has ? (
                            <CheckIcon className="h-4 w-4 text-verified" />
                          ) : (
                            <XIcon className="h-4 w-4 text-muted-foreground/40" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <td className="py-4 pr-4 text-xs font-medium text-muted-foreground">
                    Hubungi
                  </td>
                  {compareList.map((item) => (
                    <td key={item.id} className="px-3 py-4">
                      <a
                        href={buildWhatsAppUrl(
                          item.owner.whatsapp,
                          item.title,
                          item.areaName
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                      >
                        <MessageCircleIcon className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
