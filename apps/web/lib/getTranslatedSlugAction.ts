"use server";
import type { Locale } from "next-intl";
import { runQuery, tags } from "../sanity/groqd";
import { pagesLanguageSlugQuery } from "../sanity/queries/page";

export const getTranslatedSlugAction = async (slug: string, locale: Locale) => {
  const { data } = await runQuery(pagesLanguageSlugQuery, {
    parameters: { slug, locale },
    stega: false,
    tags: tags.page(slug),
  });
  return typeof data?.slug === "string" ? data.slug : null;
};
