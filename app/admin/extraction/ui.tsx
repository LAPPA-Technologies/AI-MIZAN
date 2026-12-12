// Small shared pieces for the review tool (server components).
import Link from "next/link";
import type { TextStatus, User } from "@prisma/client";
import { logout } from "./actions";

export const STATUS_LABEL: Record<TextStatus, string> = {
  EXTRACTED: "À vérifier",
  CHECKED: "Vérifié (étape 1)",
  APPROVED: "Approuvé (étape 2)",
  SENT_BACK: "Renvoyé",
};

export const STATUS_CLASS: Record<TextStatus, string> = {
  EXTRACTED: "bg-slate-100 text-slate-700",
  CHECKED: "bg-blue-100 text-blue-800",
  APPROVED: "bg-green-100 text-green-800",
  SENT_BACK: "bg-amber-100 text-amber-800",
};

export const ROLE_LABEL = { ADMIN: "Administrateur", EDITOR: "Éditeur", REVIEWER: "Relecteur" } as const;

export const FLAG_LABEL: Record<string, string> = {
  short_text: "Texte très court",
  possible_missed_header: "Contient une référence « المادة N » en début de ligne",
  long_number: "Nombre long (numéro de page ?)",
  number_jump: "Numérotation non continue",
  duplicate_number: "Numéro en double",
  starts_with_punctuation: "Commence par une ponctuation",
  latin_in_arabic: "Lettres latines dans le texte arabe",
  broken_letters: "Lettres mal encodées",
  ai_fix_rejected: "Correction IA refusée par le contrôle",
  ai_not_finished: "Correction IA incomplète",
};

export function StatusBadge({ status }: { status: TextStatus }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function TopBar({ user, crumbs }: { user: User; crumbs: { href?: string; label: string }[] }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
      <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
        <Link href="/admin/extraction" className="font-semibold text-slate-900">Vérification des lois</Link>
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-2">
            <span>/</span>
            {c.href ? <Link href={c.href} className="hover:underline">{c.label}</Link> : <span>{c.label}</span>}
          </span>
        ))}
      </nav>
      <form action={logout} className="flex items-center gap-3 text-sm text-slate-600">
        <span>{user.name} · {ROLE_LABEL[user.role]}</span>
        <button className="rounded-md border border-slate-300 px-2 py-1 hover:bg-white">Déconnexion</button>
      </form>
    </div>
  );
}
