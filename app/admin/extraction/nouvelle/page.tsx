import Link from "next/link";
import { redirect } from "next/navigation";
import { getReviewUser } from "../../../../lib/reviewAuth";
import { isWorkComputer, readDraftReport } from "../../../../lib/lawWorkshop";
import { TopBar } from "../ui";
import { importDraft } from "../workshopActions";

export const dynamic = "force-dynamic";

const field = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

export default async function NewLawPage({ searchParams }: {
  searchParams: Promise<{ slug?: string; label?: string; lang?: string; reader?: string; error?: string; titleFr?: string; titleAr?: string; number?: string; officialUrl?: string; legacyCode?: string }>;
}) {
  const user = await getReviewUser();
  if (!user) redirect("/admin/extraction/login");
  const sp = await searchParams;
  const draft = sp.slug && sp.label && sp.lang ? readDraftReport(sp.slug, sp.label, sp.lang) : null;
  const aiReady = !!process.env.ANTHROPIC_API_KEY;

  return (
    <>
      <TopBar user={user} crumbs={[{ label: "Ajouter une loi" }]} />

      {!isWorkComputer ? (
        <div className="max-w-2xl space-y-3 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
          <h1 className="text-lg font-bold text-slate-900">L&apos;extraction se fait sur l&apos;ordinateur de travail</h1>
          <p>L&apos;extracteur est un programme Python qui lit le PDF officiel : il ne tourne pas sur le site en ligne. Pour ajouter une loi :</p>
          <ol className="list-decimal space-y-1 ps-5">
            <li>Sur l&apos;ordinateur, dans le dossier du projet, lancez <code className="rounded bg-slate-100 px-1">npm run dev</code>.</li>
            <li>Ouvrez <code className="rounded bg-slate-100 px-1">http://localhost:3000/admin/extraction/nouvelle</code>.</li>
            <li>Ajoutez le PDF, lancez l&apos;extraction, puis « Importer pour vérification ».</li>
            <li>Envoyez le PDF au site (git push) : la vérification se fait ensuite ici, en ligne.</li>
          </ol>
        </div>
      ) : user.role !== "ADMIN" ? (
        <p className="text-slate-600">Réservé à l&apos;administrateur.</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <form action="/api/admin/extraction/add" method="post" encType="multipart/form-data"
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <h1 className="text-lg font-bold">Ajouter une loi</h1>
            {sp.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{sp.error}</p>}

            <label className="block space-y-1 text-sm">
              <span className="font-medium">PDF officiel (adala.justice.gov.ma)</span>
              <input type="file" name="pdf" accept="application/pdf" required className={field} />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm"><span className="font-medium">Titre en français</span>
                <input name="titleFr" defaultValue={sp.titleFr} required placeholder="Code du travail" className={field} /></label>
              <label className="space-y-1 text-sm"><span className="font-medium">Titre en arabe</span>
                <input name="titleAr" defaultValue={sp.titleAr} required dir="rtl" placeholder="مدونة الشغل" className={field} /></label>
              <label className="space-y-1 text-sm"><span className="font-medium">Numéro de la loi</span>
                <input name="number" defaultValue={sp.number} placeholder="65-99" className={field} /></label>
              <label className="space-y-1 text-sm"><span className="font-medium">Type</span>
                <select name="kind" className={field}><option value="loi">Loi</option><option value="code">Code</option><option value="dahir">Dahir</option><option value="decret">Décret</option></select></label>
              <label className="space-y-1 text-sm"><span className="font-medium">Version du PDF</span>
                <select name="versionKind" className={field}><option value="consolide">Version consolidée (à jour)</option><option value="original">Texte d&apos;origine</option></select></label>
              <label className="space-y-1 text-sm"><span className="font-medium">Date de cette version</span>
                <input name="versionDate" type="date" required className={field} /></label>
              <label className="space-y-1 text-sm"><span className="font-medium">Langue du PDF</span>
                <select name="lang" className={field}><option value="ar">Arabe</option><option value="fr">Français</option></select></label>
              <label className="space-y-1 text-sm"><span className="font-medium">Les articles commencent par</span>
                <select name="articleWord" className={field}><option>المادة</option><option>الفصل</option><option>Article</option></select></label>
              <label className="space-y-1 text-sm"><span className="font-medium">Nombre d&apos;articles attendu</span>
                <input name="expected" type="number" min={1} placeholder="589" className={field} /></label>
              <label className="space-y-1 text-sm"><span className="font-medium">Première page des articles</span>
                <input name="startPage" type="number" min={1} defaultValue={1} className={field} /></label>
            </div>
            <label className="block space-y-1 text-sm"><span className="font-medium">Lien officiel du PDF</span>
              <input name="officialUrl" defaultValue={sp.officialUrl} type="url" placeholder="https://adala.justice.gov.ma/api/uploads/…" className={field} /></label>
            <label className="block space-y-1 text-sm"><span className="font-medium">Code dans la bibliothèque actuelle (si la loi y est déjà)</span>
              <input name="legacyCode" defaultValue={sp.legacyCode} placeholder="labor_code" className={field} /></label>

            <fieldset className="space-y-2 rounded-lg border border-slate-200 p-3 text-sm">
              <legend className="px-1 font-medium">Extracteur</legend>
              <label className="flex items-center gap-2"><span className="w-28">Lecteur PDF</span>
                <select name="reader" className="rounded-lg border border-slate-300 px-2 py-1">
                  <option value="auto">Automatique : essaie les deux, garde le meilleur</option>
                  <option value="pymupdf">PyMuPDF</option><option value="pypdf">pypdf</option>
                </select></label>
              <label className="flex items-start gap-2">
                <input type="checkbox" name="ai" value="1" disabled={!aiReady} className="mt-1" />
                <span>Réparation IA des lettres et espaces (arabe, payant, ~1 $ max par loi).
                  {!aiReady && <span className="block text-xs text-slate-500">Indisponible : aucune clé ANTHROPIC_API_KEY dans .env. L&apos;extracteur gratuit suffit pour commencer.</span>}</span>
              </label>
              <label className="flex items-center gap-2"><input type="checkbox" name="replace" value="1" /> Remplacer un brouillon existant</label>
            </fieldset>

            <button className="w-full rounded-lg bg-green-700 py-2.5 font-semibold text-white hover:bg-green-800">Lancer l&apos;extraction (gratuit)</button>
            <p className="text-xs text-slate-500">Compter de quelques secondes à quelques minutes selon la taille du PDF : laissez la page ouverte.</p>
          </form>

          <aside className="space-y-3">
            {draft ? (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 text-sm">
                <h2 className="font-bold">Résultat : {draft.titleFr}</h2>
                <p className="text-slate-600">{draft.label} · {draft.lang.toUpperCase()}{sp.reader && ` · lecteur ${sp.reader}`}</p>
                <p className={`text-2xl font-bold ${draft.report.missingNumbers.length + draft.report.duplicateNumbers.length === 0 ? "text-green-700" : "text-amber-700"}`}>
                  {draft.report.articles}{draft.report.expected ? ` / ${draft.report.expected}` : ""} articles
                </p>
                {draft.report.missingNumbers.length > 0 && <p className="text-amber-800">Manquants : {draft.report.missingNumbers.slice(0, 30).join(", ")}{draft.report.missingNumbers.length > 30 && "…"}</p>}
                {draft.report.duplicateNumbers.length > 0 && <p className="text-amber-800">En double : {draft.report.duplicateNumbers.slice(0, 30).join(", ")}</p>}
                <p className="text-slate-600">{draft.report.flagged} articles avec une alerte à regarder pendant la vérification.</p>
                <form action={importDraft}>
                  <input type="hidden" name="file" value={draft.file} />
                  <button className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-700">Importer pour vérification</button>
                </form>
                <p className="text-xs text-slate-500">Si le compte n&apos;est pas bon, relancez avec l&apos;autre lecteur ou une autre première page avant d&apos;importer.</p>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">Le résultat de l&apos;extraction s&apos;affichera ici.</div>
            )}
            <Link href="/admin/extraction" className="block text-sm text-green-700 underline">← Toutes les lois</Link>
          </aside>
        </div>
      )}
    </>
  );
}
