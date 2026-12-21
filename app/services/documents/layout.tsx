import type { ReactNode } from "react";
import { getDictionary, getLocale } from "../../../lib/i18n";
import { buildMetadata } from "../../../lib/seo";

// Not in search yet: the templates have not been legally reviewed.
export async function generateMetadata() {
  const dict = getDictionary(await getLocale());
  return buildMetadata({ path: "/services/documents", title: dict.documentsTitle, description: "", index: false });
}

export default function DocumentsLayout({ children }: { children: ReactNode }) {
  return children;
}
