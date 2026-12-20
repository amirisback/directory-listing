import type { Metadata } from "next";
import { SubmitListingForm } from "@/app/_components/submit-listing-form";
import { SparklesIcon } from "@/app/_components/icons";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.submit.pageTitle,
    description: dict.submit.pageDescription,
    locale,
    pathname: "/pasang-listing",
  });
}

export default async function PasangListingPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <div className="flex-1 bg-background">
      <section className="border-b border-border bg-gradient-to-b from-accent/40 via-card to-card">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-featured-surface px-3 py-1 text-xs font-semibold text-featured">
            <SparklesIcon className="h-3.5 w-3.5" />
            <span>{dict.submit.eyebrow}</span>
          </p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.submit.pageTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {dict.submit.pageDescription}
          </p>
        </div>
      </section>

      <SubmitListingForm
        labels={{
          packagesTitle: dict.submit.packagesTitle,
          packagesSubtitle: dict.submit.packagesSubtitle,
          selectedPackage: dict.submit.selectedPackage,
          choosePackage: dict.submit.choosePackage,
          popularTag: dict.submit.popularTag,
          formTitle: dict.submit.formTitle,
          formSubtitle: dict.submit.formSubtitle,
          previewTitle: dict.submit.previewTitle,
          previewHint: dict.submit.previewHint,
          submitButton: dict.submit.submitButton,
          successTitle: dict.submit.successTitle,
          successDescription: dict.submit.successDescription,
          viewListing: dict.submit.viewListing,
          browseDirectory: dict.submit.browseDirectory,
          postAnother: dict.submit.postAnother,
          myListingsTitle: dict.submit.myListingsTitle,
          myListingsEmpty: dict.submit.myListingsEmpty,
          deleteListing: dict.submit.deleteListing,
        }}
      />
    </div>
  );
}
