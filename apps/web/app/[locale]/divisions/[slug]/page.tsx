import { runQuery, tags } from "@/sanity/groqd";
import {
  singleDivisionQuery,
  divisionsSlugQuery,
  divisionsMetadataQuery,
} from "@/sanity/queries/division"; // Upewnij się co do nazwy pliku
import { SanitySections } from "@/sanity/sections/SanitySections";
import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { createSeo } from "../../../../lib/seo";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string; locale: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // Dodaj to
};
export const revalidate = false; // Disable automatic revalidate, only revalidate on demand via sanity webhook
export async function generateStaticParams() {
  const { data } = await runQuery(divisionsSlugQuery, {
    stega: false,
    perspective: "published",
    tags: tags.empty,
  });

  return data.map((division) => ({
    slug: division.slug,
    locale: division.locale,
  }));
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { data } = await runQuery(divisionsMetadataQuery, {
    parameters: {
      locale: params.locale,
      divisionSlug: params.slug,
    },
    tags: tags.divisionMeta(params.slug),
  });
  return createSeo(data);
}

export default async function DivisionSlugPage(props: Props) {
  const params = await props.params;
  const { slug, locale } = params;
  const t = await getTranslations();

  const { data: division } = await runQuery(singleDivisionQuery, {
    parameters: {
      divisionSlug: slug,
      locale: locale,
    },
    tags: tags.division(slug),
  });

  if (!division?._id) {
    return (
      <div className="py-40 text-center">
        <h1 className="text-4xl text-slate-800 sm:text-5xl lg:text-7xl">
          {t("divisions.divisionNotFound")}
        </h1>
      </div>
    );
  }

  return (
    <main className="min-h-screen">
      <SanitySections value={division.pageBuilder} locale={locale} />
    </main>
  );
}
