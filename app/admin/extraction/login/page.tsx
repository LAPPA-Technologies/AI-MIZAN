import { login } from "../actions";

export default async function ReviewLoginPage({
  searchParams,
}: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <form action={login} className="w-full max-w-sm bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">Vérification des lois</h1>
        <p className="text-sm text-slate-500">Connexion réservée à l&apos;équipe AI-Mizan.</p>
        <label className="block">
          <span className="text-sm text-slate-700">Email</span>
          <input name="email" type="email" required autoComplete="username"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
        </label>
        <label className="block">
          <span className="text-sm text-slate-700">Mot de passe</span>
          <input name="password" type="password" required autoComplete="current-password"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
        </label>
        {error && <p className="text-sm text-red-600">Email ou mot de passe incorrect.</p>}
        <button className="w-full rounded-lg bg-green-600 py-2 font-medium text-white hover:bg-green-700">
          Se connecter
        </button>
      </form>
    </div>
  );
}
