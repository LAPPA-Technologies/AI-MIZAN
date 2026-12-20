import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/seo";

// Private and unchecked pages are kept out of search with a noindex tag, not
// here: a page blocked in robots.txt can still be listed, because its noindex
// tag is never read.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
