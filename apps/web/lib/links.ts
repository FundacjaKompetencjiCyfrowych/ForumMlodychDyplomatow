import type { Link } from "../sanity/typegen";
import type { InferFragmentType } from "groqd";
import type { linkFragment } from "../sanity/queries/linkFragment";
type LinkType = Extract<NonNullable<Link["linkType"]>, string>;

type ResultLinkType = InferFragmentType<typeof linkFragment>;

type Options = {
  openInNewTab?: boolean;
  slug: string | null;
  type: LinkType;
  text: string | null;
  _type?: string;
};

export const formatLink = (options: Options) => {
  if (!options.slug) {
    throw new Error("Slug is required to format a link");
  }
  return {
    _type: options._type ?? "link",
    linkType: options.type,
    href: options.slug,
    _key: `${options.type}-${options.slug}`,
    openInNewTab: options.openInNewTab ?? false,
    text: options.text,
  } satisfies ResultLinkType & { _type: string };
};
