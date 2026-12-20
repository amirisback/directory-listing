import type { Metadata } from "next";
import { SavedListingsView } from "@/app/_components/saved-listings-view";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.saved.pageTitle,
    description: dict.saved.pageDescription,
    locale,
    pathname: "/tersimpan",
  });
}

export default async function TersimpanPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <div className="flex-1 bg-background">
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {dict.saved.pageTitle}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            {dict.saved.pageDescription}
          </p>
        </div>
      </section>

      <SavedListingsView
        labels={{
          savedCount: dict.saved.savedCount,
          clearAll: dict.saved.clearAll,
          compareTitle: dict.saved.compareTitle,
          compareSubtitle: dict.saved.compareSubtitle,
          emptyTitle: dict.saved.emptyTitle,
          emptyDescription: dict.saved.emptyDescription,
          exploreCta: dict.saved.exploreCta,
          perMonth: dict.directory.perMonth,
        }}
      />
    </div>
  );
}
