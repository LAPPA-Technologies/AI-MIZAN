import LegalPage from "../../components/LegalPage";
import { PRIVACY } from "../../lib/legalPages";

import { buildMetadata } from "../../lib/seo";
import { getLocale } from "../../lib/i18n";
import { tr } from "../../lib/calculators/sources";

export async function generateMetadata() {
  const lang = await getLocale();
  return buildMetadata({ path: "/confidentialite", title: tr(PRIVACY.title, lang), description: tr(PRIVACY.intro, lang) });
}

export default function Page() {
  return <LegalPage page={PRIVACY} />;
}
