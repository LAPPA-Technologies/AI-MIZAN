import Link from "next/link";
import { getDictionary, getLocale } from "../../lib/i18n";
import { buildMetadata } from "../../lib/seo";
import { SPECS } from "../../lib/calculators/specs";
import { tr, type Tri } from "../../lib/calculators/sources";

export async function generateMetadata() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return buildMetadata({
    path: "/simulateurs",
    title: dict.simulatorsHubTitle,
    description: dict.simulatorsHubSubtitle,
  });
}

type Card = { slug: string; icon: string; title: Tri; desc: Tri; lawRef: Tri; ready: boolean };
const fromSpec = (slug: string, lawRef: Tri): Card => ({ slug, icon: SPECS[slug].icon, title: SPECS[slug].title, desc: SPECS[slug].description, lawRef, ready: true });

const GROUPS: { title: Tri; cards: Card[] }[] = [
  {
    title: ["الآجال القانونية", "Délais légaux", "Legal deadlines"],
    cards: [fromSpec("delais", ["مدونة الشغل، مدونة الأسرة، ق.ل.ع", "Code du travail, Code de la famille, DOC", "Labour, Family and Obligations codes"])],
  },
  {
    title: ["الشغل والأجر", "Travail et salaire", "Work and pay"],
    cards: [
      fromSpec("salaire", ["المدونة العامة للضرائب، 2026 و2027", "CGI, règles 2026 et 2027", "Tax Code, 2026 and 2027 rules"]),
      fromSpec("licenciement", ["مدونة الشغل، المواد 41–61", "Code du travail, art. 41–61", "Labour Code, arts. 41–61"]),
      fromSpec("conges", ["مدونة الشغل، المواد 231–242", "Code du travail, art. 231–242", "Labour Code, arts. 231–242"]),
      fromSpec("heures-supplementaires", ["مدونة الشغل، المواد 196–202", "Code du travail, art. 196–202", "Labour Code, arts. 196–202"]),
      fromSpec("prime-anciennete", ["مدونة الشغل، المواد 350–353", "Code du travail, art. 350–353", "Labour Code, arts. 350–353"]),
    ],
  },
  {
    title: ["الأسرة", "Famille", "Family"],
    cards: [
      { slug: "heritage", icon: "📊", title: ["تقدير حصص الإرث", "Estimation des parts d'héritage", "Inheritance share estimate"], desc: ["تقدير أنصبة الورثة وفق مدونة الأسرة، مع نص كل مادة طبقت.", "Estimation des parts des héritiers selon le Code de la famille, avec le texte de chaque article appliqué.", "Estimate of heirs' shares under the Family Code, with the text of each article applied."], lawRef: ["مدونة الأسرة، المواد 321–372", "Code de la famille, art. 321–372", "Family Code, arts. 321–372"], ready: true },
      { slug: "divorce", icon: "⚖️", title: ["مستحقات الطلاق", "Droits en cas de divorce", "Divorce entitlements"], desc: ["قريبا.", "Bientôt.", "Coming soon."], lawRef: ["مدونة الأسرة، المواد 78–93", "Code de la famille, art. 78–93", "Family Code, arts. 78–93"], ready: false },
    ],
  },
  {
    title: ["السكن والعقار", "Logement et immobilier", "Housing and property"],
    cards: [
      fromSpec("loyer", ["القانون 07.03", "Loi 07-03", "Law 07-03"]),
      fromSpec("notaire", ["المدونة العامة للضرائب، المادة 133", "CGI, art. 133", "Tax Code, art. 133"]),
    ],
  },
  {
    title: ["المقاولة", "Entreprise", "Business"],
    cards: [fromSpec("auto-entrepreneur", ["المدونة العامة للضرائب", "CGI", "Tax Code"])],
  },
];
export default async function SimulateursHubPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale) as Record<string, string>;
  const isRtl = locale === "ar";

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="space-y-10">
      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-green-600 to-emerald-700 px-8 py-10 text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4.535 19.672A1.5 1.5 0 006 21h12a1.5 1.5 0 001.465-1.328L20.5 7H3.5l1.035 12.672z" />
            </svg>
            {dict.simPageBadge || "Legal Simulator"}
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            {dict.simHubHeroTitle || dict.simulatorsHubTitle}
          </h1>
          <p className="mt-2 text-green-100 leading-relaxed max-w-xl">
            {dict.simHubHeroSubtitle || dict.simulatorsHubSubtitle}
          </p>
        </div>
        {/* Decorative circles */}
        <div className="absolute -top-8 -end-8 h-40 w-40 rounded-full bg-white/5" />
        <div className="absolute -bottom-12 -end-4 h-56 w-56 rounded-full bg-white/5" />
      </div>

      {GROUPS.map((g) => (
        <section key={g.title[1]} className="space-y-3">
          <h2 className="text-lg font-bold text-slate-800">{tr(g.title, locale)}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.cards.map((card) => {
              const title = tr(card.title, locale);
              const desc = tr(card.desc, locale);
              const lawRef = tr(card.lawRef, locale);
              if (!card.ready) {
                return (
                  <div key={card.slug} className="relative flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 opacity-60">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-200 text-xl shrink-0">{card.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-700">{title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{lawRef}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">{dict.simComingSoon}</span>
                    </div>
                  </div>
                );
              }
              return (
                <Link
                  key={card.slug}
                  href={`/simulateurs/${card.slug}`}
                  className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-green-300 hover:shadow-md hover:-translate-y-0.5"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-xl shrink-0 group-hover:bg-green-100 transition-colors">{card.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 group-hover:text-green-700 transition-colors leading-snug">{title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{lawRef}</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                  <span className="mt-auto text-xs font-semibold text-green-600 group-hover:text-green-700">
                    {tr(["ابدأ التقدير ←", "Commencer →", "Start →"], locale)}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      {/* Trust footer */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-500">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0 text-green-600 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
        <p>{dict.simHubTrustFooter}</p>
      </div>
    </div>
  );
}
