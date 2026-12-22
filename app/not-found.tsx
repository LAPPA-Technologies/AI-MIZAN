import Link from "next/link";
import { getDictionary, getLocale } from "../lib/i18n";
import { SEARCH_PLACEHOLDER } from "../lib/siteSearch";

const NotFound = async () => {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="text-6xl font-bold text-slate-200">404</div>
        <h1 className="text-2xl font-bold text-slate-900">{dict.notFoundTitle}</h1>
        <p className="text-slate-600">{dict.notFoundBody}</p>
        <form action="/laws/search" className="flex gap-2">
          <input name="q" required placeholder={SEARCH_PLACEHOLDER[locale]} aria-label={SEARCH_PLACEHOLDER[locale]} className="input-shell flex-1" />
          <button className="btn-primary">{dict.searchButton}</button>
        </form>
        <div className="flex items-center justify-center gap-3">
          <Link href="/" className="btn-primary">{dict.navHome}</Link>
          <Link href="/laws" className="btn-outline">{dict.navLaws}</Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
