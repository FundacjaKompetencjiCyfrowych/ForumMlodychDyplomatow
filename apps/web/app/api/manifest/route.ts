import { MetadataRoute } from "next";
import { runQuery, tags } from "../../../sanity/groqd";
import { globalMetadataQuery } from "../../../sanity/queries/seo";
export const revalidate = 86400; // 1 day
export async function GET(): Promise<Response> {
  const { data } = await runQuery(globalMetadataQuery, {
    parameters: {},
    stega: false,
    tags: tags.metadata,
  });

  var manifest: MetadataRoute.Manifest = {
    name: data?.siteName!,
    short_name: data?.shortName!,
    description: data?.seo?.description!,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: data?.logo?.url
      ? [
          {
            src: data.logo.url,
            sizes: "any",
            type: data.logo.mimeType!,
          },
        ]
      : [],
  };
  return Response.json(manifest);
}
