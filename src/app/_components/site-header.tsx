"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BookmarkIcon,
  HomeIcon,
  MenuIcon,
  PlusIcon,
  XIcon,
} from "@/app/_components/icons";
import {
  readSavedIds,
  subscribeStorageChange,
} from "@/lib/local-storage-listings";

export interface SiteHeaderLabels {
  brand: string;
  home: string;
  listings: string;
  postListing: string;
  saved: string;
  menu: string;
  close: string;
}

export function SiteHeader({ labels }: { labels: SiteHeaderLabels }) {
  const pathname = usePathname();
  const [savedCount, setSavedCount] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const sync = () => setSavedCount(readSavedIds().length);
    sync();
    return subscribeStorageChange(sync);
  }, []);

  const navItems = [
    { href: "/", label: labels.home, match: (p: string) => p === "/" },
    {
      href: "/listing",
      label: labels.listings,
      match: (p: string) => p.startsWith("/listing"),
    },
    {
      href: "/tersimpan",
      label: labels.saved,
      match: (p: string) => p.startsWith("/tersimpan"),
      showBadge: true,
    },
  ];

  const openMenu = () => {
    dialogRef.current?.showModal();
  };

  const closeMenu = () => {
    dialogRef.current?.close();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-foreground transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <HomeIcon className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-tight">
              {labels.brand}
            </span>
            <span className="mt-0.5 text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
              Jogja &amp; Bandung
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {item.showBadge ? (
                  <BookmarkIcon className="h-4 w-4" filled={savedCount > 0} />
                ) : null}
                <span>{item.label}</span>
                {item.showBadge && savedCount > 0 ? (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
                    {savedCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/pasang-listing"
            className="hidden items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover md:inline-flex"
          >
            <PlusIcon className="h-4 w-4" />
            <span>{labels.postListing}</span>
          </Link>

          <Link
            href="/tersimpan"
            aria-label={labels.saved}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground md:hidden"
          >
            <BookmarkIcon className="h-5 w-5" filled={savedCount > 0} />
            {savedCount > 0 ? (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground tabular-nums">
                {savedCount}
              </span>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={openMenu}
            aria-label={labels.menu}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-secondary md:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Native dialog for mobile navigation drawer */}
      <dialog
        ref={dialogRef}
        className="filter-drawer"
        aria-label={labels.menu}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeMenu();
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <span className="text-base font-bold text-foreground">
              {labels.brand}
            </span>
            <button
              type="button"
              onClick={closeMenu}
              aria-label={labels.close}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border text-foreground hover:bg-secondary"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
          <nav className="flex flex-1 flex-col gap-1 p-4">
            {navItems.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-accent text-accent-foreground"
                      : "text-foreground hover:bg-secondary"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.showBadge && savedCount > 0 ? (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums">
                      {savedCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
            <div className="mt-4 border-t border-border pt-4">
              <Link
                href="/pasang-listing"
                onClick={closeMenu}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                <PlusIcon className="h-4 w-4" />
                <span>{labels.postListing}</span>
              </Link>
            </div>
          </nav>
        </div>
      </dialog>
    </header>
  );
}
