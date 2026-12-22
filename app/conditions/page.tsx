import LegalPage from "../../components/LegalPage";
import { TERMS } from "../../lib/legalPages";

import { buildMetadata } from "../../lib/seo";
import { getLocale } from "../../lib/i18n";
import { tr } from "../../lib/calculators/sources";

export async function generateMetadata() {
  const lang = await getLocale();
  return buildMetadata({ path: "/conditions", title: tr(TERMS.title, lang), description: tr(TERMS.intro, lang) });
}

export default function Page() {
  return <LegalPage page={TERMS} />;
}
