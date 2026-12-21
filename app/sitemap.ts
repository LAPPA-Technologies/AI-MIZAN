import type { MetadataRoute } from "next";
import { SPECS } from "../lib/calculators/specs";
import { GUIDES } from "../lib/guidesData";
import { languageAlternates, localizedPath, SITE_URL } from "../lib/seo";

// Only pages meant for search. Left out on purpose: law texts not yet checked
// against the official version, document templates, the courts directory, updates, chat and admin.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; lastModified?: string }[] = [
    ...["/", "/simulateurs", "/simulateurs/heritage", "/guides", "/laws", "/conduite", "/parlement",
      "/services", "/about"].map((path) => ({ path })),
    ...Object.keys(SPECS).map((slug) => ({ path: `/simulateurs/${slug}` })),
    ...GUIDES.map((g) => ({ path: `/guides/${g.slug}`, lastModified: g.updatedAt })),
  ];
  return pages.flatMap(({ path, lastModified }) =>
    (["ar", "fr", "en"] as const).map((locale) => ({
      url: SITE_URL + localizedPath(path, locale),
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages: languageAlternates(path, SITE_URL) },
    }))
  );
}
