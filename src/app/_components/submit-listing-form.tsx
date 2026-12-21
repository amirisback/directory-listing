"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CheckCircleIcon,
  CheckIcon,
  FacilityIcon,
  SparklesIcon,
  TrashIcon,
  TrendingUpIcon,
} from "@/app/_components/icons";
import { ListingCard } from "@/app/_components/listing-card";
import {
  CATEGORIES,
  CITIES,
  FACILITIES,
  LISTING_IMAGE_OPTIONS,
  PACKAGES,
  getAreaById,
  getAreasByCity,
  getCityById,
  getPackageById,
} from "@/lib/listing-data";
import { formatRupiah, slugifyTitle } from "@/lib/listing-utils";
import {
  readCustomListings,
  removeCustomListing,
  saveCustomListing,
  subscribeStorageChange,
} from "@/lib/local-storage-listings";
import type {
  CityId,
  FacilityKey,
  ListingCategory,
  ListingItem,
  ListingPackageId,
} from "@/types/listing";

export interface SubmitListingLabels {
  packagesTitle: string;
  packagesSubtitle: string;
  selectedPackage: string;
  choosePackage: string;
  popularTag: string;
  formTitle: string;
  formSubtitle: string;
  previewTitle: string;
  previewHint: string;
  submitButton: string;
  successTitle: string;
  successDescription: string;
  viewListing: string;
  browseDirectory: string;
  postAnother: string;
  myListingsTitle: string;
  myListingsEmpty: string;
  deleteListing: string;
}

interface FormErrors {
  title?: string;
  address?: string;
  pricePerMonth?: string;
  ownerName?: string;
  ownerPhone?: string;
  description?: string;
}

