"use client";
import type { Locale } from "next-intl";
import { useParams } from "next/navigation";
import { type ReactNode } from "react";
import { usePathname, useRouter } from "../../i18n/navigation";
import { getTranslatedSlugAction } from "../../lib/getTranslatedSlugAction";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";

type Props = {
  locale: Locale;
  children: ReactNode;
};

export const LocaleButtons = () => {
  return (
    <div className="flex h-7 items-center gap-2">
      <ChangeLocaleLink locale="pl">PL</ChangeLocaleLink>
      <Separator orientation="vertical" />
      <ChangeLocaleLink locale="en">EN</ChangeLocaleLink>
    </div>
  );
};
const ChangeLocaleLink = ({ locale, children }: Props) => {
  const pathname = usePathname();
  const router = useRouter();
  const { locale: currentLocale, slug } = useParams<{ locale: string; slug?: string }>();
  return (
    <Button
      variant="link"
      size="inline"
      onClick={async () => {
        if (locale === currentLocale) return;
        // Home page has no slug; other slugged routes (pages, publications, divisions) map to their translation.
        // If no translation exists, the target locale keeps the current slug and renders 404.
        const translatedSlug = slug ? await getTranslatedSlugAction(slug, locale) : null;
        const targetPathname = translatedSlug
          ? pathname.replace(/[^/]+$/, translatedSlug)
          : pathname;
        router.replace(targetPathname, { locale });
      }}
      className={locale === currentLocale ? "text-red-900" : "text-gray-700 hover:text-red-700"}
    >
      {children}
    </Button>
  );
};
