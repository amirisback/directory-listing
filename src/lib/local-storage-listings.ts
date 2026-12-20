import { INITIAL_LISTINGS } from "@/lib/listing-data";
import type { ListingItem } from "@/types/listing";

export const SAVED_IDS_KEY = "koslokal_saved_ids";
export const CUSTOM_LISTINGS_KEY = "koslokal_custom_listings";
export const STORAGE_SYNC_EVENT = "koslokal:storage-change";

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function notifyStorageChange(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent(STORAGE_SYNC_EVENT));
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

function isListingItem(value: unknown): value is ListingItem {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.slug === "string" &&
    typeof record.title === "string" &&
    typeof record.pricePerMonth === "number" &&
    Array.isArray(record.facilities) &&
    Array.isArray(record.images)
  );
}

export function readSavedIds(): string[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(SAVED_IDS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return isStringArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeSavedIds(ids: string[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(
    SAVED_IDS_KEY,
    JSON.stringify(Array.from(new Set(ids)))
  );
  notifyStorageChange();
}

export function toggleSavedId(id: string): string[] {
  const current = readSavedIds();
  const exists = current.includes(id);
  const next = exists
    ? current.filter((item) => item !== id)
    : [...current, id];
  writeSavedIds(next);
  return next;
}

export function clearSavedIds(): void {
  writeSavedIds([]);
}

export function readCustomListings(): ListingItem[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_LISTINGS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isListingItem);
  } catch {
    return [];
  }
}

export function saveCustomListing(listing: ListingItem): ListingItem[] {
  if (!isBrowser()) return [listing];
  const current = readCustomListings();
  const next = [listing, ...current.filter((item) => item.id !== listing.id)];
  window.localStorage.setItem(CUSTOM_LISTINGS_KEY, JSON.stringify(next));
  notifyStorageChange();
  return next;
}

export function removeCustomListing(id: string): ListingItem[] {
  if (!isBrowser()) return [];
  const next = readCustomListings().filter((item) => item.id !== id);
  window.localStorage.setItem(CUSTOM_LISTINGS_KEY, JSON.stringify(next));
  notifyStorageChange();
  return next;
}

export function getMergedListings(): ListingItem[] {
  const custom = readCustomListings();
  return [...custom, ...INITIAL_LISTINGS];
}

export function subscribeStorageChange(callback: () => void): () => void {
  if (!isBrowser()) return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === SAVED_IDS_KEY ||
      event.key === CUSTOM_LISTINGS_KEY ||
      event.key === null
    ) {
      callback();
    }
  };
  const handleCustom = () => callback();

  window.addEventListener("storage", handleStorage);
  window.addEventListener(STORAGE_SYNC_EVENT, handleCustom);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(STORAGE_SYNC_EVENT, handleCustom);
  };
}
