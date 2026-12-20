"use client";

import { useEffect, useState } from "react";
import { ListingCard } from "@/app/_components/listing-card";
import {
  getMergedListings,
  readSavedIds,
  subscribeStorageChange,
  toggleSavedId,
} from "@/lib/local-storage-listings";
import type { ListingItem } from "@/types/listing";

export function HomeListingsGrid({
  initialListings,
  variant,
  limit = 6,
  perMonthLabel = "/bulan",
}: {
  initialListings: ListingItem[];
  variant: "featured" | "latest";
  limit?: number;
  perMonthLabel?: string;
}) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [items, setItems] = useState<ListingItem[]>(initialListings);

  useEffect(() => {
    const sync = () => {
      setSavedIds(readSavedIds());
      const merged = getMergedListings();
      if (variant === "featured") {
        setItems(
          merged
            .filter((item) => item.isFeatured || item.isBoostTop)
            .sort((a, b) => Number(b.isBoostTop) - Number(a.isBoostTop))
            .slice(0, limit)
        );
      } else {
        setItems(
          [...merged]
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .slice(0, limit)
        );
      }
    };
    sync();
    return subscribeStorageChange(sync);
  }, [limit, variant]);

  const handleToggleSave = (id: string) => {
    setSavedIds(toggleSavedId(id));
  };

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((listing) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          isSaved={savedIds.includes(listing.id)}
          onToggleSave={handleToggleSave}
          perMonthLabel={perMonthLabel}
        />
      ))}
    </div>
  );
}
