// Placeholder shapes shown while a law page loads from the database. They mirror
// the real layout, so the page fades in without jumping (their pages carry the "handoff" class).

const Bar = ({ className = "" }: { className?: string }) => <div className={`shimmer rounded ${className}`} />;

/** Title, a filter form and a list of article cards: search and article lists. */
export function ArticleListSkeleton({ cards = 5 }: { cards?: number }) {
  return (
    <div role="status" aria-busy="true" className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 md:py-8 space-y-6">
      <div className="space-y-2">
        <Bar className="h-8 w-64 max-w-full rounded-lg" />
        <Bar className="h-4 w-80 max-w-full" />
      </div>
      <div className="surface flex flex-col sm:flex-row gap-3">
        <Bar className="h-11 flex-1 rounded-lg" />
        <Bar className="h-11 sm:w-32 rounded-lg" />
        <Bar className="h-11 sm:w-28 rounded-lg" />
      </div>
      <div className="grid gap-3">
        {Array.from({ length: cards }, (_, i) => (
          <div key={i} className="card space-y-3">
            <div className="flex items-center justify-between gap-3">
              <Bar className="h-5 w-28" />
              <Bar className="h-4 w-20" />
            </div>
            <Bar className="h-3 w-full" />
            <Bar className="h-3 w-11/12" />
            <Bar className="h-3 w-3/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** One article: breadcrumb, language pills and the text block. */
export function ArticleSkeleton() {
  return (
    <div role="status" aria-busy="true" className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 md:py-10 space-y-8">
      <Bar className="h-4 w-56 max-w-full" />
      <div className="space-y-3">
        <Bar className="h-9 w-72 max-w-full rounded-lg" />
        <div className="flex gap-2">
          <Bar className="h-9 w-24 rounded-xl" />
          <Bar className="h-9 w-24 rounded-xl" />
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="surface p-5 sm:p-8 space-y-4">
          <Bar className="h-3 w-32" />
          <div className="flex flex-wrap gap-2">
            <Bar className="h-7 w-28 rounded-md" />
            <Bar className="h-7 w-36 rounded-md" />
          </div>
          {["w-full", "w-11/12", "w-full", "w-5/6", "w-full", "w-2/3"].map((w, i) => (
            <Bar key={i} className={`h-4 ${w}`} />
          ))}
        </div>
        <div className="hidden lg:block surface space-y-3">
          <Bar className="h-4 w-32" />
          <Bar className="h-3 w-full" />
          <Bar className="h-3 w-4/5" />
        </div>
      </div>
    </div>
  );
}

/** A code's table of contents: title, language pills and chapter rows. */
export function ContentsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 md:py-8 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Bar className="h-8 w-60 max-w-full rounded-lg" />
        <Bar className="h-8 w-32 rounded-xl" />
      </div>
      <Bar className="h-4 w-96 max-w-full" />
      <div className="space-y-2">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="card flex items-center justify-between gap-3 py-4">
            <Bar className="h-4 w-1/2" />
            <Bar className="h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}