export function SubmitListingForm({ labels }: { labels: SubmitListingLabels }) {
  const [selectedPkgId, setSelectedPkgId] =
    useState<ListingPackageId>("featured-30");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ListingCategory>("eksklusif");
  const [cityId, setCityId] = useState<CityId>("yogyakarta");
  const [areaId, setAreaId] = useState("pogung");
  const [address, setAddress] = useState("");
  const [pricePerMonth, setPricePerMonth] = useState("1500000");
  const [roomSize, setRoomSize] = useState("3.5 × 4 m");
  const [roomsAvailable, setRoomsAvailable] = useState("2");
  const [electricityIncluded, setElectricityIncluded] = useState(false);
  const [facilities, setFacilities] = useState<FacilityKey[]>([
    "wifi",
    "ac",
    "kamar-mandi-dalam",
  ]);
  const [image, setImage] = useState(
    LISTING_IMAGE_OPTIONS[0]?.value ?? "/images/kos-eksklusif-1.webp"
  );
  const [description, setDescription] = useState("");
  const [rulesText, setRulesText] = useState(
    "Akses 24 jam\nDilarang merokok di dalam kamar"
  );
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [createdListing, setCreatedListing] = useState<ListingItem | null>(
    null
  );
  const [customListings, setCustomListings] = useState<ListingItem[]>([]);

  useEffect(() => {
    const sync = () => setCustomListings(readCustomListings());
    sync();
    return subscribeStorageChange(sync);
  }, []);

  const areaOptions = useMemo(() => getAreasByCity(cityId), [cityId]);

  const handleCityChange = (nextCity: CityId) => {
    setCityId(nextCity);
    const firstArea = getAreasByCity(nextCity)[0];
    if (firstArea) setAreaId(firstArea.id);
  };

  const toggleFacility = (key: FacilityKey) => {
    setFacilities((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const selectedPackage = getPackageById(selectedPkgId) ?? PACKAGES[0]!;
  const cityInfo = getCityById(cityId);
  const areaInfo = getAreaById(areaId);

  const previewListing: ListingItem = useMemo(() => {
    const parsedPrice = Math.max(0, Number(pricePerMonth) || 0);
    return {
      id: "preview",
      slug: "preview",
      title: title.trim() || "Nama Kos Anda Muncul di Sini",
      category,
      cityId,
      cityName: cityInfo?.name ?? "Yogyakarta",
      areaId,
      areaName: areaInfo?.name ?? "Pogung",
      address: address.trim() || "Alamat lengkap kos",
      nearbyLandmarks: areaInfo ? [areaInfo.campusNear] : [],
      pricePerMonth: parsedPrice,
      pricePerYear: parsedPrice * 11,
      deposit: Math.round(parsedPrice * 0.25),
      electricityIncluded,
      roomSize: roomSize.trim() || "3.5 × 4 m",
      roomsAvailable: Math.max(1, Number(roomsAvailable) || 1),
      rating: 5.0,
      reviewCount: 0,
      isFeatured: selectedPackage.isFeatured,
      isBoostTop: selectedPackage.isBoostTop,
      isVerified: selectedPackage.isFeatured,
      packageId: selectedPackage.id,
      facilities: facilities.length > 0 ? facilities : ["wifi"],
      images: [image],
      description: description.trim(),
      rules: [],
      owner: {
        name: ownerName.trim() || "Pemilik Kos",
        phone: ownerPhone.trim() || "+62 812-0000-0000",
        whatsapp: ownerPhone.replace(/\D/g, "") || "6281200000000",
        responseRate: "Baru bergabung",
        joinedYear: new Date().getFullYear(),
      },
      reviews: [],
      createdAt: new Date().toISOString().slice(0, 10),
      isCustom: true,
    };
  }, [
    title,
    category,
    cityId,
    cityInfo?.name,
    areaId,
    areaInfo,
    address,
    pricePerMonth,
    electricityIncluded,
    roomSize,
    roomsAvailable,
    selectedPackage,
    facilities,
    image,
    description,
    ownerName,
    ownerPhone,
  ]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (title.trim().length < 5) {
      next.title = "Nama kos minimal 5 karakter.";
    }
    if (address.trim().length < 8) {
      next.address = "Alamat lengkap minimal 8 karakter.";
    }
    const price = Number(pricePerMonth);
    if (!Number.isFinite(price) || price < 250000) {
      next.pricePerMonth = "Harga sewa minimal Rp 250.000/bulan.";
    }
    if (description.trim().length < 20) {
      next.description = "Deskripsi minimal 20 karakter.";
    }
    if (ownerName.trim().length < 3) {
      next.ownerName = "Nama pemilik wajib diisi.";
    }
    const digits = ownerPhone.replace(/\D/g, "");
    if (digits.length < 9) {
      next.ownerPhone = "Nomor WhatsApp minimal 9 digit.";
    }
    return next;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const timestamp = Date.now().toString(36);
    const slug = `${slugifyTitle(title)}-${timestamp.slice(-4)}`;
    const parsedRules = rulesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const newItem: ListingItem = {
      ...previewListing,
      id: `custom-${timestamp}`,
      slug,
      nearbyLandmarks: areaInfo
        ? [areaInfo.campusNear, `Akses mudah di kawasan ${areaInfo.district}`]
        : [],
      rules:
        parsedRules.length > 0
          ? parsedRules
          : ["Menjaga kebersihan dan ketertiban bersama"],
      owner: {
        name: ownerName.trim(),
        phone: ownerPhone.trim(),
        whatsapp: ownerPhone.replace(/\D/g, ""),
        responseRate: "Pemilik Baru",
        joinedYear: new Date().getFullYear(),
      },
      reviews: [],
      createdAt: new Date().toISOString().slice(0, 10),
      isCustom: true,
    };

    const nextCustom = saveCustomListing(newItem);
    setCustomListings(nextCustom);
    setCreatedListing(newItem);
  };

  const handleReset = () => {
    setCreatedListing(null);
    setTitle("");
    setAddress("");
    setDescription("");
    setOwnerName("");
    setOwnerPhone("");
    setErrors({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Step 1: Package Comparison */}
      <section aria-labelledby="packages-heading">
        <div className="max-w-2xl">
          <h2
            id="packages-heading"
            className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
          >
            {labels.packagesTitle}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {labels.packagesSubtitle}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PACKAGES.map((pkg) => {
            const isSelected = selectedPkgId === pkg.id;
            return (
              <div
                key={pkg.id}
                className={`relative flex flex-col rounded-2xl border p-6 transition-all ${
                  isSelected
                    ? pkg.isFeatured
                      ? "border-2 border-featured-border bg-featured-surface/30 shadow-md"
                      : "border-2 border-primary bg-accent/25 shadow-md"
                    : "border-border bg-card shadow-xs hover:border-primary/40"
                }`}
              >
                {pkg.badgeLabel ? (
                  <span
                    className={`absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide shadow-xs ${
                      pkg.isBoostTop
                        ? "bg-slate-900 text-amber-300 dark:bg-amber-300 dark:text-slate-950"
                        : "bg-featured text-featured-foreground"
                    }`}
                  >
                    {pkg.isBoostTop ? (
                      <TrendingUpIcon className="h-3 w-3" />
                    ) : (
                      <SparklesIcon className="h-3 w-3" />
                    )}
                    <span>{pkg.badgeLabel}</span>
                  </span>
                ) : null}

                <h3 className="text-lg font-bold text-foreground">
                  {pkg.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {pkg.tagline}
                </p>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                    {pkg.price === 0 ? "Gratis" : formatRupiah(pkg.price)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {pkg.durationLabel}
                  </span>
                </div>

                <ul className="mt-5 flex-1 space-y-2.5 text-sm text-foreground">
                  {pkg.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <CheckIcon
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          pkg.isFeatured ? "text-featured" : "text-primary"
                        }`}
                      />
                      <span className="text-xs leading-relaxed text-muted-foreground">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => setSelectedPkgId(pkg.id)}
                  className={`mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl text-sm font-semibold transition-colors ${
                    isSelected
                      ? pkg.isFeatured
                        ? "bg-featured text-featured-foreground"
                        : "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-foreground hover:bg-secondary"
                  }`}
                >
                  {isSelected ? labels.selectedPackage : labels.choosePackage}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Step 2: Form & Live Preview */}
      <section className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              {labels.formTitle}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {labels.formSubtitle}
            </p>

            {createdListing ? (
              <div className="mt-6 rounded-2xl border border-verified/40 bg-verified-surface/50 p-6">
                <div className="flex items-start gap-3">
                  <CheckCircleIcon className="mt-0.5 h-6 w-6 shrink-0 text-verified" />
                  <div>
                    <h3 className="text-lg font-bold text-foreground">
                      {labels.successTitle}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {labels.successDescription}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-foreground">
                      {createdListing.title} ·{" "}
                      {formatRupiah(createdListing.pricePerMonth)}/bulan
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link
                        href={`/listing/${createdListing.slug}`}
                        className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                      >
                        {labels.viewListing}
                      </Link>
                      <Link
                        href="/listing"
                        className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground hover:bg-secondary"
                      >
                        {labels.browseDirectory}
                      </Link>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-secondary"
                      >
                        {labels.postAnother}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-6 space-y-5"
                noValidate
              >
                <div>
                  <label
                    htmlFor="listing-title"
                    className="block text-sm font-medium text-foreground"
                  >
                    Nama Kos / Properti *
                  </label>
                  <input
                    id="listing-title"
                    type="text"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Contoh: Griya Harmoni Pogung Putra"
                    className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
                  />
                  {errors.title ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.title}
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="listing-category"
                      className="block text-sm font-medium text-foreground"
                    >
                      Kategori *
                    </label>
                    <select
                      id="listing-category"
                      value={category}
                      onChange={(event) =>
                        setCategory(event.target.value as ListingCategory)
                      }
                      className="mt-1.5 h-11 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                    >
                      {CATEGORIES.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="listing-city"
                      className="block text-sm font-medium text-foreground"
                    >
                      Kota *
                    </label>
                    <select
                      id="listing-city"
                      value={cityId}
                      onChange={(event) =>
                        handleCityChange(event.target.value as CityId)
                      }
                      className="mt-1.5 h-11 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                    >
                      {CITIES.map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="listing-area"
                      className="block text-sm font-medium text-foreground"
                    >
                      Area *
                    </label>
                    <select
                      id="listing-area"
                      value={areaId}
                      onChange={(event) => setAreaId(event.target.value)}
                      className="mt-1.5 h-11 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                    >
                      {areaOptions.map((area) => (
                        <option key={area.id} value={area.id}>
                          {area.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="listing-address"
                    className="block text-sm font-medium text-foreground"
                  >
                    Alamat Lengkap *
                  </label>
                  <input
                    id="listing-address"
                    type="text"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="Contoh: Jl. Pogung Kidul No. 12, Sinduadi, Sleman"
                    className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
                  />
                  {errors.address ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.address}
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="listing-price"
                      className="block text-sm font-medium text-foreground"
                    >
                      Harga / Bulan (Rp) *
                    </label>
                    <input
                      id="listing-price"
                      type="number"
                      min={250000}
                      step={50000}
                      value={pricePerMonth}
                      onChange={(event) => setPricePerMonth(event.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground tabular-nums focus:border-ring focus:outline-none"
                    />
                    {errors.pricePerMonth ? (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.pricePerMonth}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="listing-size"
                      className="block text-sm font-medium text-foreground"
                    >
                      Ukuran Kamar
                    </label>
                    <input
                      id="listing-size"
                      type="text"
                      value={roomSize}
                      onChange={(event) => setRoomSize(event.target.value)}
                      placeholder="3.5 × 4 m"
                      className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground focus:border-ring focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="listing-rooms"
                      className="block text-sm font-medium text-foreground"
                    >
                      Kamar Tersedia
                    </label>
                    <input
                      id="listing-rooms"
                      type="number"
                      min={1}
                      max={50}
                      value={roomsAvailable}
                      onChange={(event) =>
                        setRoomsAvailable(event.target.value)
                      }
                      className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground tabular-nums focus:border-ring focus:outline-none"
                    />
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={electricityIncluded}
                    onChange={(event) =>
                      setElectricityIncluded(event.target.checked)
                    }
                    className="h-4 w-4 rounded border-input accent-primary"
                  />
                  <span>Biaya listrik sudah termasuk dalam sewa bulanan</span>
                </label>

                <div>
                  <span className="block text-sm font-medium text-foreground">
                    Fasilitas Tersedia
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {FACILITIES.map((facility) => {
                      const active = facilities.includes(facility.key);
                      return (
                        <button
                          key={facility.key}
                          type="button"
                          onClick={() => toggleFacility(facility.key)}
                          className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                            active
                              ? "border-primary bg-accent text-accent-foreground"
                              : "border-border bg-background text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <FacilityIcon
                            facility={facility.key}
                            className="h-3.5 w-3.5 shrink-0"
                          />
                          <span className="truncate">{facility.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="listing-image"
                    className="block text-sm font-medium text-foreground"
                  >
                    Pilihan Foto Ilustrasi Kamar
                  </label>
                  <select
                    id="listing-image"
                    value={image}
                    onChange={(event) => setImage(event.target.value)}
                    className="mt-1.5 h-11 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
                  >
                    {LISTING_IMAGE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="listing-desc"
                    className="block text-sm font-medium text-foreground"
                  >
                    Deskripsi Lengkap *
                  </label>
                  <textarea
                    id="listing-desc"
                    rows={4}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Jelaskan kondisi kamar, lingkungan sekitar, dan keunggulan kos..."
                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
                  />
                  {errors.description ? (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.description}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="listing-rules"
                    className="block text-sm font-medium text-foreground"
                  >
                    Peraturan Kos (1 baris per poin)
                  </label>
                  <textarea
                    id="listing-rules"
                    rows={3}
                    value={rulesText}
                    onChange={(event) => setRulesText(event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-ring focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="owner-name"
                      className="block text-sm font-medium text-foreground"
                    >
                      Nama Pemilik / Pengelola *
                    </label>
                    <input
                      id="owner-name"
                      type="text"
                      value={ownerName}
                      onChange={(event) => setOwnerName(event.target.value)}
                      placeholder="Contoh: Ibu Rina"
                      className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground focus:border-ring focus:outline-none"
                    />
                    {errors.ownerName ? (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.ownerName}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="owner-phone"
                      className="block text-sm font-medium text-foreground"
                    >
                      Nomor WhatsApp *
                    </label>
                    <input
                      id="owner-phone"
                      type="tel"
                      value={ownerPhone}
                      onChange={(event) => setOwnerPhone(event.target.value)}
                      placeholder="081234567890"
                      className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground focus:border-ring focus:outline-none"
                    />
                    {errors.ownerPhone ? (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.ownerPhone}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-muted-foreground">
                    Paket aktif:{" "}
                    <strong className="text-foreground">
                      {selectedPackage.name}
                    </strong>{" "}
                    (simulasi simpan lokal)
                  </p>
                  <button
                    type="submit"
                    className="inline-flex h-12 cursor-pointer items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
                  >
                    {labels.submitButton}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Live Preview Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            <div>
              <h3 className="text-sm font-bold tracking-tight text-foreground">
                {labels.previewTitle}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {labels.previewHint}
              </p>
              <div className="mt-3">
                <ListingCard listing={previewListing} disableLink />
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="text-sm font-bold text-foreground">
                {labels.myListingsTitle} ({customListings.length})
              </h3>
              {customListings.length === 0 ? (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {labels.myListingsEmpty}
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {customListings.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 p-2.5"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/listing/${item.slug}`}
                          className="block truncate text-xs font-semibold text-foreground hover:text-primary"
                        >
                          {item.title}
                        </Link>
                        <p className="text-[11px] text-muted-foreground tabular-nums">
                          {formatRupiah(item.pricePerMonth)}/bln ·{" "}
                          {item.isFeatured ? "Featured" : "Gratis"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCustomListings(removeCustomListing(item.id))
                        }
                        aria-label={`${labels.deleteListing} ${item.title}`}
                        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
