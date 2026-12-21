import Link from "next/link";
import { getDictionary, getLocale } from "../../lib/i18n";
import { SPECS } from "../../lib/calculators/specs";
import { getCitedTexts } from "../../lib/calculators/legalTexts";
import { tr } from "../../lib/calculators/sources";
import LegalSimulator from "./LegalSimulator";
import { calculatorMetadata } from "../../lib/share/metadata";

export async function simulatorMetadata(slug: string, searchParams?: Promise<Record<string, string | string[] | undefined>>) {
  const locale = await getLocale();
  const spec = SPECS[slug];
  return calculatorMetadata(slug, { title: tr(spec.title, locale), description: tr(spec.description, locale) }, searchParams);
}

/** Server shell shared by every simulator: header, the form, the cited texts, related tools. */
export default async function SimulatorPage({ slug, searchParams }: { slug: string; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const locale = await getLocale();
  const dict = getDictionary(locale) as Record<string, string>;
  const spec = SPECS[slug];
  const initial: Record<string, string> = {};
  for (const f of spec.fields) {
    const v = params[f.id];
    if (typeof v === "string" && v.length <= 20) initial[f.id] = v;
  }
  const texts = await getCitedTexts(spec.allRefs);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 mb-4">
          {spec.icon} {tr(["أداة تقديرية", "Simulateur", "Estimator"], locale)}
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">{tr(spec.title, locale)}</h1>
        <p className="mt-2 text-slate-500 leading-relaxed">{tr(spec.description, locale)}</p>
      </div>

      <LegalSimulator slug={slug} lang={locale} dict={dict} initial={initial} texts={texts} />

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">{tr(["أدوات ذات صلة", "Simulateurs liés", "Related tools"], locale)}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {spec.related.filter((s) => SPECS[s] || s === "heritage").map((s) => (
            <Link key={s} href={`/simulateurs/${s}`} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:border-green-300 hover:bg-green-50 hover:text-green-700 transition-colors shadow-sm">
              <span>{SPECS[s]?.icon}</span>
              <span>{SPECS[s] ? tr(SPECS[s].title, locale) : s}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
