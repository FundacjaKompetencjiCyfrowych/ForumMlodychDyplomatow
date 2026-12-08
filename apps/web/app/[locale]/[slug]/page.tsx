import type { Metadata } from "next";
import { runQuery, tags } from "@/sanity/groqd";
import { pageQuery, pagesMetadataQuery, pagesSlugQuery } from "@/sanity/queries/page";
import { SanitySections } from "@/sanity/sections/SanitySections";
import type { Locale } from "next-intl";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "../../../components/ui/breadcrumb";
import { createSeo } from "../../../lib/seo";

type Props = {
  params: Promise<{ slug: string; locale: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const revalidate = false; // Disable automatic revalidate, only revalidate on demand via sanity webhook

export async function generateStaticParams() {
  const { data: pages } = await runQuery(pagesSlugQuery, {
    parameters: {},
    stega: false,
    perspective: "published",
    tags: tags.empty,
  });

  return pages
    .filter((page) => page.slug !== "home")
    .map((page) => ({
      slug: page.slug,
      locale: page.locale,
    }));
}

/**
 * Generate metadata for the page.
 * Learn more: https://nextjs.org/docs/app/api-reference/functions/generate-metadata#generatemetadata-function
 */
export async function generateMetadata(props: Props): Promise<Metadata> {
  const parameters = await props.params;

  const { data: page } = await runQuery(pagesMetadataQuery, {
    parameters,
    stega: false,
    perspective: "published",
    tags: tags.pageMeta(parameters.slug),
  });

  return createSeo(page);
}

export default async function Page(props: Props) {
  const params = await props.params;
  setRequestLocale(params.locale ?? "pl");

  const { data: page } = await runQuery(pageQuery, {
    parameters: {
      slug: params.slug,
      locale: params.locale,
      divisionSlug: null,
      // now required for eventsSection, sanity complains if this is not provided, even if null
      // Even if this is awkward, it's nicer than modifying page builder for divisions page to inject divisionSlug into eventsSection
    },
    tags: tags.page(params.slug),
  });

  if (!page?._id) {
    return notFound();
  }
  const locale = params.locale;
  return (
    <div id="main-content" className="">
      <div className="">
        {page?.breadcrumbs && (
          <Breadcrumbs breadcrumbs={page.breadcrumbs} currentPageName={page.name} />
        )}
      </div>
      <SanitySections value={page?.pageBuilder} locale={locale} />
    </div>
  );
}
