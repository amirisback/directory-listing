"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MapPinIcon, SearchIcon } from "@/app/_components/icons";
import { CATEGORIES, CITIES } from "@/lib/listing-data";
import { buildFilterQueryString } from "@/lib/listing-utils";
import type { CityId, ListingCategory } from "@/types/listing";

export interface SearchFilterBarLabels {
  searchPlaceholder: string;
  allCities: string;
  allCategories: string;
  searchButton: string;
}

export function SearchFilterBar({ labels }: { labels: SearchFilterBarLabels }) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [city, setCity] = useState<CityId | "">("");
  const [category, setCategory] = useState<ListingCategory | "">("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = buildFilterQueryString({
      q: keyword,
      city,
      category,
      page: 1,
    });
    router.push(query ? `/listing?${query}` : "/listing");
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Pencarian kos cepat"
      className="rounded-2xl border border-border bg-card p-2 shadow-lg shadow-slate-900/5 dark:shadow-black/30"
    >
      <div className="grid grid-cols-1 gap-2 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="hero-keyword" className="sr-only">
            Kata kunci pencarian
          </label>
          <input
            id="hero-keyword"
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder={labels.searchPlaceholder}
            className="h-12 w-full rounded-xl border border-transparent bg-muted/60 pr-3 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:bg-card focus:outline-none"
          />
        </div>

        <div className="relative md:col-span-3">
          <MapPinIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-primary" />
          <label htmlFor="hero-city" className="sr-only">
            Kota
          </label>
          <select
            id="hero-city"
            value={city}
            onChange={(event) => setCity(event.target.value as CityId | "")}
            className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-transparent bg-muted/60 pr-8 pl-10 text-sm font-medium text-foreground focus:border-ring focus:bg-card focus:outline-none"
          >
            <option value="">{labels.allCities}</option>
            {CITIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="hero-category" className="sr-only">
            Kategori kos
          </label>
          <select
            id="hero-category"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as ListingCategory | "")
            }
            className="h-12 w-full cursor-pointer rounded-xl border border-transparent bg-muted/60 px-3 text-sm font-medium text-foreground focus:border-ring focus:bg-card focus:outline-none"
          >
            <option value="">{labels.allCategories}</option>
            {CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.shortName}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
          >
            <SearchIcon className="h-4 w-4" />
            <span>{labels.searchButton}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
