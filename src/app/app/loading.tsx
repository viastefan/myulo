/** Skeleton-Laden statt Spinner (Motion-System): Karten-Gerüste in
 *  finaler Größe, damit beim Laden nichts springt. */
export default function AppLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="h-9 w-52 animate-pulse rounded-full bg-ink/8" />
      <div className="mt-3 h-5 w-80 max-w-full animate-pulse rounded-full bg-ink/6" />
      <div className="mt-8 flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="animate-pulse rounded-[24px] bg-panel p-5"
            style={{ animationDelay: `${i * 120}ms` }}
          >
            <div className="flex items-start gap-3.5">
              <div className="h-11 w-11 rounded-[14px] bg-ink/8" />
              <div className="flex-1">
                <div className="h-4.5 w-2/5 rounded-full bg-ink/10" />
                <div className="mt-2 h-3.5 w-3/5 rounded-full bg-ink/6" />
              </div>
              <div className="h-[46px] w-[46px] rounded-full bg-ink/8" />
            </div>
            <div className="mt-4 flex gap-2">
              <div className="h-7 w-20 rounded-full bg-ink/6" />
              <div className="h-7 w-24 rounded-full bg-ink/6" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
