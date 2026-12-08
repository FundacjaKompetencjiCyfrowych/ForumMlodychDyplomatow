// components/List/PublicationsFilter.tsx
import { advancedPublicationsQuery } from "../../sanity/queries/publications";
import type { PageBuilderSectionProps } from "../../sanity/queries/pageBuilder";
import { type Filter } from "../List/FilterList";
import { Container } from "../ui/container";
import { PublicationsFilterList } from "../List/instances/PublicationsFilterList";
import { runQuery, tags } from "@/sanity/groqd";

const getPublicationsAction = async (params: any) => {
  "use server";

  const tagsParam = params.filters?.tags?.length > 0 ? params.filters.tags : null;
  const pubTypeParam = params.filters?.pubType?.length > 0 ? params.filters.pubType : null;
  const searchParam = params.q ? params.q : null;

  const sortParam = params.filters?.sort === "asc" ? "asc" : "desc";

  const res = await runQuery(
    advancedPublicationsQuery({
      page: params.page ?? 1,
      perPage: params.perPage,
      sortOrder: sortParam,
    }),
    {
      parameters: {
        locale: params.locale,
        pubType: pubTypeParam,
        tags: tagsParam,
        searchTerm: searchParam,
        limit: params.perPage,
        offset: ((params.page ?? 1) - 1) * params.perPage,
      },
      tags: tags.publication(),
    }
  );
  return res.data;
};

const PublicationsFilter = ({
  locale,
  data,
}: PageBuilderSectionProps<"publicationFilterSection">) => {
  const perPage = data.publicationsPerPage ?? 9;

  const filters: Filter[] = [
    {
      slug: "pubType",
      multiple: true,
      options: [
        {
          label: data.filterPublications?.label ?? "Rodzaj publikacji",
          subgroups:
            data.publicationTypes?.map((pubType: any) => ({
              label: pubType.title ?? "Brak nazwy",
              value: pubType.slug ?? "",
            })) ?? [],
        },
      ],
    },
    {
      slug: "tags",
      multiple: true,
      options:
        (data as any).categories?.map((category: any) => ({
          label: category.title ?? "Brak nazwy",
          subgroups:
            category.tags?.map((tag: any) => ({
              label: tag.name ?? "Brak nazwy",
              value: tag.slug ?? "",
            })) ?? [],
        })) ?? [],
    },
  ];

  return (
    <Container contentWidth="max">
      <PublicationsFilterList
        filters={filters}
        queryAction={getPublicationsAction}
        locale={locale}
        perPage={perPage}
      />
    </Container>
  );
};

export default PublicationsFilter;
