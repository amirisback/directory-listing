import type { Metadata } from "next";
import { ListingDetailView } from "@/app/_components/listing-detail-view";
import { getCurrentDictionary } from "@/lib/i18n-server";
import {
  INITIAL_LISTINGS,
  getRelatedListings,
  getStaticListingBySlug,
} from "@/lib/listing-data";
import { generateListingJsonLd, generatePageSeo } from "@/lib/seo";

export function generateStaticParams(): { slug: string }[] {
  return INITIAL_LISTINGS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { locale, dict } = await getCurrentDictionary();
  const listing = getStaticListingBySlug(slug);

  if (!listing) {
    return generatePageSeo({
      title: dict.detail.notFoundTitle,
      description: dict.detail.notFoundDescription,
      locale,
      pathname: `/listing/${slug}`,
      noIndex: true,
    });
  }

  return generatePageSeo({
    title: `${listing.title} — ${listing.areaName}, ${listing.cityName}`,
    description: listing.description,
    locale,
    pathname: `/listing/${listing.slug}`,
  });
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { dict } = await getCurrentDictionary();
  const listing = getStaticListingBySlug(slug) ?? null;
  const related = listing
    ? getRelatedListings(listing, INITIAL_LISTINGS, 3)
    : [];

  const jsonLd = listing
    ? generateListingJsonLd({
        name: listing.title,
        description: listing.description,
        slug: listing.slug,
        streetAddress: listing.address,
        addressLocality: listing.areaName,
        addressRegion:
          listing.cityId === "yogyakarta" ? "DI Yogyakarta" : "Jawa Barat",
        pricePerMonth: listing.pricePerMonth,
        rating: listing.rating,
        reviewCount: listing.reviewCount,
        image: listing.images[0] ?? "/images/kos-eksklusif-1.webp",
        telephone: listing.owner.phone,
      })
    : null;

  return (
    <div className="flex-1 bg-background pb-12">
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />
      ) : null}

      <ListingDetailView
        slug={slug}
        initialListing={listing}
        initialRelated={related}
        labels={{
          backToListings: dict.detail.backToListings,
          notFoundTitle: dict.detail.notFoundTitle,
          notFoundDescription: dict.detail.notFoundDescription,
          overviewTitle: dict.detail.overviewTitle,
          facilitiesTitle: dict.detail.facilitiesTitle,
          rulesTitle: dict.detail.rulesTitle,
          locationTitle: dict.detail.locationTitle,
          reviewsTitle: dict.detail.reviewsTitle,
          noReviews: dict.detail.noReviews,
          roomSize: dict.detail.roomSize,
          availability: dict.detail.availability,
          electricity: dict.detail.electricity,
          deposit: dict.detail.deposit,
          monthlyOption: dict.detail.monthlyOption,
          yearlyOption: dict.detail.yearlyOption,
          contactOwner: dict.detail.contactOwner,
          ownerLabel: dict.detail.ownerLabel,
          whatsappCta: dict.detail.whatsappCta,
          phoneCta: dict.detail.phoneCta,
          shareButton: dict.detail.shareButton,
          shareCopied: dict.detail.shareCopied,
          relatedTitle: dict.detail.relatedTitle,
          safetyNote: dict.detail.safetyNote,
          perMonth: dict.directory.perMonth,
          perYear: dict.directory.perYear,
          saveListing: dict.directory.saveListing,
          savedListing: dict.directory.savedListing,
        }}
      />
    </div>
  );
}
