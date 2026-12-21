import { getDictionary, getLocale } from "../../../lib/i18n";
import { buildMetadata } from "../../../lib/seo";
import DivorceComingSoon from "../../../components/simulators/DivorceComingSoon";

export async function generateMetadata() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return buildMetadata({
    path: "/simulateurs/divorce",
    title: dict.simDivorceTitle,
    description: dict.simDivorceDescription,
    index: false, // not available yet
  });
}

export default async function DivorcePage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">{dict.simDivorceTitle}</h1>
      <DivorceComingSoon dict={dict} lang={locale} />
    </div>
  );
}
