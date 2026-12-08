import type { Metadata } from "next";
import DefaultPage from "./[slug]/page";
import { runQuery, tags } from "../../sanity/groqd";
import { pagesMetadataQuery } from "../../sanity/queries/page";
import type { Locale } from "next-intl";
import { routing } from "../../i18n/routing";
import { createSeo } from "../../lib/seo";

type Props = {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const revalidate = 86400; // 1 day
export async function generateMetadata(props: Props): Promise<Metadata> {
  const parameters = await props.params;

  const { data: page } = await runQuery(pagesMetadataQuery, {
    parameters: {
      slug: "home",
      locale: parameters.locale,
    },
    stega: false,
    perspective: "published",
    tags: tags.pageMeta("home"),
  });

  return createSeo(page);
}
export default async function Page(props: Props) {
  return (
    <DefaultPage
      params={props.params.then((p) => ({ slug: "home", locale: p.locale }))}
      searchParams={props.searchParams}
    />
  );
}
