import type { ReactNode } from "react";
import { getLocale } from "../../../lib/i18n";
import { getLawMetadata } from "../../../lib/lawMetadata";
import { buildMetadata } from "../../../lib/seo";

// Law texts stay out of search until each law has been checked against the
// official version: an error found through a search engine could mislead people.
export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const locale = await getLocale();
  const law = getLawMetadata(code);
  return buildMetadata({
    path: `/laws/${code}`,
    title: law?.name[locale] ?? code,
    description: law?.description?.[locale] ?? "",
    index: false,
  });
}

export default function LawLayout({ children }: { children: ReactNode }) {
  return children;
}
